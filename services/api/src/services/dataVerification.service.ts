import { db } from '../database/db';

const DATA_DISCLAIMER = `Fees, entry requirements, and module information shown are based on published university data. They are indicative only and may change annually. Always verify directly with the university before applying or paying any fees.`;

const FRESH_DISCLAIMER = 'Information verified within the last 90 days from official university sources.';

const STALE_DISCLAIMER = `This information may be out of date. Please verify current fees and requirements directly on the university website or contact us and we will check for you.`;

export const UNIVERSITY_DATA_SOURCES: Record<string, string> = {
  TCD: 'https://www.tcd.ie/courses/',
  UCD: 'https://hub.ucd.ie/usis/W_HU_MENU.P_PUBLISH?p_tag=PROG',
  UCC: 'https://www.ucc.ie/en/courses/',
  UoG: 'https://www.universityofgalway.ie/courses/',
  DCU: 'https://www.dcu.ie/courses',
  QQI: 'https://qsearch.qqi.ie/WebPart/AwardSearchResults',
};

export class DataVerificationService {
  async getVerifiedCourseInfo(courseId: string): Promise<{
    data: Record<string, unknown>;
    isVerified: boolean;
    lastVerified?: string;
    source?: string;
    disclaimer: string;
    verificationNote: string;
  }> {
    const course = await db.query(
      'SELECT *, data_last_verified, data_source FROM courses WHERE id = $1',
      [courseId]
    );

    if (!course.rows.length) {
      return {
        data: {},
        isVerified: false,
        disclaimer: DATA_DISCLAIMER,
        verificationNote: STALE_DISCLAIMER,
      };
    }

    const row = course.rows[0];
    const daysSinceVerified = row.data_last_verified
      ? Math.floor((Date.now() - new Date(row.data_last_verified).getTime()) / 86400000)
      : 999;

    const isStale = daysSinceVerified > 90;

    return {
      data: row,
      isVerified: !isStale,
      lastVerified: row.data_last_verified,
      source: row.data_source,
      disclaimer: DATA_DISCLAIMER,
      verificationNote: isStale ? STALE_DISCLAIMER : FRESH_DISCLAIMER,
    };
  }
}

export const dataVerificationService = new DataVerificationService();
