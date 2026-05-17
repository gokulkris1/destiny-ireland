import sgMail from '@sendgrid/mail';
import { db } from '../database/db';

const SUPPORT_TO_EMAIL = 'documents.destinyireland@gmail.com';
const SUPPORT_FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL ?? 'noreply@destinyireland.ie';

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export async function escalateUnansweredQuery(params: {
  userId: string;
  userEmail: string;
  userName: string;
  query: string;
  context: string;
  aiResponse?: string;
}): Promise<void> {
  if (process.env.SENDGRID_API_KEY) {
    await sgMail.send({
      to: SUPPORT_TO_EMAIL,
      from: SUPPORT_FROM_EMAIL,
      replyTo: params.userEmail,
      subject: `[Unanswered Query] ${params.userName} - ${params.query.substring(0, 60)}`,
      html: `
        <h2>A student's question needs human attention</h2>
        <p><strong>Student:</strong> ${params.userName} (${params.userEmail})</p>
        <p><strong>Query:</strong> ${params.query}</p>
        <p><strong>Context:</strong> ${params.context}</p>
        ${params.aiResponse ? `<p><strong>AI attempted:</strong> ${params.aiResponse}</p>` : ''}
        <hr>
        <p>Please reply to the student's email address above directly.</p>
      `,
    });
  }

  await db.query(
    `INSERT INTO support_queries (user_id, query_text, context, status, created_at)
     VALUES ($1, $2, $3, 'pending', NOW())`,
    [params.userId, params.query, params.context]
  );
}
