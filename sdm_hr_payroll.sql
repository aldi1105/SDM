-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 03, 2026 at 12:14 PM
-- Server version: 8.0.30
-- PHP Version: 8.2.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `sdm_hr_payroll`
--

-- --------------------------------------------------------

--
-- Table structure for table `attendance_records`
--

CREATE TABLE `attendance_records` (
  `id` bigint UNSIGNED NOT NULL,
  `employee_id` int UNSIGNED NOT NULL,
  `shift_id` int UNSIGNED NOT NULL,
  `branch_id` int UNSIGNED DEFAULT NULL,
  `attendance_date` date NOT NULL,
  `clock_in` datetime DEFAULT NULL,
  `clock_in_lat` decimal(10,7) DEFAULT NULL,
  `clock_in_lng` decimal(10,7) DEFAULT NULL,
  `clock_in_distance_m` int UNSIGNED DEFAULT NULL,
  `clock_out` datetime DEFAULT NULL,
  `clock_out_lat` decimal(10,7) DEFAULT NULL,
  `clock_out_lng` decimal(10,7) DEFAULT NULL,
  `clock_out_distance_m` int UNSIGNED DEFAULT NULL,
  `status` enum('present','late','absent','leave','holiday','remote') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'present',
  `late_minutes` int UNSIGNED NOT NULL DEFAULT '0',
  `work_minutes` int UNSIGNED NOT NULL DEFAULT '0',
  `overtime_minutes` int UNSIGNED NOT NULL DEFAULT '0',
  `notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `attendance_records`
--

INSERT INTO `attendance_records` (`id`, `employee_id`, `shift_id`, `branch_id`, `attendance_date`, `clock_in`, `clock_in_lat`, `clock_in_lng`, `clock_in_distance_m`, `clock_out`, `clock_out_lat`, `clock_out_lng`, `clock_out_distance_m`, `status`, `late_minutes`, `work_minutes`, `overtime_minutes`, `notes`, `created_at`, `updated_at`) VALUES
(1, 1, 1, NULL, '2026-12-01', '2026-12-01 08:25:00', NULL, NULL, NULL, '2026-12-01 17:40:00', NULL, NULL, NULL, 'present', 0, 495, 10, 'On time', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 2, 1, NULL, '2026-12-01', '2026-12-01 08:28:00', NULL, NULL, NULL, '2026-12-01 17:35:00', NULL, NULL, NULL, 'present', 0, 487, 5, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 3, 1, NULL, '2026-12-01', '2026-12-01 08:52:00', NULL, NULL, NULL, '2026-12-01 17:45:00', NULL, NULL, NULL, 'late', 22, 473, 0, 'Macet Tol Dalam Kota', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 4, 2, NULL, '2026-12-01', '2026-12-01 09:20:00', NULL, NULL, NULL, '2026-12-01 19:00:00', NULL, NULL, NULL, 'present', 0, 520, 30, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(5, 5, 2, NULL, '2026-12-01', '2026-12-01 09:15:00', NULL, NULL, NULL, '2026-12-01 18:35:00', NULL, NULL, NULL, 'remote', 0, 500, 5, 'WFH Sprint Release', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(6, 6, 2, NULL, '2026-12-01', '2026-12-01 09:29:00', NULL, NULL, NULL, '2026-12-01 20:30:00', NULL, NULL, NULL, 'present', 0, 601, 120, 'Deploy Hotfix', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(7, 7, 1, NULL, '2026-12-01', '2026-12-01 08:20:00', NULL, NULL, NULL, '2026-12-01 17:30:00', NULL, NULL, NULL, 'present', 0, 490, 0, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(8, 8, 1, NULL, '2026-12-01', '2026-12-01 08:55:00', NULL, NULL, NULL, '2026-12-01 17:30:00', NULL, NULL, NULL, 'late', 25, 455, 0, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(9, 2, 1, NULL, '2026-12-02', '2026-12-02 08:22:00', NULL, NULL, NULL, '2026-12-02 17:35:00', NULL, NULL, NULL, 'present', 0, 493, 0, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(10, 3, 1, NULL, '2026-12-02', '2026-12-02 08:29:00', NULL, NULL, NULL, '2026-12-02 17:40:00', NULL, NULL, NULL, 'present', 0, 491, 0, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(11, 4, 2, NULL, '2026-12-02', '2026-12-02 09:18:00', NULL, NULL, NULL, '2026-12-02 18:35:00', NULL, NULL, NULL, 'present', 0, 497, 0, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(12, 5, 2, NULL, '2026-12-02', '2026-12-02 09:24:00', NULL, NULL, NULL, '2026-12-02 18:40:00', NULL, NULL, NULL, 'present', 0, 496, 0, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(13, 6, 2, NULL, '2026-12-02', '2026-12-02 09:28:00', NULL, NULL, NULL, '2026-12-02 18:30:00', NULL, NULL, NULL, 'present', 0, 482, 0, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(14, 5, 2, NULL, '2026-12-03', '2026-12-03 18:12:59', NULL, NULL, NULL, '2026-12-03 18:13:01', NULL, NULL, NULL, 'late', 522, 0, 0, NULL, '2026-12-03 11:12:59', '2026-12-03 11:13:01'),
(15, 1, 1, 3, '2026-12-03', '2026-12-03 19:05:26', '-6.2894580', '107.2921272', 11, NULL, NULL, NULL, NULL, 'late', 635, 0, 0, NULL, '2026-12-03 12:05:26', '2026-12-03 12:05:26');

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` int UNSIGNED DEFAULT NULL,
  `user_email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `module` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `action` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_type` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_id` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `old_values` json DEFAULT NULL,
  `new_values` json DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `user_id`, `user_email`, `module`, `action`, `entity_type`, `entity_id`, `description`, `old_values`, `new_values`, `ip_address`, `user_agent`, `created_at`) VALUES
(1, 1, 'admin@sdmpro.id', 'auth', 'LOGIN', 'User', '1', 'Super Admin berhasil masuk ke sistem', NULL, '{\"email\": \"admin@sdmpro.id\"}', '127.0.0.1', NULL, '2026-12-03 11:12:15'),
(2, 3, 'payroll@sdmpro.id', 'payroll', 'PAYROLL_PAY', 'PayrollPeriod', '2', 'Menandai Payroll November 2026 telah dibayarkan', '{\"status\": \"approved\"}', '{\"status\": \"paid\"}', '127.0.0.1', NULL, '2026-12-03 11:12:15'),
(3, 2, 'hr@sdmpro.id', 'employees', 'CREATE', 'Employee', '8', 'Menambahkan karyawan baru Kevin Mahendra (EMP-2026-008)', NULL, '{\"full_name\": \"Kevin Mahendra\", \"employee_code\": \"EMP-2026-008\"}', '127.0.0.1', NULL, '2026-12-03 11:12:15'),
(4, 5, 'ayu@sdmpro.id', 'auth', 'LOGIN', 'User', '5', 'Ayu Lestari berhasil masuk ke sistem', NULL, '{\"role\": \"employee\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:12:50'),
(5, 5, 'ayu@sdmpro.id', 'attendance', 'CLOCK_IN', 'Attendance', '14', 'Clock-in karyawan #5 pada 2026-12-03 18:12:59', NULL, '{\"id\": 14, \"notes\": null, \"status\": \"late\", \"clock_in\": \"2026-12-03 18:12:59\", \"shift_id\": 2, \"clock_out\": null, \"created_at\": \"2026-12-03 18:12:59\", \"updated_at\": \"2026-12-03 18:12:59\", \"employee_id\": 5, \"late_minutes\": 522, \"work_minutes\": 0, \"attendance_date\": \"2026-12-03\", \"overtime_minutes\": 0}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:12:59'),
(6, 5, 'ayu@sdmpro.id', 'attendance', 'CLOCK_OUT', 'Attendance', '14', 'Clock-out karyawan #5 pada 2026-12-03 18:13:01', '{\"id\": 14, \"notes\": null, \"status\": \"late\", \"clock_in\": \"2026-12-03 18:12:59\", \"end_time\": \"18:30:00\", \"shift_id\": 2, \"clock_out\": null, \"created_at\": \"2026-12-03 18:12:59\", \"shift_name\": \"Flexible Tech (09:30 - 18:30)\", \"start_time\": \"09:30:00\", \"updated_at\": \"2026-12-03 18:12:59\", \"employee_id\": 5, \"late_minutes\": 522, \"work_minutes\": 0, \"break_minutes\": 60, \"grace_minutes\": 30, \"attendance_date\": \"2026-12-03\", \"overtime_minutes\": 0}', '{\"id\": 14, \"notes\": null, \"status\": \"late\", \"clock_in\": \"2026-12-03 18:12:59\", \"shift_id\": 2, \"clock_out\": \"2026-12-03 18:13:01\", \"created_at\": \"2026-12-03 18:12:59\", \"updated_at\": \"2026-12-03 18:13:01\", \"employee_id\": 5, \"late_minutes\": 522, \"work_minutes\": 0, \"attendance_date\": \"2026-12-03\", \"overtime_minutes\": 0}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:13:01'),
(7, 4, 'manager@sdmpro.id', 'auth', 'LOGIN', 'User', '4', 'Dimas Wijaya berhasil masuk ke sistem', NULL, '{\"role\": \"dept_manager\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:14:10'),
(8, 1, 'admin@sdmpro.id', 'auth', 'LOGIN', 'User', '1', 'Raka Pratama berhasil masuk ke sistem', NULL, '{\"role\": \"super_admin\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:19:21'),
(9, 1, 'admin@sdmpro.id', 'auth', 'LOGIN', 'User', '1', 'Raka Pratama berhasil masuk ke sistem', NULL, '{\"role\": \"super_admin\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:26:53'),
(10, 1, 'admin@sdmpro.id', 'branches', 'UPDATE', 'Branch', '1', 'Memperbarui cabang GPS Kantor Pusat Jakarta', '{\"id\": 1, \"code\": \"HQ-JKT\", \"name\": \"Kantor Pusat Jakarta\", \"address\": \"Jl. Jend. Sudirman Kav. 45, Jakarta Selatan\", \"latitude\": \"-6.2087634\", \"is_active\": 1, \"longitude\": \"106.8455990\", \"created_at\": \"2026-12-03 18:17:25\", \"updated_at\": \"2026-12-03 18:17:25\", \"radius_meters\": 150, \"allow_anywhere\": 0}', '{\"id\": 1, \"code\": \"HQ-JKT\", \"name\": \"Kantor Pusat Jakarta\", \"address\": \"Kampus A Horizon University Indonesia, KM 1, Jalan Pangkal Perjuangan, Tanjungpura, Karawang Barat, Kota Karawang, Jawa Barat, 41316, Indonesia\", \"latitude\": \"-6.2893184\", \"is_active\": 1, \"longitude\": \"107.2921012\", \"created_at\": \"2026-12-03 18:17:25\", \"updated_at\": \"2026-12-03 18:28:52\", \"radius_meters\": 150, \"allow_anywhere\": 0}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:28:52'),
(11, 1, 'admin@sdmpro.id', 'branches', 'UPDATE', 'Branch', '1', 'Memperbarui cabang GPS Kantor Pusat Jakarta', '{\"id\": 1, \"code\": \"HQ-JKT\", \"name\": \"Kantor Pusat Jakarta\", \"address\": \"Kampus A Horizon University Indonesia, KM 1, Jalan Pangkal Perjuangan, Tanjungpura, Karawang Barat, Kota Karawang, Jawa Barat, 41316, Indonesia\", \"latitude\": \"-6.2893184\", \"is_active\": 1, \"longitude\": \"107.2921012\", \"created_at\": \"2026-12-03 18:17:25\", \"updated_at\": \"2026-12-03 18:28:52\", \"radius_meters\": 150, \"allow_anywhere\": 0}', '{\"id\": 1, \"code\": \"HQ-JKT\", \"name\": \"Kantor Pusat Jakarta\", \"address\": \"Kampus A Horizon University Indonesia, KM 1, Jalan Pangkal Perjuangan, Tanjungpura, Karawang Barat, Kota Karawang, Jawa Barat, 41316, Indonesia\", \"latitude\": \"-6.2892947\", \"is_active\": 1, \"longitude\": \"107.2920973\", \"created_at\": \"2026-12-03 18:17:25\", \"updated_at\": \"2026-12-03 18:32:25\", \"radius_meters\": 150, \"allow_anywhere\": 0}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:32:25'),
(12, 1, 'admin@sdmpro.id', 'branches', 'CREATE', 'Branch', '3', 'Menambah cabang GPS karawang', NULL, '{\"id\": 3, \"code\": \"KRW\", \"name\": \"karawang\", \"address\": \"Kampus B Horizon University Indonesia, KM 1, Jalan Pangkal Perjuangan, Tanjungpura, Karawang Barat, Kota Karawang, Jawa Barat, 41316, Indonesia\", \"latitude\": \"-6.2893636\", \"is_active\": 1, \"longitude\": \"107.2921216\", \"created_at\": \"2026-12-03 18:59:32\", \"updated_at\": \"2026-12-03 18:59:32\", \"radius_meters\": 150, \"allow_anywhere\": 0}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:59:32'),
(13, 1, 'admin@sdmpro.id', 'branches', 'DELETE', 'Branch', '1', 'Menghapus cabang GPS Kantor Pusat Jakarta', '{\"id\": 1, \"code\": \"HQ-JKT\", \"name\": \"Kantor Pusat Jakarta\", \"address\": \"Kampus A Horizon University Indonesia, KM 1, Jalan Pangkal Perjuangan, Tanjungpura, Karawang Barat, Kota Karawang, Jawa Barat, 41316, Indonesia\", \"latitude\": \"-6.2892947\", \"is_active\": 1, \"longitude\": \"107.2920973\", \"created_at\": \"2026-12-03 18:17:25\", \"updated_at\": \"2026-12-03 18:32:25\", \"radius_meters\": 150, \"allow_anywhere\": 0}', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:59:55'),
(14, 1, 'admin@sdmpro.id', 'branches', 'DELETE', 'Branch', '2', 'Menghapus cabang GPS Cabang Bebas (Segala Tempat)', '{\"id\": 2, \"code\": \"ANYWHERE\", \"name\": \"Cabang Bebas (Segala Tempat)\", \"address\": \"Absensi fleksibel / WFH / Dinas Luar\", \"latitude\": \"0.0000000\", \"is_active\": 1, \"longitude\": \"0.0000000\", \"created_at\": \"2026-12-03 18:17:25\", \"updated_at\": \"2026-12-03 18:17:25\", \"radius_meters\": 0, \"allow_anywhere\": 1}', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:00:02'),
(15, 5, 'ayu@sdmpro.id', 'auth', 'LOGIN', 'User', '5', 'Ayu Lestari berhasil masuk ke sistem', NULL, '{\"role\": \"employee\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:00:21'),
(16, 1, 'admin@sdmpro.id', 'auth', 'LOGIN', 'User', '1', 'Raka Pratama berhasil masuk ke sistem', NULL, '{\"role\": \"super_admin\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:00:36'),
(17, 2, 'hr@sdmpro.id', 'auth', 'LOGIN', 'User', '2', 'Siti Rahmawati berhasil masuk ke sistem', NULL, '{\"role\": \"hr_manager\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:01:41'),
(18, 1, 'admin@sdmpro.id', 'auth', 'LOGIN', 'User', '1', 'Raka Pratama berhasil masuk ke sistem', NULL, '{\"role\": \"super_admin\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:05:04'),
(19, 1, 'admin@sdmpro.id', 'attendance', 'CLOCK_IN', 'Attendance', '15', 'Clock-in karyawan #1 pada 2026-12-03 19:05:26', NULL, '{\"id\": 15, \"notes\": null, \"status\": \"late\", \"clock_in\": \"2026-12-03 19:05:26\", \"shift_id\": 1, \"branch_id\": 3, \"clock_out\": null, \"created_at\": \"2026-12-03 19:05:26\", \"updated_at\": \"2026-12-03 19:05:26\", \"employee_id\": 1, \"clock_in_lat\": \"-6.2894580\", \"clock_in_lng\": \"107.2921272\", \"late_minutes\": 635, \"work_minutes\": 0, \"clock_out_lat\": null, \"clock_out_lng\": null, \"attendance_date\": \"2026-12-03\", \"overtime_minutes\": 0, \"clock_in_distance_m\": 11, \"clock_out_distance_m\": null}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:05:26'),
(20, 2, 'hr@sdmpro.id', 'auth', 'LOGIN', 'User', '2', 'Siti Rahmawati berhasil masuk ke sistem', NULL, '{\"role\": \"hr_manager\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:11:16');

-- --------------------------------------------------------

--
-- Table structure for table `branches`
--

CREATE TABLE `branches` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `latitude` decimal(10,7) NOT NULL DEFAULT '0.0000000',
  `longitude` decimal(10,7) NOT NULL DEFAULT '0.0000000',
  `radius_meters` int UNSIGNED NOT NULL DEFAULT '100',
  `allow_anywhere` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `branches`
--

INSERT INTO `branches` (`id`, `code`, `name`, `address`, `latitude`, `longitude`, `radius_meters`, `allow_anywhere`, `is_active`, `created_at`, `updated_at`) VALUES
(3, 'KRW', 'karawang', 'Kampus B Horizon University Indonesia, KM 1, Jalan Pangkal Perjuangan, Tanjungpura, Karawang Barat, Kota Karawang, Jawa Barat, 41316, Indonesia', '-6.2893636', '107.2921216', 150, 0, 1, '2026-12-03 11:59:32', '2026-12-03 11:59:32');

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

CREATE TABLE `departments` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `parent_id` int UNSIGNED DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`id`, `code`, `name`, `parent_id`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'EXEC', 'Executive & Strategy', NULL, 'Direksi dan manajemen strategis perusahaan', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 'HRGA', 'Human Resources & GA', 1, 'Pengelolaan SDM, rekrutmen, kepatuhan, dan umum', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 'FIN', 'Finance & Accounting', 1, 'Keuangan, akuntansi, pajak, dan penggajian', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 'ENG', 'Engineering & Product', 1, 'Pengembangan perangkat lunak dan infrastruktur IT', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(5, 'OPS', 'Operations & Sales', 1, 'Operasional bisnis dan kemitraan klien', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `employees`
--

CREATE TABLE `employees` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED DEFAULT NULL,
  `employee_code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `national_id_enc` text COLLATE utf8mb4_unicode_ci,
  `npwp_enc` text COLLATE utf8mb4_unicode_ci,
  `bank_name` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bank_account_enc` text COLLATE utf8mb4_unicode_ci,
  `department_id` int UNSIGNED NOT NULL,
  `position_id` int UNSIGNED NOT NULL,
  `shift_id` int UNSIGNED NOT NULL,
  `manager_id` int UNSIGNED DEFAULT NULL,
  `employment_type` enum('permanent','contract','probation','intern') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'permanent',
  `employment_status` enum('active','on_leave','resigned','terminated') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `ptkp_status` enum('TK/0','TK/1','TK/2','TK/3','K/0','K/1','K/2','K/3') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TK/0',
  `join_date` date NOT NULL,
  `resign_date` date DEFAULT NULL,
  `base_salary` decimal(15,2) NOT NULL DEFAULT '0.00',
  `address` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `employees`
--

INSERT INTO `employees` (`id`, `user_id`, `employee_code`, `full_name`, `email`, `phone`, `national_id_enc`, `npwp_enc`, `bank_name`, `bank_account_enc`, `department_id`, `position_id`, `shift_id`, `manager_id`, `employment_type`, `employment_status`, `ptkp_status`, `join_date`, `resign_date`, `base_salary`, `address`, `created_at`, `updated_at`) VALUES
(1, 1, 'EMP-2024-001', 'Raka Pratama', 'admin@sdmpro.id', '08111000001', '3174011001900001', '09.123.456.7-011.000', 'BCA', '5210987651', 1, 1, 1, NULL, 'permanent', 'active', 'K/1', '2024-01-10', NULL, '32000000.00', 'Jl. Jend. Sudirman Kav. 45, Jakarta Selatan', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 2, 'EMP-2024-002', 'Siti Rahmawati', 'hr@sdmpro.id', '08111000002', '3174015505920002', '09.234.567.8-012.000', 'Mandiri', '1240008899123', 2, 2, 1, 1, 'permanent', 'active', 'K/0', '2024-02-01', NULL, '17500000.00', 'Jl. Kemang Timur No. 18, Jakarta Selatan', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 3, 'EMP-2024-003', 'Budi Santoso', 'payroll@sdmpro.id', '08111000003', '3174011208930003', '09.345.678.9-013.000', 'BCA', '5210445566', 3, 3, 1, 1, 'permanent', 'active', 'TK/0', '2024-03-15', NULL, '13500000.00', 'Jl. Tebet Barat Dalam No. 7, Jakarta Selatan', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 4, 'EMP-2024-004', 'Dimas Wijaya', 'manager@sdmpro.id', '08111000004', '3275011404910004', '09.456.789.0-014.000', 'BCA', '5210778899', 4, 4, 2, 1, 'permanent', 'active', 'K/2', '2024-04-01', NULL, '22000000.00', 'Jl. Bintaro Utama Sektor 9, Tangerang Selatan', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(5, 5, 'EMP-2025-005', 'Ayu Lestari', 'ayu@sdmpro.id', '08111000005', '3173016209960005', '09.567.890.1-015.000', 'BNI', '0887766554', 4, 6, 2, 4, 'permanent', 'active', 'TK/0', '2025-01-06', NULL, '11500000.00', 'Jl. Panjang No. 22, Jakarta Barat', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(6, NULL, 'EMP-2025-006', 'Farhan Hakim', 'farhan@sdmpro.id', '08111000006', '3276010311940006', '09.678.901.2-016.000', 'Mandiri', '1240007711223', 4, 5, 2, 4, 'permanent', 'active', 'K/1', '2025-03-10', NULL, '16500000.00', 'Jl. Margonda Raya No. 88, Depok', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(7, NULL, 'EMP-2025-007', 'Nadia Kusuma', 'nadia@sdmpro.id', '08111000007', '3171014807970007', '09.789.012.3-017.000', 'BCA', '5210990011', 5, 7, 1, 1, 'contract', 'active', 'TK/0', '2025-06-01', NULL, '13000000.00', 'Jl. Cikini Raya No. 12, Jakarta Pusat', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(8, NULL, 'EMP-2026-008', 'Kevin Mahendra', 'kevin@sdmpro.id', '08111000008', '3172011902990008', NULL, 'BRI', '020601009988', 2, 8, 1, 2, 'probation', 'active', 'TK/0', '2026-10-01', NULL, '8500000.00', 'Jl. Kelapa Gading Boulevard, Jakarta Utara', '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `employee_leave_balances`
--

CREATE TABLE `employee_leave_balances` (
  `id` int UNSIGNED NOT NULL,
  `employee_id` int UNSIGNED NOT NULL,
  `leave_type_id` int UNSIGNED NOT NULL,
  `year` year NOT NULL,
  `quota_days` decimal(5,1) NOT NULL DEFAULT '0.0',
  `used_days` decimal(5,1) NOT NULL DEFAULT '0.0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `employee_leave_balances`
--

INSERT INTO `employee_leave_balances` (`id`, `employee_id`, `leave_type_id`, `year`, `quota_days`, `used_days`, `created_at`, `updated_at`) VALUES
(1, 8, 1, 2026, '12.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 7, 1, 2026, '12.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 6, 1, 2026, '12.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 5, 1, 2026, '12.0', '2.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(5, 4, 1, 2026, '12.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(6, 3, 1, 2026, '12.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(7, 2, 1, 2026, '12.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(8, 1, 1, 2026, '12.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(9, 8, 2, 2026, '14.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(10, 7, 2, 2026, '14.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(11, 6, 2, 2026, '14.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(12, 5, 2, 2026, '14.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(13, 4, 2, 2026, '14.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(14, 3, 2, 2026, '14.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(15, 2, 2, 2026, '14.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(16, 1, 2, 2026, '14.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(17, 8, 3, 2026, '3.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(18, 7, 3, 2026, '3.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(19, 6, 3, 2026, '3.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(20, 5, 3, 2026, '3.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(21, 4, 3, 2026, '3.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(22, 3, 3, 2026, '3.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(23, 2, 3, 2026, '3.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(24, 1, 3, 2026, '3.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(25, 8, 4, 2026, '30.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(26, 7, 4, 2026, '30.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(27, 6, 4, 2026, '30.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(28, 5, 4, 2026, '30.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(29, 4, 4, 2026, '30.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(30, 3, 4, 2026, '30.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(31, 2, 4, 2026, '30.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(32, 1, 4, 2026, '30.0', '0.0', '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `employee_salary_components`
--

CREATE TABLE `employee_salary_components` (
  `id` int UNSIGNED NOT NULL,
  `employee_id` int UNSIGNED NOT NULL,
  `component_id` int UNSIGNED NOT NULL,
  `amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `effective_date` date DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `employee_salary_components`
--

INSERT INTO `employee_salary_components` (`id`, `employee_id`, `component_id`, `amount`, `effective_date`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 1, 4, '750000.00', '2025-01-01', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 4, 4, '500000.00', '2025-01-01', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 6, 5, '500000.00', '2026-10-01', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `leave_requests`
--

CREATE TABLE `leave_requests` (
  `id` bigint UNSIGNED NOT NULL,
  `employee_id` int UNSIGNED NOT NULL,
  `leave_type_id` int UNSIGNED NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `total_days` decimal(5,1) NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','approved','rejected','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `approved_by` int UNSIGNED DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `rejection_reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `leave_requests`
--

INSERT INTO `leave_requests` (`id`, `employee_id`, `leave_type_id`, `start_date`, `end_date`, `total_days`, `reason`, `status`, `approved_by`, `approved_at`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 5, 1, '2026-11-18', '2026-11-19', '2.0', 'Acara keluarga di Bandung', 'approved', 4, '2026-11-15 10:15:00', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 6, 1, '2026-12-21', '2026-12-23', '3.0', 'Cuti akhir tahun bersama keluarga', 'pending', NULL, NULL, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 7, 2, '2026-12-03', '2026-12-03', '1.0', 'Kontrol kesehatan rutin', 'pending', NULL, NULL, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `leave_types`
--

CREATE TABLE `leave_types` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `default_quota_days` smallint UNSIGNED NOT NULL DEFAULT '12',
  `is_paid` tinyint(1) NOT NULL DEFAULT '1',
  `requires_approval` tinyint(1) NOT NULL DEFAULT '1',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `leave_types`
--

INSERT INTO `leave_types` (`id`, `code`, `name`, `default_quota_days`, `is_paid`, `requires_approval`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'ANNUAL', 'Cuti Tahunan', 12, 1, 1, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 'SICK', 'Cuti Sakit', 14, 1, 1, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 'MARRIAGE', 'Cuti Menikah / Keluarga', 3, 1, 1, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 'UNPAID', 'Izin Tidak Dibayar (Unpaid)', 30, 0, 1, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `overtime_requests`
--

CREATE TABLE `overtime_requests` (
  `id` bigint UNSIGNED NOT NULL,
  `employee_id` int UNSIGNED NOT NULL,
  `overtime_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `hours` decimal(5,2) NOT NULL,
  `multiplier` decimal(4,2) NOT NULL DEFAULT '1.50',
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `approved_by` int UNSIGNED DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `rejection_reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `overtime_requests`
--

INSERT INTO `overtime_requests` (`id`, `employee_id`, `overtime_date`, `start_time`, `end_time`, `hours`, `multiplier`, `reason`, `status`, `approved_by`, `approved_at`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 6, '2026-12-01', '18:30:00', '20:30:00', '2.00', '1.50', 'Migrasi database dan verifikasi release produksi', 'approved', 4, '2026-12-02 09:00:00', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 5, '2026-12-02', '18:30:00', '21:00:00', '2.50', '1.50', 'Testing integrasi modul payroll', 'pending', NULL, NULL, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 3, '2026-11-25', '17:30:00', '20:30:00', '3.00', '1.50', 'Rekonsiliasi PPh21 bulanan', 'approved', 1, '2026-11-26 08:45:00', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `payroll_items`
--

CREATE TABLE `payroll_items` (
  `id` bigint UNSIGNED NOT NULL,
  `payroll_run_id` bigint UNSIGNED NOT NULL,
  `component_id` int UNSIGNED DEFAULT NULL,
  `item_code` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `item_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `item_type` enum('earning','deduction') COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `payroll_items`
--

INSERT INTO `payroll_items` (`id`, `payroll_run_id`, `component_id`, `item_code`, `item_name`, `item_type`, `amount`, `notes`) VALUES
(1, 1, NULL, 'BASE', 'Gaji Pokok', 'earning', '32000000.00', NULL),
(2, 1, 1, 'ALW-TRN', 'Tunjangan Transportasi', 'earning', '750000.00', NULL),
(3, 1, 2, 'ALW-MEL', 'Tunjangan Makan', 'earning', '850000.00', NULL),
(4, 1, 3, 'ALW-POS', 'Tunjangan Jabatan (10%)', 'earning', '3200000.00', NULL),
(5, 1, 4, 'ALW-COM', 'Tunjangan Komunikasi', 'earning', '750000.00', NULL),
(6, 1, NULL, 'BPJS-EMP', 'Iuran BPJS Kesehatan & TK (Karyawan)', 'deduction', '450000.00', NULL),
(7, 1, NULL, 'PPH21', 'Potongan Pajak PPh21', 'deduction', '3250000.00', NULL),
(8, 1, 6, 'DED-COOP', 'Iuran Koperasi', 'deduction', '150000.00', NULL),
(9, 3, NULL, 'BASE', 'Gaji Pokok', 'earning', '13500000.00', NULL),
(10, 3, 1, 'ALW-TRN', 'Tunjangan Transportasi', 'earning', '750000.00', NULL),
(11, 3, 2, 'ALW-MEL', 'Tunjangan Makan', 'earning', '850000.00', NULL),
(12, 3, 3, 'ALW-POS', 'Tunjangan Jabatan (10%)', 'earning', '1350000.00', NULL),
(13, 3, NULL, 'OVERTIME', 'Upah Lembur (3.0 jam)', 'earning', '350000.00', NULL),
(14, 3, NULL, 'BPJS-EMP', 'Iuran BPJS Kesehatan & TK (Karyawan)', 'deduction', '450000.00', NULL),
(15, 3, NULL, 'PPH21', 'Potongan Pajak PPh21', 'deduction', '720000.00', NULL),
(16, 3, 6, 'DED-COOP', 'Iuran Koperasi', 'deduction', '150000.00', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `payroll_periods`
--

CREATE TABLE `payroll_periods` (
  `id` int UNSIGNED NOT NULL,
  `period_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `pay_date` date NOT NULL,
  `status` enum('draft','calculated','approved','paid') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `total_employees` int UNSIGNED NOT NULL DEFAULT '0',
  `total_gross` decimal(18,2) NOT NULL DEFAULT '0.00',
  `total_deductions` decimal(18,2) NOT NULL DEFAULT '0.00',
  `total_net` decimal(18,2) NOT NULL DEFAULT '0.00',
  `created_by` int UNSIGNED DEFAULT NULL,
  `approved_by` int UNSIGNED DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `paid_at` datetime DEFAULT NULL,
  `notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `payroll_periods`
--

INSERT INTO `payroll_periods` (`id`, `period_code`, `name`, `start_date`, `end_date`, `pay_date`, `status`, `total_employees`, `total_gross`, `total_deductions`, `total_net`, `created_by`, `approved_by`, `approved_at`, `paid_at`, `notes`, `created_at`, `updated_at`) VALUES
(1, '2026-10', 'Payroll Oktober 2026', '2026-10-01', '2026-10-31', '2026-10-28', 'paid', 8, '160550000.00', '12840000.00', '147710000.00', 3, 2, '2026-10-26 14:00:00', '2026-10-28 09:00:00', 'Pembayaran gaji Oktober 2026 selesai', '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, '2026-11', 'Payroll November 2026', '2026-11-01', '2026-11-30', '2026-11-27', 'paid', 8, '161250000.00', '12980000.00', '148270000.00', 3, 2, '2026-11-25 15:30:00', '2026-11-27 09:00:00', 'Pembayaran gaji November 2026 selesai', '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `payroll_runs`
--

CREATE TABLE `payroll_runs` (
  `id` bigint UNSIGNED NOT NULL,
  `period_id` int UNSIGNED NOT NULL,
  `employee_id` int UNSIGNED NOT NULL,
  `base_salary` decimal(15,2) NOT NULL DEFAULT '0.00',
  `total_allowances` decimal(15,2) NOT NULL DEFAULT '0.00',
  `overtime_pay` decimal(15,2) NOT NULL DEFAULT '0.00',
  `gross_salary` decimal(15,2) NOT NULL DEFAULT '0.00',
  `bpjs_employee` decimal(15,2) NOT NULL DEFAULT '0.00',
  `tax_pph21` decimal(15,2) NOT NULL DEFAULT '0.00',
  `other_deductions` decimal(15,2) NOT NULL DEFAULT '0.00',
  `total_deductions` decimal(15,2) NOT NULL DEFAULT '0.00',
  `net_salary` decimal(15,2) NOT NULL DEFAULT '0.00',
  `present_days` int UNSIGNED NOT NULL DEFAULT '0',
  `late_count` int UNSIGNED NOT NULL DEFAULT '0',
  `absent_days` int UNSIGNED NOT NULL DEFAULT '0',
  `leave_days` decimal(5,1) NOT NULL DEFAULT '0.0',
  `overtime_hours` decimal(6,2) NOT NULL DEFAULT '0.00',
  `status` enum('draft','approved','paid') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `payroll_runs`
--

INSERT INTO `payroll_runs` (`id`, `period_id`, `employee_id`, `base_salary`, `total_allowances`, `overtime_pay`, `gross_salary`, `bpjs_employee`, `tax_pph21`, `other_deductions`, `total_deductions`, `net_salary`, `present_days`, `late_count`, `absent_days`, `leave_days`, `overtime_hours`, `status`, `notes`, `created_at`, `updated_at`) VALUES
(1, 2, 1, '32000000.00', '5550000.00', '0.00', '37550000.00', '450000.00', '3250000.00', '150000.00', '3850000.00', '33700000.00', 21, 0, 0, '0.0', '0.00', 'paid', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 2, 2, '17500000.00', '3350000.00', '0.00', '20850000.00', '450000.00', '1150000.00', '150000.00', '1750000.00', '19100000.00', 21, 0, 0, '0.0', '0.00', 'paid', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 2, 3, '13500000.00', '2950000.00', '350000.00', '16800000.00', '450000.00', '720000.00', '150000.00', '1320000.00', '15480000.00', 21, 1, 0, '0.0', '3.00', 'paid', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 2, 4, '22000000.00', '4300000.00', '0.00', '26300000.00', '450000.00', '1680000.00', '150000.00', '2280000.00', '24020000.00', 21, 0, 0, '0.0', '0.00', 'paid', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(5, 2, 5, '11500000.00', '2750000.00', '0.00', '14250000.00', '345000.00', '480000.00', '150000.00', '975000.00', '13275000.00', 19, 0, 0, '2.0', '0.00', 'paid', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(6, 2, 6, '16500000.00', '3250000.00', '0.00', '19750000.00', '450000.00', '980000.00', '650000.00', '2080000.00', '17670000.00', 21, 0, 0, '0.0', '0.00', 'paid', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(7, 2, 7, '13000000.00', '2900000.00', '0.00', '15900000.00', '390000.00', '560000.00', '150000.00', '1100000.00', '14800000.00', 21, 0, 0, '0.0', '0.00', 'paid', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(8, 2, 8, '8500000.00', '2450000.00', '0.00', '10950000.00', '255000.00', '220000.00', '150000.00', '625000.00', '10325000.00', 21, 1, 0, '0.0', '0.00', 'paid', NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `payroll_settings`
--

CREATE TABLE `payroll_settings` (
  `id` tinyint UNSIGNED NOT NULL DEFAULT '1',
  `working_days_per_month` smallint UNSIGNED NOT NULL DEFAULT '22',
  `overtime_hourly_divisor` smallint UNSIGNED NOT NULL DEFAULT '173',
  `late_penalty_per_minute` decimal(12,2) NOT NULL DEFAULT '0.00',
  `bpjs_kes_enabled` tinyint(1) NOT NULL DEFAULT '1',
  `bpjs_kes_rate` decimal(5,2) NOT NULL DEFAULT '1.00',
  `bpjs_kes_cap` decimal(15,2) NOT NULL DEFAULT '12000000.00',
  `bpjs_tk_enabled` tinyint(1) NOT NULL DEFAULT '1',
  `bpjs_tk_rate` decimal(5,2) NOT NULL DEFAULT '3.00',
  `bpjs_tk_cap` decimal(15,2) NOT NULL DEFAULT '11000000.00',
  `pph21_enabled` tinyint(1) NOT NULL DEFAULT '1',
  `updated_by` int UNSIGNED DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `payroll_settings`
--

INSERT INTO `payroll_settings` (`id`, `working_days_per_month`, `overtime_hourly_divisor`, `late_penalty_per_minute`, `bpjs_kes_enabled`, `bpjs_kes_rate`, `bpjs_kes_cap`, `bpjs_tk_enabled`, `bpjs_tk_rate`, `bpjs_tk_cap`, `pph21_enabled`, `updated_by`, `updated_at`) VALUES
(1, 22, 173, '0.00', 1, '1.00', '12000000.00', 1, '3.00', '11000000.00', 1, NULL, '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `permissions`
--

CREATE TABLE `permissions` (
  `id` int UNSIGNED NOT NULL,
  `module` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `action` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `permissions`
--

INSERT INTO `permissions` (`id`, `module`, `action`, `code`, `description`, `created_at`) VALUES
(1, 'dashboard', 'view', 'dashboard.view', 'Melihat ringkasan dashboard HR & Payroll', '2026-12-03 11:12:15'),
(2, 'employees', 'view', 'employees.view', 'Melihat daftar dan detail karyawan', '2026-12-03 11:12:15'),
(3, 'employees', 'create', 'employees.create', 'Menambah karyawan baru', '2026-12-03 11:12:15'),
(4, 'employees', 'update', 'employees.update', 'Mengubah data karyawan', '2026-12-03 11:12:15'),
(5, 'employees', 'delete', 'employees.delete', 'Menghapus data karyawan', '2026-12-03 11:12:15'),
(6, 'departments', 'manage', 'departments.manage', 'CRUD data departemen', '2026-12-03 11:12:15'),
(7, 'positions', 'manage', 'positions.manage', 'CRUD data jabatan', '2026-12-03 11:12:15'),
(8, 'salary_components', 'manage', 'salary_components.manage', 'CRUD komponen gaji', '2026-12-03 11:12:15'),
(9, 'shifts', 'manage', 'shifts.manage', 'CRUD shift kerja', '2026-12-03 11:12:15'),
(10, 'attendance', 'view', 'attendance.view', 'Melihat seluruh riwayat absensi', '2026-12-03 11:12:15'),
(11, 'attendance', 'manage', 'attendance.manage', 'Input dan koreksi absensi karyawan', '2026-12-03 11:12:15'),
(12, 'attendance', 'clock', 'attendance.clock', 'Clock-in dan clock-out mandiri', '2026-12-03 11:12:15'),
(13, 'leaves', 'view', 'leaves.view', 'Melihat pengajuan cuti', '2026-12-03 11:12:15'),
(14, 'leaves', 'create', 'leaves.create', 'Mengajukan cuti', '2026-12-03 11:12:15'),
(15, 'leaves', 'approve', 'leaves.approve', 'Menyetujui atau menolak pengajuan cuti', '2026-12-03 11:12:15'),
(16, 'overtime', 'view', 'overtime.view', 'Melihat pengajuan lembur', '2026-12-03 11:12:15'),
(17, 'overtime', 'create', 'overtime.create', 'Mengajukan lembur', '2026-12-03 11:12:15'),
(18, 'overtime', 'approve', 'overtime.approve', 'Menyetujui atau menolak pengajuan lembur', '2026-12-03 11:12:15'),
(19, 'payroll', 'view', 'payroll.view', 'Melihat seluruh periode dan data payroll', '2026-12-03 11:12:15'),
(20, 'payroll', 'view_own', 'payroll.view_own', 'Melihat slip gaji pribadi', '2026-12-03 11:12:15'),
(21, 'payroll', 'create', 'payroll.create', 'Membuat periode penggajian', '2026-12-03 11:12:15'),
(22, 'payroll', 'calculate', 'payroll.calculate', 'Menjalankan kalkulasi payroll', '2026-12-03 11:12:15'),
(23, 'payroll', 'approve', 'payroll.approve', 'Menyetujui hasil kalkulasi payroll', '2026-12-03 11:12:15'),
(24, 'payroll', 'pay', 'payroll.pay', 'Menandai payroll telah dibayarkan', '2026-12-03 11:12:15'),
(25, 'users', 'manage', 'users.manage', 'CRUD akun pengguna', '2026-12-03 11:12:15'),
(26, 'roles', 'manage', 'roles.manage', 'CRUD role dan permission matrix', '2026-12-03 11:12:15'),
(27, 'audit_logs', 'view', 'audit_logs.view', 'Melihat log audit sistem', '2026-12-03 11:12:15'),
(28, 'branches', 'manage', 'branches.manage', 'CRUD cabang dan titik radius GPS absensi', '2026-12-03 11:17:25');

-- --------------------------------------------------------

--
-- Table structure for table `positions`
--

CREATE TABLE `positions` (
  `id` int UNSIGNED NOT NULL,
  `department_id` int UNSIGNED DEFAULT NULL,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `level` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Staff',
  `min_salary` decimal(15,2) NOT NULL DEFAULT '0.00',
  `max_salary` decimal(15,2) NOT NULL DEFAULT '0.00',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `positions`
--

INSERT INTO `positions` (`id`, `department_id`, `code`, `title`, `level`, `min_salary`, `max_salary`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 1, 'CTO', 'Chief Technology Officer', 'Executive', '25000000.00', '45000000.00', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 2, 'HRM', 'HR Manager', 'Manager', '14000000.00', '22000000.00', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 3, 'PAY', 'Payroll & Tax Specialist', 'Senior', '10000000.00', '16000000.00', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 4, 'EM', 'Engineering Manager', 'Manager', '18000000.00', '28000000.00', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(5, 4, 'SWE-SR', 'Senior Software Engineer', 'Senior', '14000000.00', '22000000.00', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(6, 4, 'SWE-MD', 'Software Engineer', 'Mid', '9000000.00', '14000000.00', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(7, 5, 'OPS-LD', 'Operations Lead', 'Lead', '11000000.00', '17000000.00', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(8, 2, 'HR-STF', 'HR Generalist', 'Staff', '7000000.00', '11000000.00', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `refresh_tokens`
--

CREATE TABLE `refresh_tokens` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `token_hash` char(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NOT NULL,
  `revoked_at` datetime DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `refresh_tokens`
--

INSERT INTO `refresh_tokens` (`id`, `user_id`, `token_hash`, `expires_at`, `revoked_at`, `ip_address`, `user_agent`, `created_at`) VALUES
(1, 5, 'b8f31b7a953acca3dbb0090b0df754fe6baedbc479dd391f1b6d775ce0d1d480', '2026-12-10 18:12:50', '2026-12-03 18:14:05', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:12:50'),
(2, 4, 'a6322b3c2c10458abdcc3322c613639f574b19e5b5660ea4b4248e897a1df441', '2026-12-10 18:14:10', '2026-12-03 18:19:18', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:14:10'),
(3, 1, 'd1354b658b5d45ff077712d9075b286b521d51bc9fa2ef12bf42ef0f98e3fc44', '2026-12-10 18:19:21', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:19:21'),
(4, 1, '8ed32451faae68929c564d2998c976ffb94c777e67388a75e2a70369007c8dff', '2026-12-10 18:26:53', '2026-12-03 19:00:15', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 11:26:53'),
(5, 5, '7e288754e6afa23df5e730dae321d08ad2365c858e332a7241257bc7f3462fe0', '2026-12-10 19:00:21', '2026-12-03 19:00:32', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:00:21'),
(6, 1, '1f4af99be30c6e3be38077f7d778173a5987242560f02d270a97a92510cc5566', '2026-12-10 19:00:36', '2026-12-03 19:01:36', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:00:36'),
(7, 2, '881cb2ad0dd438f13a4f3d0215948788a8fa259657c6b84850032318f98d4f8b', '2026-12-10 19:01:41', '2026-12-03 19:04:59', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:01:41'),
(8, 1, 'b0c8d0d1b84940dba37f36b6c12d2a34f1d193969c751d68fc608ebaf8858505', '2026-12-10 19:05:04', '2026-12-03 19:11:12', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:05:04'),
(9, 2, '9c7fe47cf1259a8f9285bbf2278b2c886df01adc03b0dd57acd4dbd5a4617069', '2026-12-10 19:11:16', '2026-12-03 19:11:38', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '2026-12-03 12:11:16');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `code`, `name`, `description`, `is_system`, `created_at`, `updated_at`) VALUES
(1, 'super_admin', 'Super Admin', 'Akses penuh ke seluruh modul, keamanan, RBAC, dan persetujuan akhir', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 'hr_manager', 'HR Manager', 'Mengelola karyawan, organisasi, absensi, cuti, lembur, dan melihat payroll', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 'payroll_officer', 'Payroll Officer', 'Mengelola komponen gaji, kalkulasi periode penggajian, dan pembayaran', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 'dept_manager', 'Department Manager', 'Melihat tim departemen serta menyetujui cuti dan lembur', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(5, 'employee', 'Employee', 'Self-service absensi, pengajuan cuti/lembur, dan melihat slip gaji pribadi', 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `role_permissions`
--

CREATE TABLE `role_permissions` (
  `role_id` int UNSIGNED NOT NULL,
  `permission_id` int UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role_permissions`
--

INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(1, 1),
(2, 1),
(3, 1),
(4, 1),
(5, 1),
(1, 2),
(2, 2),
(3, 2),
(4, 2),
(1, 3),
(2, 3),
(1, 4),
(2, 4),
(1, 5),
(2, 5),
(1, 6),
(2, 6),
(1, 7),
(2, 7),
(1, 8),
(3, 8),
(1, 9),
(2, 9),
(1, 10),
(2, 10),
(3, 10),
(4, 10),
(1, 11),
(2, 11),
(1, 12),
(2, 12),
(3, 12),
(4, 12),
(5, 12),
(1, 13),
(2, 13),
(3, 13),
(4, 13),
(5, 13),
(1, 14),
(2, 14),
(4, 14),
(5, 14),
(1, 15),
(2, 15),
(4, 15),
(1, 16),
(2, 16),
(3, 16),
(4, 16),
(5, 16),
(1, 17),
(2, 17),
(4, 17),
(5, 17),
(1, 18),
(2, 18),
(4, 18),
(1, 19),
(2, 19),
(3, 19),
(1, 20),
(2, 20),
(3, 20),
(4, 20),
(5, 20),
(1, 21),
(3, 21),
(1, 22),
(3, 22),
(1, 23),
(2, 23),
(1, 24),
(3, 24),
(1, 25),
(1, 26),
(1, 27),
(2, 27),
(1, 28);

-- --------------------------------------------------------

--
-- Table structure for table `salary_components`
--

CREATE TABLE `salary_components` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('earning','deduction') COLLATE utf8mb4_unicode_ci NOT NULL,
  `calculation_type` enum('fixed','percentage_of_base') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'fixed',
  `default_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `is_taxable` tinyint(1) NOT NULL DEFAULT '1',
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `salary_components`
--

INSERT INTO `salary_components` (`id`, `code`, `name`, `type`, `calculation_type`, `default_amount`, `is_taxable`, `is_default`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'ALW-TRN', 'Tunjangan Transportasi', 'earning', 'fixed', '750000.00', 1, 1, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 'ALW-MEL', 'Tunjangan Makan', 'earning', 'fixed', '850000.00', 1, 1, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(3, 'ALW-POS', 'Tunjangan Jabatan', 'earning', 'percentage_of_base', '10.00', 1, 1, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 'ALW-COM', 'Tunjangan Komunikasi', 'earning', 'fixed', '350000.00', 1, 0, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(5, 'DED-LOAN', 'Cicilan Kasbon Karyawan', 'deduction', 'fixed', '500000.00', 0, 0, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(6, 'DED-COOP', 'Iuran Koperasi', 'deduction', 'fixed', '150000.00', 0, 1, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `shifts`
--

CREATE TABLE `shifts` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `grace_minutes` smallint UNSIGNED NOT NULL DEFAULT '15',
  `break_minutes` smallint UNSIGNED NOT NULL DEFAULT '60',
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `shifts`
--

INSERT INTO `shifts` (`id`, `code`, `name`, `start_time`, `end_time`, `grace_minutes`, `break_minutes`, `is_default`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'REG-08', 'Regular Office (08:30 - 17:30)', '08:30:00', '17:30:00', 15, 60, 1, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(2, 'FLX-09', 'Flexible Tech (09:30 - 18:30)', '09:30:00', '18:30:00', 30, 60, 0, 1, '2026-12-03 11:12:15', '2026-12-03 11:12:15');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int UNSIGNED NOT NULL,
  `role_id` int UNSIGNED NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `failed_login_attempts` smallint UNSIGNED NOT NULL DEFAULT '0',
  `locked_until` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `role_id`, `name`, `email`, `username`, `password_hash`, `is_active`, `failed_login_attempts`, `locked_until`, `last_login_at`, `created_at`, `updated_at`) VALUES
(1, 1, 'Raka Pratama', 'admin@sdmpro.id', 'superadmin', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1, 0, NULL, '2026-12-03 19:05:04', '2026-12-03 11:12:15', '2026-12-03 12:05:04'),
(2, 2, 'Siti Rahmawati', 'hr@sdmpro.id', 'hrmanager', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1, 0, NULL, '2026-12-03 19:11:16', '2026-12-03 11:12:15', '2026-12-03 12:11:16'),
(3, 3, 'Budi Santoso', 'payroll@sdmpro.id', 'payrollofficer', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1, 0, NULL, NULL, '2026-12-03 11:12:15', '2026-12-03 11:12:15'),
(4, 4, 'Dimas Wijaya', 'manager@sdmpro.id', 'deptmanager', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1, 0, NULL, '2026-12-03 18:14:10', '2026-12-03 11:12:15', '2026-12-03 11:14:10'),
(5, 5, 'Ayu Lestari', 'ayu@sdmpro.id', 'ayulestari', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1, 0, NULL, '2026-12-03 19:00:21', '2026-12-03 11:12:15', '2026-12-03 12:00:21');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `attendance_records`
--
ALTER TABLE `attendance_records`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_att_emp_date` (`employee_id`,`attendance_date`),
  ADD KEY `idx_att_date` (`attendance_date`),
  ADD KEY `idx_att_status` (`status`),
  ADD KEY `fk_att_shift` (`shift_id`);

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_al_user` (`user_id`),
  ADD KEY `idx_al_module` (`module`),
  ADD KEY `idx_al_action` (`action`),
  ADD KEY `idx_al_created` (`created_at`);

--
-- Indexes for table `branches`
--
ALTER TABLE `branches`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `idx_departments_parent` (`parent_id`),
  ADD KEY `idx_departments_active` (`is_active`);

--
-- Indexes for table `employees`
--
ALTER TABLE `employees`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `employee_code` (`employee_code`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_emp_dept` (`department_id`),
  ADD KEY `idx_emp_pos` (`position_id`),
  ADD KEY `idx_emp_status` (`employment_status`),
  ADD KEY `idx_emp_type` (`employment_type`),
  ADD KEY `idx_emp_name` (`full_name`),
  ADD KEY `fk_emp_shift` (`shift_id`),
  ADD KEY `fk_emp_manager` (`manager_id`);

--
-- Indexes for table `employee_leave_balances`
--
ALTER TABLE `employee_leave_balances`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_elb_emp_type_year` (`employee_id`,`leave_type_id`,`year`),
  ADD KEY `fk_elb_lt` (`leave_type_id`);

--
-- Indexes for table `employee_salary_components`
--
ALTER TABLE `employee_salary_components`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_emp_comp` (`employee_id`,`component_id`),
  ADD KEY `fk_esc_comp` (`component_id`);

--
-- Indexes for table `leave_requests`
--
ALTER TABLE `leave_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_lr_emp` (`employee_id`),
  ADD KEY `idx_lr_status` (`status`),
  ADD KEY `idx_lr_dates` (`start_date`,`end_date`),
  ADD KEY `fk_lr_lt` (`leave_type_id`),
  ADD KEY `fk_lr_approver` (`approved_by`);

--
-- Indexes for table `leave_types`
--
ALTER TABLE `leave_types`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `overtime_requests`
--
ALTER TABLE `overtime_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_ot_emp` (`employee_id`),
  ADD KEY `idx_ot_date` (`overtime_date`),
  ADD KEY `idx_ot_status` (`status`),
  ADD KEY `fk_ot_approver` (`approved_by`);

--
-- Indexes for table `payroll_items`
--
ALTER TABLE `payroll_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pi_run` (`payroll_run_id`),
  ADD KEY `fk_pi_comp` (`component_id`);

--
-- Indexes for table `payroll_periods`
--
ALTER TABLE `payroll_periods`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `period_code` (`period_code`),
  ADD KEY `idx_pp_status` (`status`),
  ADD KEY `idx_pp_dates` (`start_date`,`end_date`),
  ADD KEY `fk_pp_creator` (`created_by`),
  ADD KEY `fk_pp_approver` (`approved_by`);

--
-- Indexes for table `payroll_runs`
--
ALTER TABLE `payroll_runs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_pr_period_emp` (`period_id`,`employee_id`),
  ADD KEY `idx_pr_status` (`status`),
  ADD KEY `fk_pr_emp` (`employee_id`);

--
-- Indexes for table `payroll_settings`
--
ALTER TABLE `payroll_settings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `permissions`
--
ALTER TABLE `permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `idx_permissions_module` (`module`);

--
-- Indexes for table `positions`
--
ALTER TABLE `positions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `idx_positions_dept` (`department_id`),
  ADD KEY `idx_positions_active` (`is_active`);

--
-- Indexes for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `token_hash` (`token_hash`),
  ADD KEY `idx_rt_user` (`user_id`),
  ADD KEY `idx_rt_expires` (`expires_at`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD PRIMARY KEY (`role_id`,`permission_id`),
  ADD KEY `fk_rp_permission` (`permission_id`);

--
-- Indexes for table `salary_components`
--
ALTER TABLE `salary_components`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `idx_sc_type` (`type`),
  ADD KEY `idx_sc_active` (`is_active`);

--
-- Indexes for table `shifts`
--
ALTER TABLE `shifts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `username` (`username`),
  ADD KEY `idx_users_role` (`role_id`),
  ADD KEY `idx_users_active` (`is_active`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `attendance_records`
--
ALTER TABLE `attendance_records`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `branches`
--
ALTER TABLE `branches`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `employees`
--
ALTER TABLE `employees`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `employee_leave_balances`
--
ALTER TABLE `employee_leave_balances`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT for table `employee_salary_components`
--
ALTER TABLE `employee_salary_components`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `leave_requests`
--
ALTER TABLE `leave_requests`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `leave_types`
--
ALTER TABLE `leave_types`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `overtime_requests`
--
ALTER TABLE `overtime_requests`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `payroll_items`
--
ALTER TABLE `payroll_items`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `payroll_periods`
--
ALTER TABLE `payroll_periods`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `payroll_runs`
--
ALTER TABLE `payroll_runs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `positions`
--
ALTER TABLE `positions`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `salary_components`
--
ALTER TABLE `salary_components`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `shifts`
--
ALTER TABLE `shifts`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `attendance_records`
--
ALTER TABLE `attendance_records`
  ADD CONSTRAINT `fk_att_emp` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_att_shift` FOREIGN KEY (`shift_id`) REFERENCES `shifts` (`id`) ON DELETE RESTRICT;

--
-- Constraints for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD CONSTRAINT `fk_al_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `departments`
--
ALTER TABLE `departments`
  ADD CONSTRAINT `fk_departments_parent` FOREIGN KEY (`parent_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `employees`
--
ALTER TABLE `employees`
  ADD CONSTRAINT `fk_emp_dept` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_emp_manager` FOREIGN KEY (`manager_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_emp_pos` FOREIGN KEY (`position_id`) REFERENCES `positions` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_emp_shift` FOREIGN KEY (`shift_id`) REFERENCES `shifts` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_emp_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `employee_leave_balances`
--
ALTER TABLE `employee_leave_balances`
  ADD CONSTRAINT `fk_elb_emp` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_elb_lt` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `employee_salary_components`
--
ALTER TABLE `employee_salary_components`
  ADD CONSTRAINT `fk_esc_comp` FOREIGN KEY (`component_id`) REFERENCES `salary_components` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_esc_emp` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `leave_requests`
--
ALTER TABLE `leave_requests`
  ADD CONSTRAINT `fk_lr_approver` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_lr_emp` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_lr_lt` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`) ON DELETE RESTRICT;

--
-- Constraints for table `overtime_requests`
--
ALTER TABLE `overtime_requests`
  ADD CONSTRAINT `fk_ot_approver` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_ot_emp` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `payroll_items`
--
ALTER TABLE `payroll_items`
  ADD CONSTRAINT `fk_pi_comp` FOREIGN KEY (`component_id`) REFERENCES `salary_components` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_pi_run` FOREIGN KEY (`payroll_run_id`) REFERENCES `payroll_runs` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `payroll_periods`
--
ALTER TABLE `payroll_periods`
  ADD CONSTRAINT `fk_pp_approver` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_pp_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `payroll_runs`
--
ALTER TABLE `payroll_runs`
  ADD CONSTRAINT `fk_pr_emp` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_pr_period` FOREIGN KEY (`period_id`) REFERENCES `payroll_periods` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `positions`
--
ALTER TABLE `positions`
  ADD CONSTRAINT `fk_positions_dept` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  ADD CONSTRAINT `fk_rt_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD CONSTRAINT `fk_rp_permission` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_rp_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
