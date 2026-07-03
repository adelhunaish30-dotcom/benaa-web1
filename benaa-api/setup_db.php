<?php
// setup_db.php
// Script to automatically create and synchronize database schema.

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");

$host = "localhost";
$user = "root";
$password = "";
$dbname = "db_benaa";

$conn = new mysqli($host, $user, $password);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database connection failed: " . $conn->connect_error], JSON_UNESCAPED_UNICODE);
    exit();
}

// 1. Create database if not exists
if (!$conn->query("CREATE DATABASE IF NOT EXISTS `$dbname` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to create database: " . $conn->error], JSON_UNESCAPED_UNICODE);
    exit();
}

$conn->select_db($dbname);

// 2. Define queries
$queries = [
    "consultants" => "CREATE TABLE IF NOT EXISTS `consultants` (
      `id` VARCHAR(50) NOT NULL,
      `name` VARCHAR(100) NOT NULL,
      `title_ar` VARCHAR(100) NOT NULL,
      `title_en` VARCHAR(100) NOT NULL,
      `email` VARCHAR(100) DEFAULT NULL,
      `phone` VARCHAR(20) DEFAULT NULL,
      `status` ENUM('Active', 'Inactive') DEFAULT 'Active',
      `avatar_url` VARCHAR(255) DEFAULT NULL,
      PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

    "orders" => "CREATE TABLE IF NOT EXISTS `orders` (
      `id` VARCHAR(50) NOT NULL,
      `user_id` VARCHAR(50) NOT NULL,
      `customer_name` VARCHAR(100) NOT NULL,
      `customer_phone` VARCHAR(20) NOT NULL,
      `products_summary` TEXT DEFAULT NULL,
      `total_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      `payment_method` VARCHAR(50) NOT NULL DEFAULT 'Cash',
      `status` ENUM('New', 'Under Review', 'Supplied', 'Completed') NOT NULL DEFAULT 'New',
      `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

    "projects" => "CREATE TABLE IF NOT EXISTS `projects` (
      `id` VARCHAR(50) NOT NULL,
      `user_id` VARCHAR(50) NOT NULL,
      `name` VARCHAR(150) NOT NULL,
      `type` ENUM('residential', 'commercial', 'infrastructure') NOT NULL DEFAULT 'residential',
      `city` VARCHAR(50) NOT NULL,
      `status` ENUM('Active', 'Completed', 'New Request') NOT NULL DEFAULT 'New Request',
      `area` FLOAT NOT NULL DEFAULT 0.0,
      `cost` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
      `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      `consultants_id` VARCHAR(50) DEFAULT NULL,
      PRIMARY KEY (`id`),
      FOREIGN KEY (`consultants_id`) REFERENCES `consultants` (`id`) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

    "payment_receipts" => "CREATE TABLE IF NOT EXISTS `payment_receipts` (
      `id` INT AUTO_INCREMENT NOT NULL,
      `order_id` VARCHAR(50) NOT NULL,
      `payment_method` ENUM('Kuraimi Express', 'Kuraimi App', 'CAC Bank', 'YKB') NOT NULL DEFAULT 'Kuraimi App',
      `payment_status` VARCHAR(20) DEFAULT 'Pending',
      `transaction_no` VARCHAR(100) NOT NULL UNIQUE,
      `amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      `receipt_image` VARCHAR(255) DEFAULT NULL,
      `status` ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
      `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (`id`),
      FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

    "consultation_requests" => "CREATE TABLE IF NOT EXISTS `consultation_requests` (
      `id` INT AUTO_INCREMENT NOT NULL,
      `consultant_id` VARCHAR(50) DEFAULT NULL,
      `customer_name` VARCHAR(100) NOT NULL,
      `customer_email` VARCHAR(100) DEFAULT NULL,
      `customer_phone` VARCHAR(20) NOT NULL,
      `message` TEXT DEFAULT NULL,
      `status` ENUM('Pending', 'Addressed', 'Closed') NOT NULL DEFAULT 'Pending',
      `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;",

    "consultations" => "CREATE TABLE IF NOT EXISTS `consultations` (
      `id` varchar(64) NOT NULL,
      `customer_name` varchar(255) NOT NULL,
      `customer_email` varchar(255) NOT NULL,
      `customer_phone` varchar(64) NOT NULL,
      `message` text NOT NULL,
      `status` varchar(64) NOT NULL,
      `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
      PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;"
];

$results = [];
foreach ($queries as $tableName => $query) {
    if ($conn->query($query)) {
        $results[$tableName] = "Created or verified successfully.";
    } else {
        $results[$tableName] = "Error: " . $conn->error;
    }
}

// Check if tables already had columns, and alter if necessary (e.g. consultants_id datatype in projects)
$conn->query("SET FOREIGN_KEY_CHECKS = 0");
// Modify columns to be 100% compliant with structural data types
$conn->query("ALTER TABLE `projects` MODIFY COLUMN `consultants_id` VARCHAR(50) DEFAULT NULL");
$conn->query("SET FOREIGN_KEY_CHECKS = 1");

echo json_encode([
    "success" => true,
    "message" => "Database initialization script executed.",
    "database" => $dbname,
    "details" => $results
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
?>
