CREATE TABLE "wf_table_fonts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"font_family" varchar(255) NOT NULL,
	"font_subfamily" text[] NOT NULL,
	"version" varchar(100) NOT NULL,
	"copyright" text,
	"description" text,
	"designer" text,
	"license" text,
	"category" varchar(100),
	"tags" varchar(100) DEFAULT '其他',
	"languages" varchar(100) DEFAULT '简体中文',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE INDEX "idx_name" ON "wf_table_fonts" USING btree ("name");--> statement-breakpoint
CREATE INDEX "idx_category" ON "wf_table_fonts" USING btree ("category");--> statement-breakpoint
CREATE INDEX "idx_tags" ON "wf_table_fonts" USING btree ("tags");--> statement-breakpoint
CREATE INDEX "idx_languages" ON "wf_table_fonts" USING btree ("languages");