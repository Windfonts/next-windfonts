DROP INDEX "idx_name";--> statement-breakpoint
DROP INDEX "idx_category";--> statement-breakpoint
DROP INDEX "idx_tags";--> statement-breakpoint
DROP INDEX "idx_languages";--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "name" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "font_subfamily" SET DATA TYPE varchar(255)[];--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "version" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "category" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "tags" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "tags" SET DEFAULT '其他';--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "languages" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "languages" SET DEFAULT '简体中文';--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "created_at" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "created_at" SET DEFAULT now();--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "updated_at" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "wf_table_fonts" ALTER COLUMN "updated_at" SET DEFAULT now();--> statement-breakpoint
CREATE INDEX "wf_table_fonts_name" ON "wf_table_fonts" USING btree ("name");--> statement-breakpoint
CREATE INDEX "wf_table_fonts_category" ON "wf_table_fonts" USING btree ("category");--> statement-breakpoint
CREATE INDEX "wf_table_fonts_tags" ON "wf_table_fonts" USING btree ("tags");--> statement-breakpoint
CREATE INDEX "wf_table_fonts_languages" ON "wf_table_fonts" USING btree ("languages");--> statement-breakpoint
ALTER TABLE "wf_table_fonts" DROP COLUMN "deleted_at";