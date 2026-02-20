ALTER TABLE `referrals` ADD `convertedToVisit` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `referrals` ADD `convertedToVisitAt` timestamp;