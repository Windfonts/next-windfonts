import { pgTable, index, varchar, text, uuid, timestamp } from 'drizzle-orm/pg-core';

export const wfTableFonts = pgTable('wf_table_fonts', {
  name: varchar({ length: 255 }),
  fontFamily: varchar('font_family', { length: 255 }).notNull(),
  fontSubfamily: varchar('font_subfamily', { length: 255 }).array().notNull(),
  version: varchar({ length: 255 }).notNull(),
  copyright: text(),
  description: text(),
  designer: text(),
  license: text(),
  category: varchar({ length: 255 }),
  tags: varchar({ length: 255 }).default('其他'),
  languages: varchar({ length: 255 }).default('简体中文'),
  id: uuid().primaryKey().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true, mode: 'string' }),
}, (table) => [
  index('wf_table_fonts_category').using('btree', table.category.asc().nullsLast().op('text_ops')),
  index('wf_table_fonts_languages').using('btree', table.languages.asc().nullsLast().op('text_ops')),
  index('wf_table_fonts_name').using('btree', table.name.asc().nullsLast().op('text_ops')),
  index('wf_table_fonts_tags').using('btree', table.tags.asc().nullsLast().op('text_ops')),
]);
