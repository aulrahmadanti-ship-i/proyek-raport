-- ============================================
-- E-RAPORT DATABASE SCHEMA
-- ============================================

CREATE DATABASE IF NOT EXISTS e_raport
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE e_raport;

-- ============================================
-- ROLES TABLE
-- ============================================
CREATE TABLE roles (
  id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nama_role VARCHAR(50) NOT NULL,
  slug VARCHAR(50) NOT NULL UNIQUE,
  deskripsi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO roles VALUES
  (1, 'Administrator', 'admin', 'Full system access', DEFAULT),
  (2, 'Guru', 'guru', 'Teacher access', DEFAULT),
  (3, 'Siswa', 'siswa', 'Student access', DEFAULT),
  (4, 'Orang Tua', 'orangtua', 'Parent access', DEFAULT),
  (5, 'Kepala Sekolah', 'kepsek', 'Principal access', DEFAULT);

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  nama_lengkap VARCHAR(150) NOT NULL,
  role_id TINYINT UNSIGNED NOT NULL DEFAULT 3,
  is_active TINYINT(1) DEFAULT 1,
  email_verified TINYINT(1) DEFAULT 0,
  last_login DATETIME,
  last_ip VARCHAR(45),
  login_attempts TINYINT DEFAULT 0,
  locked_until DATETIME,
  password_changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id),
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_role_id (role_id)
) ENGINE=InnoDB;

