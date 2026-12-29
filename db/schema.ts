import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const resumeComments = sqliteTable('resume_comments', {
  id: text().primaryKey(),
  name: text().notNull(),
  message: text().notNull(),
  sticker: text(),
  createdAt: integer('created_at').notNull(),
}, table => [index('resume_comments_created_at_idx').on(table.createdAt, table.id)]);
