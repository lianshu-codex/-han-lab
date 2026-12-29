CREATE TABLE `resume_comments` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`message` text NOT NULL,
	`sticker` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `resume_comments_created_at_idx` ON `resume_comments` (`created_at`,`id`);