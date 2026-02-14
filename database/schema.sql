CREATE TABLE `users` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `email` varchar(255) UNIQUE NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL,
  `created_at` datetime
);

CREATE TABLE `ski_equipment` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `type` varchar(255) NOT NULL,
  `model` varchar(255) NOT NULL,
  `size` varchar(255) NOT NULL,
  `price_per_day` decimal(10,2) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `is_active` bool NOT NULL,
  `created_at` datetime
);

CREATE TABLE `reservations` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `ski_id` int NOT NULL,
  `start_date` datetime NOT NULL,
  `end_date` datetime NOT NULL,
  `status` ENUM ('reserved', 'picked_up', 'returned', 'cancelled') NOT NULL,
  `total_price` decimal(10,2),
  `created_at` datetime
);

ALTER TABLE `reservations` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

ALTER TABLE `reservations` ADD FOREIGN KEY (`ski_id`) REFERENCES `ski_equipment` (`id`);
