import { pgTable, varchar, text, uuid, timestamp, index } from 'drizzle-orm/pg-core';

export const typefaces = pgTable(
  'wf_table_fonts',
  {
    id: uuid('id').primaryKey().notNull(),
    name: varchar('name', { length: 255 }),
    fontFamily: varchar('font_family', { length: 255 }).notNull(),
    fontSubfamily: varchar('font_subfamily', { length: 255 }).array().notNull(),
    version: varchar('version', { length: 255 }).notNull(),
    copyright: text('copyright'),
    description: text('description'),
    designer: text('designer'),
    license: text('license'),
    category: varchar('category', { length: 255 }),
    tags: varchar('tags', { length: 255 }).default('其他'),
    languages: varchar('languages', { length: 255 }).default('简体中文'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true, mode: 'string' }),
  },
  (table) => ({
    nameIdx: index('wf_table_fonts_name').on(table.name),
    categoryIdx: index('wf_table_fonts_category').on(table.category),
    tagsIdx: index('wf_table_fonts_tags').on(table.tags),
    languagesIdx: index('wf_table_fonts_languages').on(table.languages),
  })
);

// 导出类型
export type TypefaceInsert = typeof typefaces.$inferInsert;
export type TypefaceSelect = typeof typefaces.$inferSelect;

// 兼容性类型别名
export type Typeface = TypefaceSelect;
export type NewTypeface = TypefaceInsert;
