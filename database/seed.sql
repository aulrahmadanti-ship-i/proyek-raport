-- ============================================
-- SEED DATA FOR E-RAPORT SYSTEM
-- ============================================

-- Insert default roles (already done in schema)
-- INSERT INTO roles VALUES ...

-- Insert sekolah data
INSERT INTO sekolahs (nama_sekolah, npsn, nss, jenjang, akreditasi, alamat, kelurahan, kecamatan, kota, provinsi, kode_pos, nomor_hp, email, website, kepala_sekolah, nip_kepsek) VALUES
('SMA Negeri 1 Jakarta Selatan', '2001234', '001234567890', 'SMA', 'A', 'Jl. Gatot Subroto No. 1', 'Setiabudi', 'Kuningan', 'Jakarta Selatan', 'DKI Jakarta', '12980', '021-123456', 'info@sman1.sch.id', 'www.sman1.sch.id', 'Dr. Ahmad Siregar, M.Pd', '199205051981031001');

-- Insert admin user
INSERT INTO users (username, email, password, nama_lengkap, role_id, is_active) VALUES
('admin', 'admin@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Administrator', 1, 1);

INSERT INTO admins (user_id, nip, jenis_kelamin, tanggal_lahir) VALUES
(1, '199001011990012001', 'L', '1990-01-01');

-- Insert guru users
INSERT INTO users (username, email, password, nama_lengkap, role_id, is_active) VALUES
('guru1', 'guru1@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Ibu Siti Nurhaliza', 2, 1),
('guru2', 'guru2@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Bapak Bambang Sutrisno', 2, 1),
('guru3', 'guru3@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Ibu Dewi Lestari', 2, 1);

INSERT INTO gurus (user_id, nip, nuptk, jenis_kelamin, tanggal_lahir, tempat_lahir, agama, status_guru, pendidikan_terakhir, jurusan, universitas, tahun_lulus, mata_pelajaran_utama, is_wali_kelas) VALUES
(2, '197805051987032001', '12345678901234567890', 'P', '1978-05-05', 'Jakarta', 'Islam', 'PNS', 'S1', 'Pendidikan Matematika', 'Universitas Indonesia', 2001, 'Matematika', 1),
(3, '196703081989021001', '12345678901234567891', 'L', '1967-03-08', 'Bandung', 'Islam', 'PNS', 'S1', 'Pendidikan Bahasa Indonesia', 'Universitas Pendidikan Indonesia', 1989, 'Bahasa Indonesia', 0),
(4, '198012121993032001', '12345678901234567892', 'P', '1980-12-12', 'Yogyakarta', 'Islam', 'PNS', 'S1', 'Pendidikan Bahasa Inggris', 'Universitas Yogyakarta', 1993, 'Bahasa Inggris', 0);

-- Insert student users
INSERT INTO users (username, email, password, nama_lengkap, role_id, is_active) VALUES
('siswa1', 'siswa1@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Ahmad Rizki Fadhilah', 3, 1),
('siswa2', 'siswa2@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Siti Aminah Putri', 3, 1),
('siswa3', 'siswa3@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Budi Santoso', 3, 1),
('siswa4', 'siswa4@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Diana Handayani', 3, 1);

INSERT INTO siswas (user_id, nis, nisn, jenis_kelamin, tanggal_lahir, tempat_lahir, agama, nama_ayah, pekerjaan_ayah, nama_ibu, pekerjaan_ibu, tahun_masuk, status_siswa) VALUES
(5, '2024001', '0012345678', 'L', '2006-03-15', 'Jakarta', 'Islam', 'Ir. Rizki Suryanto', 'Insinyur', 'Siti Nurhaliza', 'Guru', 2022, 'Aktif'),
(6, '2024002', '0012345679', 'P', '2006-06-20', 'Bandung', 'Islam', 'Drs. Aminur Rohman', 'Dosen', 'Putri Handayani', 'Guru', 2022, 'Aktif'),
(7, '2024003', '0012345680', 'L', '2006-01-10', 'Yogyakarta', 'Islam', 'Bambang Sulistyo', 'Pengusaha', 'Siti Rahayu', 'Ibu Rumah Tangga', 2022, 'Aktif'),
(8, '2024004', 'P', '2006-09-25', 'Jakarta', 'Islam', 'Hendra Wijaya', 'Arsitek', 'Diana Sari', 'Dokter', 2022, 'Aktif');

