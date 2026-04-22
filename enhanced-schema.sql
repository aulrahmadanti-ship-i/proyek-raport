-- =====================================================
-- ENHANCED DATABASE SCHEMA FOR E-RAPORT SYSTEM
-- =====================================================
-- Original tables with improvements + new tables for:
-- 1. Grades & Values (Nilai)
-- 2. Ekstrakurikuler (Extracurricular)
-- 3. Student Attendance (Kehadiran)
-- 4. Student CV Data
-- 5. Roles & Permissions
-- 6. Audit Trail

CREATE DATABASE IF NOT EXISTS e_raport;
USE e_raport;

-- =====================================================
-- 1. CORE AUTHENTICATION & ROLES
-- =====================================================

-- Roles table (Admin, Guru, Siswa, Orang Tua, Kepala Sekolah)
CREATE TABLE IF NOT EXISTS `roles` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_role` varchar(50) NOT NULL UNIQUE,
  `deskripsi` text,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default roles
INSERT INTO `roles` (`nama_role`, `deskripsi`) VALUES
('Admin', 'Administrator sistem'),
('Guru', 'Pendidik'),
('Siswa', 'Peserta didik'),
('Orang Tua', 'Wali murid'),
('Kepala Sekolah', 'Kepala sekolah');

-- Users table (UPDATED)
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `username` varchar(100) NOT NULL UNIQUE,
  `email` varchar(100) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `nama_lengkap` varchar(100),
  `role_id` bigint(20) UNSIGNED NOT NULL DEFAULT 3,
  `is_active` tinyint(1) DEFAULT 1,
  `last_login` datetime,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE RESTRICT,
  INDEX (`role_id`),
  INDEX (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 2. SCHOOL & ORGANIZATION
-- =====================================================

-- Sekolahs table (UPDATED)
CREATE TABLE IF NOT EXISTS `sekolahs` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_sekolah` varchar(100) NOT NULL,
  `npsn` varchar(10) UNIQUE,
  `jenjang` enum('SD','SMP','SMA','SMK') DEFAULT 'SMA',
  `alamat` text,
  `kota` varchar(50),
  `provinsi` varchar(50),
  `nomor_hp` varchar(13),
  `email` varchar(100),
  `kepala_sekolah` varchar(100),
  `nip_kepala` varchar(20),
  `logo` varchar(255),
  `website` varchar(100),
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 3. ADMIN DATA
-- =====================================================

CREATE TABLE IF NOT EXISTS `admins` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` bigint(20) UNSIGNED NOT NULL UNIQUE,
  `nama_lengkap` varchar(100) NOT NULL,
  `jenis_kelamin` enum('L','P') NOT NULL,
  `tanggal_lahir` date,
  `email` varchar(100) NOT NULL,
  `nomor_hp` varchar(13),
  `avatar` varchar(255) DEFAULT 'default.png',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 4. GURU (TEACHERS)
-- =====================================================

CREATE TABLE IF NOT EXISTS `gurus` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` bigint(20) UNSIGNED NOT NULL UNIQUE,
  `nip` varchar(18) UNIQUE,
  `nama_lengkap` varchar(100) NOT NULL,
  `jenis_kelamin` enum('L','P') NOT NULL,
  `tanggal_lahir` date,
  `tempat_lahir` varchar(100),
  `agama` varchar(20),
  `alamat` text,
  `nomor_hp` varchar(13),
  `avatar` varchar(255) DEFAULT 'default.png',
  `status_guru` enum('Tetap','Honorer','Kontrak') DEFAULT 'Tetap',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 5. ACADEMIC YEAR (TAPEL)
-- =====================================================

CREATE TABLE IF NOT EXISTS `tapels` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `tahun_ajaran` varchar(9) NOT NULL UNIQUE,
  `semester` enum('1','2') NOT NULL,
  `tanggal_mulai` date,
  `tanggal_selesai` date,
  `is_active` tinyint(1) DEFAULT 0,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 6. KELAS (CLASSES)
-- =====================================================

