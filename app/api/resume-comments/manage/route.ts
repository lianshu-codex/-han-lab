import { env } from 'cloudflare:workers';
import { createHash, timingSafeEqual } from 'node:crypto';
import { and, desc, eq, lt, or } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { resumeComments } from '@/db/schema';
import { resumeCommentIdPattern } from '@/lib/resume-comments';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'no-store' };
const pageSize = 30;

function fail(error: string, status: number) {
  return Response.json({ error }, { status, headers });
}

function authorize(request: Request) {
  const key = env.HAN_LAB_COMMENTS_ADMIN_KEY;
  if (!key || key.length < 32) return fail('管理密钥尚未配置。', 503);
  const presented = request.headers.get('Authorization');
  const digest = (value: string) => createHash('sha256').update(value).digest();
  if (!presented || !timingSafeEqual(digest(presented), digest('Bearer ' + key))) {
    return fail('管理密钥不正确。', 401);
  }
}

export async function GET(request: Request) {
  const denied = authorize(request);
  if (denied) return denied;
  if (!env.DB) return fail('暂时无法加载留言。', 503);

  const cursor = new URL(request.url).searchParams.get('before');
  const [timestamp, id] = cursor?.split('.') ?? [];
  const time = Number(timestamp);
  if (cursor !== null && (!resumeCommentIdPattern.test(id ?? '') || !Number.isSafeInteger(time) || time <= 0)) {
    return fail('分页无效，请重新载入。', 400);
  }

  try {
    const rows = await drizzle(env.DB).select().from(resumeComments)
      .where(cursor === null ? undefined : or(
        lt(resumeComments.createdAt, time),
        and(eq(resumeComments.createdAt, time), lt(resumeComments.id, id)),
      ))
      .orderBy(desc(resumeComments.createdAt), desc(resumeComments.id)).limit(pageSize + 1);
    const comments = rows.slice(0, pageSize);
    const last = comments.at(-1);
    const next = rows.length > pageSize && last ? `${last.createdAt}.${last.id}` : null;
    return Response.json({ comments, next }, { headers });
  } catch {
    return fail('暂时无法加载留言。', 503);
  }
}

export async function DELETE(request: Request) {
  const denied = authorize(request);
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get('id');
  if (!id || !resumeCommentIdPattern.test(id)) return fail('留言编号无效。', 400);
  if (!env.DB) return fail('暂时无法删除留言。', 503);

  try {
    await drizzle(env.DB).delete(resumeComments).where(eq(resumeComments.id, id));
    return new Response(null, { status: 204, headers });
  } catch {
    return fail('暂时无法删除留言。', 503);
  }
}