-- Insert parent users
INSERT INTO users (username, email, password, nama_lengkap, role_id, is_active) VALUES
('orangtua1', 'orangtua1@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Ir. Rizki Suryanto', 4, 1);

INSERT INTO orangtuas (user_id, siswa_id, hubungan, nama_lengkap, pekerjaan, nomor_hp) VALUES
(9, 1, 'Ayah', 'Ir. Rizki Suryanto', 'Insinyur', '08123456789');

-- Insert kepala sekolah user
INSERT INTO users (username, email, password, nama_lengkap, role_id, is_active) VALUES
('kepsek', 'kepsek@sman1.sch.id', '$2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq', 'Dr. Ahmad Siregar, M.Pd', 5, 1);

-- Insert tapel
INSERT INTO tapels (tahun_ajaran, semester, tanggal_mulai, tanggal_selesai, is_active, kkm_default) VALUES
('2024/2025', '1', '2024-07-01', '2024-12-31', 1, 75),
('2024/2025', '2', '2025-01-06', '2025-06-30', 0, 75);

-- Insert mapels
INSERT INTO mapels (nama_mapel, kode_mapel, kelompok, is_active) VALUES
('Matematika', 'MTK', 'A', 1),
('Bahasa Indonesia', 'IND', 'A', 1),
('Bahasa Inggris', 'ING', 'A', 1),
('Fisika', 'FIZ', 'B', 1),
('Kimia', 'KIM', 'B', 1),
('Biologi', 'BIO', 'B', 1),
('Sejarah', 'SJR', 'B', 1),
('Geografi', 'GGR', 'B', 1),
('Pendidikan Pancasila', 'PP', 'C', 1),
('Olahraga', 'OLAHRAGA', 'C', 1);

-- Insert kelas
INSERT INTO kelas (tapel_id, nama_kelas, tingkat, jurusan, wali_kelas_id, kurikulum, kapasitas, ruangan) VALUES
(1, 'X-A', 10, 'IPA', 1, '2013', 36, 'Ruang 1'),
(1, 'X-B', 10, 'IPS', 2, '2013', 36, 'Ruang 2'),
(1, 'XI-A', 11, 'IPA', 3, '2013', 36, 'Ruang 3'),
(1, 'XI-B', 11, 'IPS', 1, '2013', 36, 'Ruang 4'),
(1, 'XII-A', 12, 'IPA', 2, '2013', 36, 'Ruang 5'),
(1, 'XII-B', 12, 'IPS', 3, '2013', 36, 'Ruang 6');

-- Insert siswa_kelas enrollment
INSERT INTO siswa_kelas (siswa_id, kelas_id, tapel_id, nomor_absen, tanggal_masuk, status) VALUES
(1, 1, 1, 1, '2024-07-01', 'Aktif'),
(2, 1, 1, 2, '2024-07-01', 'Aktif'),
(3, 2, 1, 1, '2024-07-01', 'Aktif'),
(4, 1, 1, 3, '2024-07-01', 'Aktif');

-- Insert guru_mapel_kelas assignments
INSERT INTO guru_mapel_kelas (guru_id, mapel_id, kelas_id, tapel_id, kkm) VALUES
(1, 1, 1, 1, 75),  -- Ibu Siti: Matematika kelas X-A
(2, 2, 1, 1, 75),  -- Bapak Bambang: Bahasa Indonesia kelas X-A
(3, 3, 1, 1, 75),  -- Ibu Dewi: Bahasa Inggris kelas X-A
(1, 1, 2, 1, 75),  -- Ibu Siti: Matematika kelas X-B
(2, 2, 2, 1, 75);  -- Bapak Bambang: Bahasa Indonesia kelas X-B

-- Note: Password for all test users is "password123"
-- MD5 hash can be generated with: hash -a md5 "password123"
-- Bcrypt hash used: $2a$10$0M2n8BpULEKE3vCqV1J1eu6GBsVqAiLhLJ3Z5V2W1EYX5.kUcJXLq
