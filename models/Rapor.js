const pool = require('../config/database');

class Rapor {
  // Create or update rapor
  static async upsert(data) {
    try {
      const [existing] = await pool.execute(
        'SELECT id FROM rapors WHERE siswa_id = ? AND kelas_id = ? AND tapel_id = ?',
        [data.siswa_id, data.kelas_id, data.tapel_id]
      );

      if (existing.length > 0) {
        // Update
        const query = `
          UPDATE rapors
          SET catatan_wali_kelas = ?, catatan_kepsek = ?, prestasi_siswa = ?,
              total_sakit = ?, total_izin = ?, total_alpa = ?,
              ranking_kelas = ?, total_siswa_kelas = ?, updated_at = NOW()
          WHERE id = ?
        `;
        await pool.execute(query, [
          data.catatan_wali_kelas || null,
          data.catatan_kepsek || null,
          data.prestasi_siswa || null,
          data.total_sakit || 0,
          data.total_izin || 0,
          data.total_alpa || 0,
          data.ranking_kelas || null,
          data.total_siswa_kelas || null,
          existing[0].id
        ]);
        return existing[0].id;
      } else {
        // Create
        const query = `
          INSERT INTO rapors 
          (siswa_id, kelas_id, tapel_id, wali_kelas_id,
           catatan_wali_kelas, catatan_kepsek, prestasi_siswa,
           total_sakit, total_izin, total_alpa,
           ranking_kelas, total_siswa_kelas, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await pool.execute(query, [
          data.siswa_id,
          data.kelas_id,
          data.tapel_id,
          data.wali_kelas_id || null,
          data.catatan_wali_kelas || null,
          data.catatan_kepsek || null,
          data.prestasi_siswa || null,
          data.total_sakit || 0,
          data.total_izin || 0,
          data.total_alpa || 0,
          data.ranking_kelas || null,
          data.total_siswa_kelas || null,
          'Draft'
        ]);
        return result.insertId;
      }
    } catch (error) {
      console.error('Error in Rapor.upsert:', error);
      throw error;
    }
  }

  // Get rapor by ID
  static async getById(id) {
    try {
      const query = `
        SELECT r.*, 
               s.nis, u.nama_lengkap as siswa_nama, s.jenis_kelamin,
               k.nama_kelas, t.tahun_ajaran,
               wg.nama_lengkap as wali_nama,
               COUNT(DISTINCT n.id) as total_mapel
        FROM rapors r
        JOIN siswas s ON r.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        JOIN kelas k ON r.kelas_id = k.id
        JOIN tapels t ON r.tapel_id = t.id
        LEFT JOIN gurus wg ON r.wali_kelas_id = wg.id
        LEFT JOIN nilais n ON r.siswa_id = n.siswa_id 
          AND n.kelas_id = r.kelas_id AND n.tapel_id = r.tapel_id
        WHERE r.id = ?
        GROUP BY r.id
      `;
      const [rows] = await pool.execute(query, [id]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error in Rapor.getById:', error);
      throw error;
    }
  }

  // Get rapor for siswa
  static async getBySiswa(siswaId, tapelId) {
    try {
      const query = `
        SELECT r.*, k.nama_kelas, t.tahun_ajaran
        FROM rapors r
        JOIN kelas k ON r.kelas_id = k.id
        JOIN tapels t ON r.tapel_id = t.id
        WHERE r.siswa_id = ? AND r.tapel_id = ?
      `;
      const [rows] = await pool.execute(query, [siswaId, tapelId]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error in Rapor.getBySiswa:', error);
      throw error;
    }
  }

  // Get pending rapors for wali kelas
  static async getPendingForWaliKelas(guruId, status = 'Diproses') {
    try {
      const query = `
        SELECT r.*, k.nama_kelas, t.tahun_ajaran, u.nama_lengkap as siswa_nama
        FROM rapors r
        JOIN kelas k ON r.kelas_id = k.id
        JOIN tapels t ON r.tapel_id = t.id
        JOIN siswas s ON r.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        WHERE r.wali_kelas_id = ? AND r.status = ?
        ORDER BY k.nama_kelas, u.nama_lengkap
      `;
      const [rows] = await pool.execute(query, [guruId, status]);
      return rows;
    } catch (error) {
      console.error('Error in Rapor.getPendingForWaliKelas:', error);
      throw error;
    }
  }

  // Get pending rapors for kepala sekolah
  static async getPendingForKepsek(status = 'Menunggu TTD') {
    try {
      const query = `
        SELECT r.*, k.nama_kelas, t.tahun_ajaran, u.nama_lengkap as siswa_nama,
               wg.nama_lengkap as wali_nama
        FROM rapors r
        JOIN kelas k ON r.kelas_id = k.id
        JOIN tapels t ON r.tapel_id = t.id
        JOIN siswas s ON r.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        LEFT JOIN gurus wg ON r.wali_kelas_id = wg.id
        WHERE r.status = ?
        ORDER BY k.nama_kelas, u.nama_lengkap
      `;
      const [rows] = await pool.execute(query, [status]);
      return rows;
    } catch (error) {
      console.error('Error in Rapor.getPendingForKepsek:', error);
      throw error;
    }
  }

  // Submit rapor (Diproses)
  static async submit(id, userId) {
    try {
      const query = `
        UPDATE rapors
        SET status = 'Diproses', submitted_at = NOW(), submitted_by = ?
        WHERE id = ?
      `;
      await pool.execute(query, [userId, id]);
      return true;
    } catch (error) {
      console.error('Error in Rapor.submit:', error);
      throw error;
    }
  }

  // Approve rapor (Disetujui)
  static async approve(id, userId) {
    try {
      const query = `
        UPDATE rapors
        SET status = 'Disetujui', approved_at = NOW(), approved_by = ?
        WHERE id = ?
      `;
      await pool.execute(query, [userId, id]);
      return true;
    } catch (error) {
      console.error('Error in Rapor.approve:', error);
      throw error;
    }
  }

  // Publish rapor (generate PDF, set Diterbitkan)
  static async publish(id, pdfPath) {
    try {
      const query = `
        UPDATE rapors
        SET status = 'Diterbitkan', pdf_path = ?, pdf_generated_at = NOW(), published_at = NOW()
        WHERE id = ?
      `;
      await pool.execute(query, [pdfPath, id]);
      return true;
    } catch (error) {
      console.error('Error in Rapor.publish:', error);
      throw error;
    }
  }

  // Reject rapor (back to Draft with notes)
  static async reject(id, notes) {
    try {
      const query = `
        UPDATE rapors
        SET status = 'Draft', catatan_revisi = ?
        WHERE id = ?
      `;
      await pool.execute(query, [notes, id]);
      return true;
    } catch (error) {
      console.error('Error in Rapor.reject:', error);
      throw error;
    }
  }

  // Get rapor completion status for class
  static async getClassCompletionStatus(kelasId, tapelId) {
    try {
      const query = `
        SELECT 
          COUNT(DISTINCT sk.siswa_id) as total_siswa,
          SUM(CASE WHEN r.status IN ('Draft', 'Diproses', 'Menunggu TTD', 'Disetujui', 'Diterbitkan') 
            THEN 1 ELSE 0 END) as rapor_created,
          SUM(CASE WHEN r.status = 'Diterbitkan' THEN 1 ELSE 0 END) as rapor_published
        FROM siswa_kelas sk
        LEFT JOIN rapors r ON sk.siswa_id = r.siswa_id 
          AND sk.kelas_id = r.kelas_id AND r.tapel_id = ?
        WHERE sk.kelas_id = ? AND sk.status = 'Aktif'
      `;
      const [rows] = await pool.execute(query, [tapelId, kelasId]);
      return rows[0] || { total_siswa: 0, rapor_created: 0, rapor_published: 0 };
    } catch (error) {
      console.error('Error in Rapor.getClassCompletionStatus:', error);
      throw error;
    }
  }
}

module.exports = Rapor;
