CREATE TABLE `commercialLeads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`barbershopName` varchar(255) NOT NULL,
	`message` text,
	`status` enum('pending','contacted','converted','rejected') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `commercialLeads_id` PRIMARY KEY(`id`)
);
