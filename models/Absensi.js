const pool = require('../config/database');

class Absensi {
  // Get attendance for student per day
  static async getByDate(siswaId, kelasId, tanggal) {
    try {
      const query = `
        SELECT * FROM absensi
        WHERE siswa_id = ? AND kelas_id = ? AND tanggal = ?
      `;
      const [rows] = await pool.execute(query, [siswaId, kelasId, tanggal]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error in Absensi.getByDate:', error);
      throw error;
    }
  }

  // Create or update attendance
  static async upsert(data) {
    try {
      const [existing] = await pool.execute(
        'SELECT id FROM absensi WHERE siswa_id = ? AND kelas_id = ? AND tanggal = ?',
        [data.siswa_id, data.kelas_id, data.tanggal]
      );

      if (existing.length > 0) {
        // Update
        const query = `
          UPDATE absensi
          SET status = ?, jam_masuk = ?, keterangan = ?, dicatat_oleh = ?, updated_at = NOW()
          WHERE id = ?
        `;
        await pool.execute(query, [
          data.status,
          data.jam_masuk || null,
          data.keterangan || null,
          data.dicatat_oleh || null,
          existing[0].id
        ]);
        return existing[0].id;
      } else {
        // Create
        const query = `
          INSERT INTO absensi (siswa_id, kelas_id, tapel_id, tanggal, status, jam_masuk, keterangan, dicatat_oleh)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await pool.execute(query, [
          data.siswa_id,
          data.kelas_id,
          data.tapel_id,
          data.tanggal,
          data.status,
          data.jam_masuk || null,
          data.keterangan || null,
          data.dicatat_oleh || null
        ]);
        return result.insertId;
      }
    } catch (error) {
      console.error('Error in Absensi.upsert:', error);
      throw error;
    }
  }

  // Get attendance for class on specific date
  static async getClassAttendance(kelasId, tapelId, tanggal) {
    try {
      const query = `
        SELECT a.*, s.nis, u.nama_lengkap
        FROM absensi a
        JOIN siswas s ON a.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        WHERE a.kelas_id = ? AND a.tapel_id = ? AND a.tanggal = ?
        ORDER BY u.nama_lengkap ASC
      `;
      const [rows] = await pool.execute(query, [kelasId, tapelId, tanggal]);
      return rows;
    } catch (error) {
      console.error('Error in Absensi.getClassAttendance:', error);
      throw error;
    }
  }

  // Get attendance summary per semester
  static async getRekapAbsensi(siswaId, kelasId, tapelId) {
    try {
      const query = `
        SELECT * FROM rekap_absensi
        WHERE siswa_id = ? AND kelas_id = ? AND tapel_id = ?
      `;
      const [rows] = await pool.execute(query, [siswaId, kelasId, tapelId]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error in Absensi.getRekapAbsensi:', error);
      throw error;
    }
  }

  // Update rekap absensi (called after attendance entry)
  static async updateRekap(siswaId, kelasId, tapelId) {
    try {
      const query = `
        INSERT INTO rekap_absensi (siswa_id, kelas_id, tapel_id, 
          total_hadir, total_sakit, total_izin, total_alpa, total_terlambat, total_hari_efektif)
        SELECT 
          ?, ?, ?,
          SUM(CASE WHEN status = 'Hadir' THEN 1 ELSE 0 END),
          SUM(CASE WHEN status = 'Sakit' THEN 1 ELSE 0 END),
          SUM(CASE WHEN status = 'Izin' THEN 1 ELSE 0 END),
          SUM(CASE WHEN status = 'Alpa' THEN 1 ELSE 0 END),
          SUM(CASE WHEN status = 'Terlambat' THEN 1 ELSE 0 END),
          COUNT(*)
        FROM absensi
        WHERE siswa_id = ? AND kelas_id = ? AND tapel_id = ?
        ON DUPLICATE KEY UPDATE
          total_hadir = VALUES(total_hadir),
          total_sakit = VALUES(total_sakit),
          total_izin = VALUES(total_izin),
          total_alpa = VALUES(total_alpa),
          total_terlambat = VALUES(total_terlambat),
          total_hari_efektif = VALUES(total_hari_efektif)
      `;
      await pool.execute(query, [siswaId, kelasId, tapelId, siswaId, kelasId, tapelId]);
      return true;
    } catch (error) {
      console.error('Error in Absensi.updateRekap:', error);
      throw error;
    }
  }

  // Get student attendance summary
  static async getStuAttendanceSummary(siswaId, tapelId) {
    try {
      const query = `
        SELECT r.*, k.nama_kelas, t.tahun_ajaran
        FROM rekap_absensi r
        JOIN kelas k ON r.kelas_id = k.id
        JOIN tapels t ON r.tapel_id = t.id
        WHERE r.siswa_id = ? AND r.tapel_id = ?
      `;
      const [rows] = await pool.execute(query, [siswaId, tapelId]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error in Absensi.getStuAttendanceSummary:', error);
      throw error;
    }
  }

  // Get attendance for date range
  static async getByDateRange(kelasId, tapelId, startDate, endDate) {
    try {
      const query = `
        SELECT a.*, s.nis, u.nama_lengkap
        FROM absensi a
        JOIN siswas s ON a.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        WHERE a.kelas_id = ? AND a.tapel_id = ? 
          AND a.tanggal BETWEEN ? AND ?
        ORDER BY a.tanggal DESC, u.nama_lengkap ASC
      `;
      const [rows] = await pool.execute(query, [kelasId, tapelId, startDate, endDate]);
      return rows;
    } catch (error) {
      console.error('Error in Absensi.getByDateRange:', error);
      throw error;
    }
  }

  // Get class attendance statistics
  static async getClassStatistics(kelasId, tapelId) {
    try {
      const query = `
        SELECT 
          COUNT(DISTINCT siswa_id) as total_siswa,
          SUM(CASE WHEN status = 'Hadir' THEN 1 ELSE 0 END) as total_hadir,
          SUM(CASE WHEN status = 'Sakit' THEN 1 ELSE 0 END) as total_sakit,
          SUM(CASE WHEN status = 'Izin' THEN 1 ELSE 0 END) as total_izin,
          SUM(CASE WHEN status = 'Alpa' THEN 1 ELSE 0 END) as total_alpa,
          SUM(CASE WHEN status = 'Terlambat' THEN 1 ELSE 0 END) as total_terlambat,
          COUNT(*) as total_entries
        FROM absensi
        WHERE kelas_id = ? AND tapel_id = ?
      `;
      const [rows] = await pool.execute(query, [kelasId, tapelId]);
      return rows[0] || {};
    } catch (error) {
      console.error('Error in Absensi.getClassStatistics:', error);
      throw error;
    }
  }
}

module.exports = Absensi;
