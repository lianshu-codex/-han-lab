import { env } from 'cloudflare:workers';
import { desc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { resumeComments } from '@/db/schema';
import { catStickers, commentMessageLimit, commentNameLimit, resumeCommentIdPattern } from '@/lib/resume-comments';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store' };

function fail(error: string, status: number) {
  return Response.json({ error }, { status, headers });
}

export async function GET() {
  if (!env.DB) return fail('留言区暂时不可用。', 503);
  try {
    const comments = await drizzle(env.DB).select().from(resumeComments)
      .orderBy(desc(resumeComments.createdAt), desc(resumeComments.id)).limit(50);
    return Response.json({ comments }, { headers });
  } catch {
    return fail('暂时无法加载留言，请稍后重试。', 503);
  }
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return fail('请在简历页提交留言。', 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return fail('留言格式无效。', 415);
  }
  if (Number(request.headers.get('content-length')) > 4096) {
    return fail('留言太长了。', 413);
  }

  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== 'object' || body === null ||
      !('id' in body) || typeof body.id !== 'string' || !resumeCommentIdPattern.test(body.id) ||
      !('name' in body) || typeof body.name !== 'string' ||
      !('message' in body) || typeof body.message !== 'string' ||
      !('sticker' in body) || (body.sticker !== null && !catStickers.some(({ id }) => id === body.sticker))) {
    return fail('留言格式无效。', 400);
  }

  const name = body.name.trim();
  const message = body.message.trim();
  const sticker = catStickers.find(({ id }) => id === body.sticker)?.id ?? null;
  if (name.length > commentNameLimit || message.length > commentMessageLimit || (!message && !sticker)) {
    return fail('请添加表情或填写 240 字以内的留言。昵称最多 24 字。', 400);
  }
  if (!env.DB) return fail('留言区暂时不可用。', 503);

  const db = drizzle(env.DB);
  const entry = { id: body.id, name, message, sticker, createdAt: Date.now() };
  try {
    const [created] = await db.insert(resumeComments).values(entry).onConflictDoNothing().returning();
    if (created) return Response.json({ comment: created }, { status: 201, headers });

    const [existing] = await db.select().from(resumeComments).where(eq(resumeComments.id, entry.id));
    if (existing?.name === name && existing.message === message && existing.sticker === sticker) {
      return Response.json({ comment: existing }, { headers });
    }
    return fail('这条留言已经提交，请重新编辑后发送。', 409);
  } catch {
    return fail('暂时无法发送，留言内容已保留，请稍后重试。', 503);
  }
}