-- ============================================
-- SEKOLAH (SCHOOL INFO)
-- ============================================
CREATE TABLE sekolahs (
  id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nama_sekolah VARCHAR(200) NOT NULL,
  npsn VARCHAR(10) UNIQUE,
  nss VARCHAR(15),
  jenjang ENUM('SD','SMP','SMA','SMK') DEFAULT 'SMA',
  akreditasi ENUM('A','B','C','Belum Terakreditasi') DEFAULT 'A',
  alamat TEXT,
  kelurahan VARCHAR(100),
  kecamatan VARCHAR(100),
  kota VARCHAR(100),
  provinsi VARCHAR(100),
  kode_pos VARCHAR(10),
  nomor_hp VARCHAR(15),
  email VARCHAR(150),
  website VARCHAR(200),
  kepala_sekolah VARCHAR(150),
  nip_kepsek VARCHAR(20),
  logo VARCHAR(255) DEFAULT 'default-logo.png',
  kop_surat TEXT,
  warna_primer VARCHAR(7) DEFAULT '#2563EB',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO sekolahs (nama_sekolah, kota) VALUES ('SMA Negeri 1 Contoh', 'Jakarta');

-- ============================================
-- ADMINS TABLE
-- ============================================
CREATE TABLE admins (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  nip VARCHAR(20),
  jenis_kelamin ENUM('L','P') NOT NULL,
  tanggal_lahir DATE,
  nomor_hp VARCHAR(15),
  avatar VARCHAR(255) DEFAULT 'default.png',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- GURUS (TEACHERS)
-- ============================================
CREATE TABLE gurus (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  nip VARCHAR(20) UNIQUE,
  nuptk VARCHAR(20) UNIQUE,
  jenis_kelamin ENUM('L','P') NOT NULL,
  tanggal_lahir DATE,
  tempat_lahir VARCHAR(100),
  agama ENUM('Islam','Kristen','Katolik','Hindu','Buddha','Konghucu') DEFAULT 'Islam',
  alamat TEXT,
  nomor_hp VARCHAR(15),
  avatar VARCHAR(255) DEFAULT 'default.png',
  status_guru ENUM('PNS','PPPK','Honorer','GTT','Kontrak') NOT NULL DEFAULT 'Honorer',
  pendidikan_terakhir ENUM('S1','S2','S3','D4','D3') DEFAULT 'S1',
  jurusan VARCHAR(150),
  universitas VARCHAR(150),
  tahun_lulus YEAR,
  mata_pelajaran_utama VARCHAR(100),
  is_wali_kelas TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- SISWAS (STUDENTS)
-- ============================================
CREATE TABLE siswas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  nis VARCHAR(20) NOT NULL UNIQUE,
  nisn VARCHAR(10) UNIQUE,
  jenis_kelamin ENUM('L','P') NOT NULL,
  tanggal_lahir DATE,
  tempat_lahir VARCHAR(100),
  agama ENUM('Islam','Kristen','Katolik','Hindu','Buddha','Konghucu') DEFAULT 'Islam',
  alamat TEXT,
  nomor_hp VARCHAR(15),
  avatar VARCHAR(255) DEFAULT 'default.png',
  nama_ayah VARCHAR(150),
  pekerjaan_ayah VARCHAR(100),
  nama_ibu VARCHAR(150),
  pekerjaan_ibu VARCHAR(100),
  nomor_hp_ortu VARCHAR(15),
  email_ortu VARCHAR(150),
  tahun_masuk YEAR,
  status_siswa ENUM('Aktif','Alumni','Pindah','Keluar','Lulus') DEFAULT 'Aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_nis (nis),
  INDEX idx_nisn (nisn)
) ENGINE=InnoDB;

-- ============================================
-- ORANG TUA (PARENTS)
-- ============================================
CREATE TABLE orangtuas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  siswa_id BIGINT UNSIGNED NOT NULL,
  hubungan ENUM('Ayah','Ibu','Wali') DEFAULT 'Ayah',
  nama_lengkap VARCHAR(150) NOT NULL,
  pekerjaan VARCHAR(100),
  nomor_hp VARCHAR(15),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- TAPEL (ACADEMIC YEAR)
-- ============================================
CREATE TABLE tapels (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('1','2') NOT NULL,
  tanggal_mulai DATE,
  tanggal_selesai DATE,
  is_active TINYINT(1) DEFAULT 0,
  kkm_default TINYINT UNSIGNED DEFAULT 75,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_tapel (tahun_ajaran, semester),
  INDEX idx_active (is_active)
) ENGINE=InnoDB;

INSERT INTO tapels (tahun_ajaran, semester, is_active) VALUES ('2024/2025', '1', 1);

-- ============================================
-- KELAS (CLASSES)
-- ============================================
CREATE TABLE kelas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  tapel_id BIGINT UNSIGNED NOT NULL,
  nama_kelas VARCHAR(50) NOT NULL,
  tingkat TINYINT NOT NULL,
  jurusan VARCHAR(50),
  wali_kelas_id BIGINT UNSIGNED,
  kurikulum ENUM('2013','Merdeka','KTSP') DEFAULT '2013',
  kapasitas TINYINT DEFAULT 36,
  ruangan VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (tapel_id) REFERENCES tapels(id) ON DELETE CASCADE,
  FOREIGN KEY (wali_kelas_id) REFERENCES gurus(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================
-- SISWA-KELAS ENROLLMENT
-- ============================================
CREATE TABLE siswa_kelas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  kelas_id BIGINT UNSIGNED NOT NULL,
  tapel_id BIGINT UNSIGNED NOT NULL,
  nomor_absen TINYINT,
  tanggal_masuk DATE,
  status ENUM('Aktif','Pindah Kelas','Keluar') DEFAULT 'Aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_enrollment (siswa_id, kelas_id, tapel_id),
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE,
  FOREIGN KEY (tapel_id) REFERENCES tapels(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- MAPEL (SUBJECTS)
-- ============================================
CREATE TABLE mapels (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nama_mapel VARCHAR(150) NOT NULL,
  kode_mapel VARCHAR(15) UNIQUE,
  kelompok ENUM('A','B','C','Muatan Lokal','Pengembangan Diri') DEFAULT 'A',
  deskripsi TEXT,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- GURU-MAPEL-KELAS ASSIGNMENT
-- ============================================
CREATE TABLE guru_mapel_kelas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  guru_id BIGINT UNSIGNED NOT NULL,
  mapel_id BIGINT UNSIGNED NOT NULL,
  kelas_id BIGINT UNSIGNED NOT NULL,
  tapel_id BIGINT UNSIGNED NOT NULL,
  kkm TINYINT UNSIGNED DEFAULT 75,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_assign (guru_id, mapel_id, kelas_id, tapel_id),
  FOREIGN KEY (guru_id) REFERENCES gurus(id) ON DELETE CASCADE,
  FOREIGN KEY (mapel_id) REFERENCES mapels(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE,
  FOREIGN KEY (tapel_id) REFERENCES tapels(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- NILAI (GRADES)
-- ============================================
CREATE TABLE nilais (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  mapel_id BIGINT UNSIGNED NOT NULL,
  kelas_id BIGINT UNSIGNED NOT NULL,
  tapel_id BIGINT UNSIGNED NOT NULL,
  guru_id BIGINT UNSIGNED NOT NULL,
  nilai_harian_1 DECIMAL(5,2),
  nilai_harian_2 DECIMAL(5,2),
  nilai_harian_3 DECIMAL(5,2),
  nilai_harian_4 DECIMAL(5,2),
  nilai_harian_5 DECIMAL(5,2),
  rata_harian DECIMAL(5,2),
  nilai_uts DECIMAL(5,2),
  nilai_uas DECIMAL(5,2),
  nilai_pengetahuan DECIMAL(5,2),
  nilai_praktik DECIMAL(5,2),
  nilai_proyek DECIMAL(5,2),
  nilai_portofolio DECIMAL(5,2),
  nilai_keterampilan DECIMAL(5,2),
  sikap_spiritual ENUM('A','B','C','D') DEFAULT 'B',
  sikap_sosial ENUM('A','B','C','D') DEFAULT 'B',
  deskripsi_sikap TEXT,
  nilai_akhir DECIMAL(5,2),
  predikat ENUM('A','B','C','D'),
  deskripsi_capaian TEXT,
  kkm TINYINT UNSIGNED DEFAULT 75,
  is_lulus TINYINT(1) GENERATED ALWAYS AS (nilai_akhir >= kkm) STORED,
  status ENUM('Draft','Submitted','Approved','Revision') DEFAULT 'Draft',
  submitted_at DATETIME,
  approved_at DATETIME,
  approved_by BIGINT UNSIGNED,
  catatan_revisi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_nilai (siswa_id, mapel_id, kelas_id, tapel_id),
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE,
  FOREIGN KEY (mapel_id) REFERENCES mapels(id),
  FOREIGN KEY (kelas_id) REFERENCES kelas(id),
  FOREIGN KEY (tapel_id) REFERENCES tapels(id),
  FOREIGN KEY (guru_id) REFERENCES gurus(id),
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================
-- ABSENSI (ATTENDANCE)
-- ============================================
CREATE TABLE absensi (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  kelas_id BIGINT UNSIGNED NOT NULL,
  tapel_id BIGINT UNSIGNED NOT NULL,
  tanggal DATE NOT NULL,
  status ENUM('Hadir','Sakit','Izin','Alpa','Terlambat') NOT NULL,
  jam_masuk TIME,
  keterangan TEXT,
  dicatat_oleh BIGINT UNSIGNED,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_absensi (siswa_id, kelas_id, tanggal),
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES kelas(id),
  FOREIGN KEY (tapel_id) REFERENCES tapels(id)
) ENGINE=InnoDB;

-- ============================================
-- REKAP ABSENSI PER SEMESTER
-- ============================================
CREATE TABLE rekap_absensi (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  kelas_id BIGINT UNSIGNED NOT NULL,
  tapel_id BIGINT UNSIGNED NOT NULL,
  total_hadir SMALLINT DEFAULT 0,
  total_sakit SMALLINT DEFAULT 0,
  total_izin SMALLINT DEFAULT 0,
  total_alpa SMALLINT DEFAULT 0,
  total_terlambat SMALLINT DEFAULT 0,
  total_hari_efektif SMALLINT DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_rekap (siswa_id, kelas_id, tapel_id),
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES kelas(id),
  FOREIGN KEY (tapel_id) REFERENCES tapels(id)
) ENGINE=InnoDB;

-- ============================================
-- EKSTRAKURIKULER
-- ============================================
CREATE TABLE ekskuls (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nama_ekskul VARCHAR(150) NOT NULL,
  deskripsi TEXT,
  pembina_id BIGINT UNSIGNED,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (pembina_id) REFERENCES gurus(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE siswa_ekskul (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  ekskul_id BIGINT UNSIGNED NOT NULL,
  tapel_id BIGINT UNSIGNED NOT NULL,
  keterangan TEXT,
  nilai ENUM('A','B','C','D'),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_siswa_ekskul (siswa_id, ekskul_id, tapel_id),
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE,
  FOREIGN KEY (ekskul_id) REFERENCES ekskuls(id),
  FOREIGN KEY (tapel_id) REFERENCES tapels(id)
) ENGINE=InnoDB;

-- ============================================
-- RAPOR
-- ============================================
CREATE TABLE rapors (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  kelas_id BIGINT UNSIGNED NOT NULL,
  tapel_id BIGINT UNSIGNED NOT NULL,
  wali_kelas_id BIGINT UNSIGNED,
  catatan_wali_kelas TEXT,
  catatan_kepsek TEXT,
  prestasi_siswa TEXT,
  total_sakit TINYINT DEFAULT 0,
  total_izin TINYINT DEFAULT 0,
  total_alpa TINYINT DEFAULT 0,
  ranking_kelas TINYINT,
  total_siswa_kelas TINYINT,
  status ENUM('Draft','Diproses','Menunggu TTD','Disetujui','Diterbitkan') DEFAULT 'Draft',
  submitted_by BIGINT UNSIGNED,
  submitted_at DATETIME,
  approved_by BIGINT UNSIGNED,
  approved_at DATETIME,
  published_at DATETIME,
  pdf_path VARCHAR(255),
  pdf_generated_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_rapor (siswa_id, kelas_id, tapel_id),
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES kelas(id),
  FOREIGN KEY (tapel_id) REFERENCES tapels(id),
  FOREIGN KEY (wali_kelas_id) REFERENCES gurus(id) ON DELETE SET NULL,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================
-- CV DATA (STUDENT PORTFOLIO)
-- ============================================
CREATE TABLE cv_profiles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL UNIQUE,
  deskripsi_diri TEXT,
  motto VARCHAR(255),
  template VARCHAR(50) DEFAULT 'modern-profesional',
  accent_color VARCHAR(7) DEFAULT '#2563EB',
  font_family VARCHAR(50) DEFAULT 'sans-serif',
  dark_mode TINYINT(1) DEFAULT 0,
  layout_spacing VARCHAR(20) DEFAULT 'normal',
  show_pendidikan TINYINT(1) DEFAULT 1,
  show_organisasi TINYINT(1) DEFAULT 1,
  show_prestasi TINYINT(1) DEFAULT 1,
  show_keahlian TINYINT(1) DEFAULT 1,
  show_bahasa TINYINT(1) DEFAULT 1,
  show_sosial_media TINYINT(1) DEFAULT 1,
  show_email TINYINT(1) DEFAULT 1,
  show_phone TINYINT(1) DEFAULT 1,
  show_alamat TINYINT(1) DEFAULT 0,
  avatar_url VARCHAR(255),
  linkedin VARCHAR(200),
  instagram VARCHAR(100),
  github VARCHAR(100),
  website VARCHAR(200),
  whatsapp VARCHAR(15),
  is_public TINYINT(1) DEFAULT 0,
  slug VARCHAR(100) UNIQUE,
  view_count INT DEFAULT 0,
  public_at DATETIME,
  last_pdf_generated DATETIME,
  pdf_downloads_count INT DEFAULT 0,
  is_draft TINYINT(1) DEFAULT 0,
  last_saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cv_pendidikan (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  jenjang ENUM('SD','SMP','SMA','SMK','D3','D4','S1','S2','S3','Kursus','Lainnya') NOT NULL,
  nama_institusi VARCHAR(200) NOT NULL,
  jurusan VARCHAR(150),
  tahun_masuk YEAR,
  tahun_lulus YEAR,
  is_current TINYINT(1) DEFAULT 0,
  deskripsi TEXT,
  urutan TINYINT DEFAULT 0,
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cv_organisasi (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  nama_organisasi VARCHAR(200) NOT NULL,
  jabatan VARCHAR(150),
  tingkat ENUM('Sekolah','Kecamatan','Kabupaten','Provinsi','Nasional','Internasional') DEFAULT 'Sekolah',
  tahun_mulai YEAR,
  tahun_selesai YEAR,
  is_current TINYINT(1) DEFAULT 0,
  deskripsi TEXT,
  urutan TINYINT DEFAULT 0,
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cv_prestasi (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  nama_prestasi VARCHAR(255) NOT NULL,
  jenis ENUM('Akademik','Non-Akademik','Olahraga','Seni','Teknologi','Lainnya') DEFAULT 'Akademik',
  tingkat ENUM('Sekolah','Kecamatan','Kabupaten','Provinsi','Nasional','Internasional') DEFAULT 'Sekolah',
  juara VARCHAR(50),
  penyelenggara VARCHAR(200),
  tahun YEAR,
  bukti_dokumen VARCHAR(255),
  deskripsi TEXT,
  urutan TINYINT DEFAULT 0,
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cv_keahlian (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  nama_keahlian VARCHAR(150) NOT NULL,
  kategori ENUM('Teknis','Bahasa','Soft Skill','Desain','Musik','Olahraga','Lainnya') DEFAULT 'Teknis',
  tingkat ENUM('Pemula','Menengah','Mahir','Ahli') DEFAULT 'Menengah',
  persentase TINYINT DEFAULT 70,
  urutan TINYINT DEFAULT 0,
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cv_bahasa (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  siswa_id BIGINT UNSIGNED NOT NULL,
  bahasa VARCHAR(100) NOT NULL,
  kemampuan_lisan ENUM('Dasar','Menengah','Mahir','Native') DEFAULT 'Menengah',
  kemampuan_tulisan ENUM('Dasar','Menengah','Mahir','Native') DEFAULT 'Menengah',
  sertifikasi VARCHAR(200),
  urutan TINYINT DEFAULT 0,
  FOREIGN KEY (siswa_id) REFERENCES siswas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- AUDIT LOGS (COMPLIANCE)
-- ============================================
CREATE TABLE audit_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED,
  username VARCHAR(100),
  role VARCHAR(50),
  action ENUM('LOGIN','LOGOUT','LOGIN_FAILED','PASSWORD_CHANGE','CREATE','UPDATE','DELETE','VIEW','EXPORT','SUBMIT','APPROVE','REJECT','PUBLISH','GENERATE_PDF','DOWNLOAD') NOT NULL,
  module VARCHAR(100),
  target_type VARCHAR(100),
  target_id BIGINT UNSIGNED,
  description TEXT,
  old_values JSON,
  new_values JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_action (action),
  INDEX idx_module (module),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================
-- NOTIFICATIONS
-- ============================================
CREATE TABLE notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  judul VARCHAR(200) NOT NULL,
  pesan TEXT NOT NULL,
  tipe ENUM('info','success','warning','danger') DEFAULT 'info',
  link VARCHAR(255),
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- PENGUMUMAN (ANNOUNCEMENTS)
-- ============================================
CREATE TABLE pengumuman (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(255) NOT NULL,
  konten TEXT NOT NULL,
  untuk_role TINYINT UNSIGNED,
  dibuat_oleh BIGINT UNSIGNED,
  tanggal_mulai DATE,
  tanggal_selesai DATE,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (dibuat_oleh) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
