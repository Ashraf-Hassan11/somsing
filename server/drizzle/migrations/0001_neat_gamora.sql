ALTER TABLE "media_files" ALTER COLUMN "path" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "media_files" DROP COLUMN "file_data";--> statement-breakpoint
ALTER TABLE "media_files" DROP COLUMN "file_type";--> statement-breakpoint
ALTER TABLE "media_files" DROP COLUMN "file_size";