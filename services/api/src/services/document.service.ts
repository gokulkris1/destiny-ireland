import { Storage } from '@google-cloud/storage';
import { v4 as uuidv4 } from 'uuid';
import Queue from 'bull';
import { db } from '../database/db';
import type { UploadRequestInput } from '@destiny/shared';

const bucketName = process.env.STORAGE_BUCKET_NAME || process.env.GCS_BUCKET_NAME;
if (!bucketName) {
  console.warn('⚠️  No storage bucket configured. Document upload will fail. Set STORAGE_BUCKET_NAME or GCS_BUCKET_NAME env var.');
}

const storage = new Storage({
  projectId: process.env.GCP_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT,
});
const bucket = bucketName ? storage.bucket(bucketName) : null;

// Bull queue for OCR processing
const ocrQueue = new Queue('ocr-processing', process.env.REDIS_URL!);

export class DocumentService {

  /**
   * Generate a signed URL for direct GCS upload from the client.
   * This avoids routing large files through our API server.
   */
  async createUploadUrl(userId: string, input: UploadRequestInput): Promise<{ uploadUrl: string; documentId: string; expiresAt: string }> {
    const documentId = uuidv4();
    const ext = this.getExtension(input.contentType);
    const gcsPath = `documents/${userId}/${input.docType}/${documentId}${ext}`;

    // Create placeholder in DB immediately
    await db.query(
      `INSERT INTO academic_documents (id, user_id, doc_type, file_url, file_name, file_size_bytes, upload_status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')`,
      [documentId, userId, input.docType, `gs://${process.env.GCS_BUCKET_NAME}/${gcsPath}`, input.fileName, input.fileSizeBytes]
    );

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    if (!bucket) throw new Error("Storage bucket not initialized");
    const [signedUrl] = await bucket.file(gcsPath).generateSignedPostPolicyV4({
      expires: expiresAt,
      conditions: [
        ['content-length-range', 1, 10 * 1024 * 1024], // 1 byte to 10 MB
        ['eq', '$Content-Type', input.contentType],
      ],
    });

    return {
      uploadUrl: signedUrl.url,
      documentId,
      expiresAt: expiresAt.toISOString(),
    };
  }