CREATE TABLE IF NOT EXISTS `kelas` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `tapel_id` bigint(20) UNSIGNED NOT NULL,
  `nama_kelas` varchar(100) NOT NULL,
  `tingkat` int NOT NULL,
  `wali_kelas_id` bigint(20) UNSIGNED,
  `kurikulum` enum('2013','KTSP') DEFAULT '2013',
  `ruang_kelas` varchar(50),
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`tapel_id`) REFERENCES `tapels`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`wali_kelas_id`) REFERENCES `gurus`(`id`) ON DELETE SET NULL,
  INDEX (`tapel_id`),
  UNIQUE KEY `unique_kelas_per_tapel` (`tapel_id`, `nama_kelas`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 7. SISWAS (STUDENTS) - UPDATED
-- =====================================================

CREATE TABLE IF NOT EXISTS `siswas` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` bigint(20) UNSIGNED NOT NULL UNIQUE,
  `nis` varchar(20) NOT NULL UNIQUE,
  `nisn` varchar(10),
  `nama_lengkap` varchar(100) NOT NULL,
  `jenis_kelamin` enum('L','P') NOT NULL,
  `tanggal_lahir` date,
  `tempat_lahir` varchar(100),
  `agama` varchar(20),
  `alamat` text,
  `nomor_hp` varchar(13),
  `avatar` varchar(255) DEFAULT 'default.png',
  `nama_ayah` varchar(100),
  `nama_ibu` varchar(100),
  `pekerjaan_ayah` varchar(100),
  `pekerjaan_ibu` varchar(100),
  `tahun_masuk` year,
  `status_siswa` enum('Aktif','Pindah','Lulus','Diberhentikan') DEFAULT 'Aktif',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX (`user_id`),
  INDEX (`status_siswa`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 8. ENROLLMENT (SISWA - KELAS RELATIONSHIP)
-- =====================================================

CREATE TABLE IF NOT EXISTS `enrollments` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `siswa_id` bigint(20) UNSIGNED NOT NULL,
  `kelas_id` bigint(20) UNSIGNED NOT NULL,
  `nomor_absen` int,
  `status_enrollment` enum('Aktif','Pindah','Keluar') DEFAULT 'Aktif',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`siswa_id`) REFERENCES `siswas`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`kelas_id`) REFERENCES `kelas`(`id`) ON DELETE CASCADE,
  INDEX (`siswa_id`),
  INDEX (`kelas_id`),
  UNIQUE KEY `unique_enrollment` (`siswa_id`, `kelas_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 9. MAPELS (SUBJECTS)
-- =====================================================

CREATE TABLE IF NOT EXISTS `mapels` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_mapel` varchar(100) NOT NULL,
  `kode_mapel` varchar(10),
  `kelompok` varchar(50),
  `kkm` int DEFAULT 75,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_mapel` (`nama_mapel`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 10. GURU - MAPEL - KELAS ASSIGNMENT
-- =====================================================

CREATE TABLE IF NOT EXISTS `guru_mapel_kelas` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `guru_id` bigint(20) UNSIGNED NOT NULL,
  `mapel_id` bigint(20) UNSIGNED NOT NULL,
  `kelas_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`guru_id`) REFERENCES `gurus`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`mapel_id`) REFERENCES `mapels`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`kelas_id`) REFERENCES `kelas`(`id`) ON DELETE CASCADE,
  INDEX (`guru_id`),
  INDEX (`mapel_id`),
  INDEX (`kelas_id`),
  UNIQUE KEY `unique_assignment` (`guru_id`, `mapel_id`, `kelas_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 11. NILAI (GRADES) - COMPREHENSIVE
-- =====================================================

CREATE TABLE IF NOT EXISTS `nilais` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `siswa_id` bigint(20) UNSIGNED NOT NULL,
  `mapel_id` bigint(20) UNSIGNED NOT NULL,
  `kelas_id` bigint(20) UNSIGNED NOT NULL,
  `tapel_id` bigint(20) UNSIGNED NOT NULL,
  `guru_id` bigint(20) UNSIGNED,
  
  -- KI-3 (Pengetahuan / Knowledge)
  `nilai_pengetahuan` int,
  
  -- KI-4 (Keterampilan / Skills)
  `nilai_keterampilan` int,
  
  -- KI-1 (Sikap Spiritual) & KI-2 (Sikap Sosial)
  `sikap` enum('A','B','C','D') DEFAULT 'B',
  
  -- Calculated fields
  `nilai_akhir` decimal(5,2),
  `predikat` varchar(10),
  
  -- Notes
  `catatan` text,
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`siswa_id`) REFERENCES `siswas`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`mapel_id`) REFERENCES `mapels`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`kelas_id`) REFERENCES `kelas`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`tapel_id`) REFERENCES `tapels`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`guru_id`) REFERENCES `gurus`(`id`) ON DELETE SET NULL,
  
  INDEX (`siswa_id`),
  INDEX (`mapel_id`),
  INDEX (`kelas_id`),
  INDEX (`tapel_id`),
  UNIQUE KEY `unique_nilai` (`siswa_id`, `mapel_id`, `kelas_id`, `tapel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 12. ATTENDANCE (KEHADIRAN)
-- =====================================================

CREATE TABLE IF NOT EXISTS `kehadiran` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `siswa_id` bigint(20) UNSIGNED NOT NULL,
  `kelas_id` bigint(20) UNSIGNED NOT NULL,
  `tapel_id` bigint(20) UNSIGNED NOT NULL,
  `tanggal` date NOT NULL,
  `status` enum('Hadir','Sakit','Izin','Alfa') DEFAULT 'Hadir',
  `keterangan` text,
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`siswa_id`) REFERENCES `siswas`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`kelas_id`) REFERENCES `kelas`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`tapel_id`) REFERENCES `tapels`(`id`) ON DELETE CASCADE,
  
  INDEX (`siswa_id`),
  INDEX (`tanggal`),
  UNIQUE KEY `unique_kehadiran` (`siswa_id`, `tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 13. EKSTRAKURIKULER (EXTRACURRICULAR)
-- =====================================================

CREATE TABLE IF NOT EXISTS `ekstrakurikuler` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_ekskul` varchar(100) NOT NULL,
  `deskripsi` text,
  `pembina_id` bigint(20) UNSIGNED,
  `kategori` varchar(50),
  `status` enum('Aktif','Nonaktif') DEFAULT 'Aktif',
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`pembina_id`) REFERENCES `gurus`(`id`) ON DELETE SET NULL,
  INDEX (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 14. SISWA - EKSTRAKURIKULER PARTICIPATION
-- =====================================================

CREATE TABLE IF NOT EXISTS `siswa_ekstrakurikuler` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `siswa_id` bigint(20) UNSIGNED NOT NULL,
  `ekstrakurikuler_id` bigint(20) UNSIGNED NOT NULL,
  `tapel_id` bigint(20) UNSIGNED,
  `nilai_ekskul` int,
  `predikat_ekskul` varchar(10),
  `status_partisipasi` enum('Aktif','Keluar','Lulus') DEFAULT 'Aktif',
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`siswa_id`) REFERENCES `siswas`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`ekstrakurikuler_id`) REFERENCES `ekstrakurikuler`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`tapel_id`) REFERENCES `tapels`(`id`) ON DELETE SET NULL,
  
  INDEX (`siswa_id`),
  UNIQUE KEY `unique_ekskul_participation` (`siswa_id`, `ekstrakurikuler_id`, `tapel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 15. CV DATA FOR STUDENTS (EXTENDED PROFILE)
-- =====================================================

CREATE TABLE IF NOT EXISTS `cv_data` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `siswa_id` bigint(20) UNSIGNED NOT NULL UNIQUE,
  `deskripsi_diri` text,
  `hobi` json,
  `cv_template` enum('Klasik Formal','Modern Creative','Minimalis Elegan') DEFAULT 'Klasik Formal',
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`siswa_id`) REFERENCES `siswas`(`id`) ON DELETE CASCADE,
  INDEX (`siswa_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 16. EDUCATION HISTORY (FOR CV)
-- =====================================================

CREATE TABLE IF NOT EXISTS `cv_pendidikan` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `cv_data_id` bigint(20) UNSIGNED NOT NULL,
  `jenjang` varchar(50),
  `nama_sekolah` varchar(100),
  `tahun_masuk` year,
  `tahun_lulus` year,
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`cv_data_id`) REFERENCES `cv_data`(`id`) ON DELETE CASCADE,
  INDEX (`cv_data_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 17. ORGANIZATIONAL EXPERIENCE (FOR CV)
-- =====================================================

CREATE TABLE IF NOT EXISTS `cv_organisasi` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `cv_data_id` bigint(20) UNSIGNED NOT NULL,
  `nama_organisasi` varchar(100),
  `jabatan` varchar(50),
  `tahun_mulai` year,
  `tahun_selesai` year,
  `deskripsi` text,
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`cv_data_id`) REFERENCES `cv_data`(`id`) ON DELETE CASCADE,
  INDEX (`cv_data_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 18. ACHIEVEMENTS (FOR CV)
-- =====================================================

CREATE TABLE IF NOT EXISTS `cv_prestasi` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `cv_data_id` bigint(20) UNSIGNED NOT NULL,
  `nama_prestasi` varchar(100),
  `tingkat` enum('Sekolah','Kabupaten','Provinsi','Nasional','Internasional') DEFAULT 'Sekolah',
  `tahun` year,
  `penyelenggara` varchar(100),
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`cv_data_id`) REFERENCES `cv_data`(`id`) ON DELETE CASCADE,
  INDEX (`cv_data_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 19. SKILLS (FOR CV)
-- =====================================================

CREATE TABLE IF NOT EXISTS `cv_keahlian` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `cv_data_id` bigint(20) UNSIGNED NOT NULL,
  `nama_keahlian` varchar(100),
  `tingkat` enum('Pemula','Menengah','Mahir') DEFAULT 'Menengah',
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`cv_data_id`) REFERENCES `cv_data`(`id`) ON DELETE CASCADE,
  INDEX (`cv_data_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 20. LANGUAGES (FOR CV)
-- =====================================================

CREATE TABLE IF NOT EXISTS `cv_bahasa` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `cv_data_id` bigint(20) UNSIGNED NOT NULL,
  `bahasa` varchar(50),
  `kemampuan_lisan` enum('Pemula','Menengah','Mahir') DEFAULT 'Menengah',
  `kemampuan_tulisan` enum('Pemula','Menengah','Mahir') DEFAULT 'Menengah',
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`cv_data_id`) REFERENCES `cv_data`(`id`) ON DELETE CASCADE,
  INDEX (`cv_data_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 21. SOCIAL MEDIA (FOR CV)
-- =====================================================

CREATE TABLE IF NOT EXISTS `cv_sosial_media` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `cv_data_id` bigint(20) UNSIGNED NOT NULL,
  `platform` varchar(50),
  `url` varchar(255),
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`cv_data_id`) REFERENCES `cv_data`(`id`) ON DELETE CASCADE,
  INDEX (`cv_data_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 22. AUDIT TRAIL (ACTIVITY LOG)
-- =====================================================

CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` bigint(20) UNSIGNED,
  `aksi` varchar(100),
  `modul` varchar(50),
  `data_sebelum` json,
  `data_sesudah` json,
  `ip_address` varchar(45),
  
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX (`user_id`),
  INDEX (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- INSERT DEMO DATA
-- =====================================================

-- Demo user (admin)
INSERT INTO `users` (`username`, `email`, `password`, `nama_lengkap`, `role_id`, `is_active`) 
VALUES ('admin', 'admin@mail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36gZvWFm', 'Administrator', 1, 1);

-- Demo sekolah
INSERT INTO `sekolahs` (`nama_sekolah`, `npsn`, `jenjang`, `alamat`, `kota`, `provinsi`, `nomor_hp`, `email`, `kepala_sekolah`, `nip_kepala`) 
VALUES ('SMK Negeri 1 Bandung', '20207065', 'SMK', 'Jl. Soemantri No. 40, Bandung', 'Bandung', 'Jawa Barat', '02722482667', 'info@smk1bandung.sch.id', 'Dr. Drs. Muhammad Sofyan', '196404081989031002');

-- Demo tapel (academic year)
INSERT INTO `tapels` (`tahun_ajaran`, `semester`, `tanggal_mulai`, `tanggal_selesai`, `is_active`) VALUES
('2024/2025', '1', '2024-07-15', '2024-12-15', 1),
('2024/2025', '2', '2025-01-06', '2025-06-30', 0);

-- =====================================================
-- CREATE INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX idx_nilais_siswa_mapel ON nilais(siswa_id, mapel_id);
CREATE INDEX idx_nilais_tapel ON nilais(tapel_id);
CREATE INDEX idx_kehadiran_siswa_periode ON kehadiran(siswa_id, tapel_id);
CREATE INDEX idx_enrollments_siswa ON enrollments(siswa_id);
CREATE INDEX idx_guru_mapel_kelas_guru ON guru_mapel_kelas(guru_id);
CREATE INDEX idx_audit_logs_aksi ON audit_logs(aksi);
