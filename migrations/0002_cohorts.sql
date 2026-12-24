CREATE TABLE `cohort_waits` (
	`id` text PRIMARY KEY NOT NULL,
	`cohort_id` text NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'waiting' NOT NULL,
	`queued_at` integer NOT NULL,
	`offer_expires_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`cohort_id`) REFERENCES `cohorts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `app_auth__user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cohort_waits_user_uq` ON `cohort_waits` (`cohort_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `cohort_waits_queue_idx` ON `cohort_waits` (`cohort_id`,`status`,`queued_at`);--> statement-breakpoint
CREATE INDEX `cohort_waits_mine_idx` ON `cohort_waits` (`user_id`,`status`);--> statement-breakpoint
CREATE TABLE `cohorts` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`name` text NOT NULL,
	`starts_at` integer NOT NULL,
	`skip_dates` text DEFAULT '[]' NOT NULL,
	`enroll_from` text NOT NULL,
	`enroll_until` text NOT NULL,
	`capacity` integer NOT NULL,
	`live_url` text DEFAULT '' NOT NULL,
	`visible` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "cohorts_capacity_check" CHECK("cohorts"."capacity" > 0),
	CONSTRAINT "cohorts_period_check" CHECK("cohorts"."enroll_from" <= "cohorts"."enroll_until")
);
--> statement-breakpoint
CREATE INDEX `cohorts_course_idx` ON `cohorts` (`course_id`,`deleted_at`,`starts_at`);--> statement-breakpoint
CREATE INDEX `cohorts_list_idx` ON `cohorts` (`deleted_at`,`starts_at`);--> statement-breakpoint
CREATE TABLE `works` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`course_id` text,
	`image` text NOT NULL,
	`caption` text DEFAULT '' NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`visible` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `works_list_idx` ON `works` (`deleted_at`,`visible`,`position`);--> statement-breakpoint
ALTER TABLE `courses` ADD `scene` text;--> statement-breakpoint
ALTER TABLE `courses` ADD `format` text DEFAULT 'always' NOT NULL;--> statement-breakpoint
ALTER TABLE `courses` ADD `live_minutes` integer DEFAULT 120 NOT NULL;--> statement-breakpoint
ALTER TABLE `courses` ADD `refund_policy` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `courses` ADD `week_count` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `sections` ADD `assignment` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `sections` ADD `supplies` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `enrollments` ADD `cohort_id` text;--> statement-breakpoint
CREATE INDEX `enrollments_cohort_idx` ON `enrollments` (`cohort_id`,`status`);--> statement-breakpoint
ALTER TABLE `orders` ADD `cohort_id` text;--> statement-breakpoint
CREATE INDEX `orders_cohort_idx` ON `orders` (`cohort_id`,`status`);--> statement-breakpoint
ALTER TABLE `banners` ADD `mobile_image` text;