  /**
   * Called when client confirms upload is complete.
   * Updates status and enqueues OCR job.
   */
  async markUploaded(userId: string, documentId: string): Promise<void> {
    await db.query(
      `UPDATE academic_documents SET upload_status = 'processing', updated_at = NOW()
       WHERE id = $1 AND user_id = $2`,
      [documentId, userId]
    );

    // Enqueue OCR job
    await ocrQueue.add({ documentId, userId }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
  }

  /**
   * Handle OCR result from document processor webhook
   */
  async applyOcrResult(result: {
    documentId: string;
    extractedScore?: number;
    extractedGrade?: string;
    boardOrUniversity?: string;
    yearOfPassing?: number;
    rawText?: string;
    confidence?: number;
    gradeType?: string;
  }): Promise<void> {
    await db.query(
      `UPDATE academic_documents SET
         upload_status = 'complete',
         extracted_score = $2,
         extracted_grade = $3,
         board_or_university = $4,
         year_of_passing = $5,
         ocr_raw = $6,
         ocr_confidence = $7,
         updated_at = NOW()
       WHERE id = $1`,
      [
        result.documentId,
        result.extractedScore,
        result.extractedGrade,
        result.boardOrUniversity,
        result.yearOfPassing,
        JSON.stringify({ raw: result.rawText, gradeType: result.gradeType }),
        result.confidence,
      ]
    );

    // Get userId for profile recomputation
    const docResult = await db.query('SELECT user_id FROM academic_documents WHERE id = $1', [result.documentId]);
    if (docResult.rows.length > 0) {
      await this.recomputeProfile(docResult.rows[0].user_id);
    }
  }

  /**
   * Recompute aggregated GPA from all uploaded documents
   */
  private async recomputeProfile(userId: string): Promise<void> {
    const docs = await db.query(
      `SELECT doc_type, extracted_score FROM academic_documents
       WHERE user_id = $1 AND upload_status = 'complete' AND extracted_score IS NOT NULL`,
      [userId]
    );

    if (docs.rows.length === 0) return;

    // Weight: UG consolidated or UG years take priority for GPA
    const ugDocs = docs.rows.filter((d: { doc_type: string }) =>
      ['ug_consolidated', 'ug_year3', 'ug_year2', 'ug_year1'].includes(d.doc_type)
    );
    const scores = ugDocs.length > 0 ? ugDocs : docs.rows;
    const avgPct = scores.reduce((sum: number, d: { extracted_score: number }) => sum + d.extracted_score, 0) / scores.length;

    // Convert % to GPA 4.0
    const gpa4 = percentageToGpa(avgPct);

    await db.query(
      `INSERT INTO student_profiles (user_id, normalised_gpa, last_computed, profile_score)
       VALUES ($1, $2, NOW(), 50)
       ON CONFLICT (user_id) DO UPDATE
       SET normalised_gpa = $2, last_computed = NOW()`,
      [userId, gpa4]
    );

    // Recompute profile score
    await this.recomputeProfileScore(userId);
  }

  private async recomputeProfileScore(userId: string): Promise<void> {
    const [userRes, docsRes, profileRes] = await Promise.all([
      db.query('SELECT name, email, field_interests FROM users WHERE id = $1', [userId]),
      db.query("SELECT COUNT(*) FROM academic_documents WHERE user_id = $1 AND upload_status = 'complete'", [userId]),
      db.query('SELECT english_overall, work_experience_months FROM student_profiles WHERE user_id = $1', [userId]),
    ]);

    const user = userRes.rows[0];
    const docCount = parseInt(docsRes.rows[0].count);
    const profile = profileRes.rows[0];

    let score = 0;
    if (user?.name) score += 10;
    if (user?.email) score += 10;
    if (user?.field_interests?.length > 0) score += 10;
    score += Math.min(30, docCount * 7); // up to 30 pts for docs
    if (profile?.english_overall) score += 20;
    if (profile?.work_experience_months > 0) score += 10;
    if (docCount >= 4) score += 10;

    await db.query(
      'UPDATE student_profiles SET profile_score = $1 WHERE user_id = $2',
      [Math.min(100, score), userId]
    );
  }

  async getDocuments(userId: string) {
    const result = await db.query(
      'SELECT * FROM academic_documents WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  }

  async deleteDocument(userId: string, documentId: string): Promise<boolean> {
    const result = await db.query(
      'DELETE FROM academic_documents WHERE id = $1 AND user_id = $2 RETURNING file_url',
      [documentId, userId]
    );
    if (result.rows.length > 0) {
      // Optionally delete from GCS
      try {
        const url = result.rows[0].file_url as string;
        const gcsPath = url.replace(`gs://${process.env.GCS_BUCKET_NAME}/`, '');
        if (bucket) await bucket.file(gcsPath).delete({ ignoreNotFound: true });
      } catch {}
      return true;
    }
    return false;
  }

  private getExtension(contentType: string): string {
    const map: Record<string, string> = {
      'application/pdf': '.pdf',
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/heic': '.heic',
    };
    return map[contentType] ?? '.bin';
  }
}

function percentageToGpa(pct: number): number {
  if (pct >= 90) return 4.0;
  if (pct >= 85) return 3.7;
  if (pct >= 80) return 3.3;
  if (pct >= 75) return 3.0;
  if (pct >= 70) return 2.7;
  if (pct >= 65) return 2.3;
  if (pct >= 60) return 2.0;
  if (pct >= 55) return 1.7;
  if (pct >= 50) return 1.3;
  return 1.0;
}

export const documentService = new DocumentService();
