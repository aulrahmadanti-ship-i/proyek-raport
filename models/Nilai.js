const pool = require('../config/database');
const { hitungNilaiPengetahuan, hitungNilaiKeterampilan, hitungNilaiAkhir, getPredikat } = require('../helpers/nilaiHelper');

class Nilai {
  // Get all nilai for a mapel/kelas
  static async getByMapelKelas(mapelId, kelasId, tapelId) {
    try {
      const query = `
        SELECT n.*, s.nis, s.user_id, u.nama_lengkap
        FROM nilais n
        JOIN siswas s ON n.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        WHERE n.mapel_id = ? AND n.kelas_id = ? AND n.tapel_id = ?
        ORDER BY u.nama_lengkap ASC
      `;
      const [rows] = await pool.execute(query, [mapelId, kelasId, tapelId]);
      return rows;
    } catch (error) {
      console.error('Error in Nilai.getByMapelKelas:', error);
      throw error;
    }
  }

  // Get nilai by ID
  static async getById(id) {
    try {
      const query = `
        SELECT n.*, s.nis, u.nama_lengkap, m.nama_mapel, k.nama_kelas, t.tahun_ajaran
        FROM nilais n
        JOIN siswas s ON n.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        JOIN mapels m ON n.mapel_id = m.id
        JOIN kelas k ON n.kelas_id = k.id
        JOIN tapels t ON n.tapel_id = t.id
        WHERE n.id = ?
      `;
      const [rows] = await pool.execute(query, [id]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error in Nilai.getById:', error);
      throw error;
    }
  }

  // Create or update nilai
  static async upsert(data) {
    try {
      // Calculate nilai_pengetahuan
      const nilaiPengetahuan = hitungNilaiPengetahuan(
        data.rata_harian,
        data.nilai_uts,
        data.nilai_uas
      );

      // Calculate nilai_keterampilan
      const nilaiKeterampilan = hitungNilaiKeterampilan(
        data.nilai_praktik,
        data.nilai_proyek,
        data.nilai_portofolio
      );

      // Calculate nilai_akhir
      const nilaiAkhir = hitungNilaiAkhir(nilaiPengetahuan, nilaiKeterampilan);

      // Get predikat
      const predikat = nilaiAkhir ? getPredikat(nilaiAkhir, data.kkm || 75) : null;

      // Check if nilai already exists
      const [existing] = await pool.execute(
        'SELECT id FROM nilais WHERE siswa_id = ? AND mapel_id = ? AND kelas_id = ? AND tapel_id = ?',
        [data.siswa_id, data.mapel_id, data.kelas_id, data.tapel_id]
      );

      if (existing.length > 0) {
        // Update existing
        const query = `
          UPDATE nilais
          SET nilai_harian_1 = ?, nilai_harian_2 = ?, nilai_harian_3 = ?, 
              nilai_harian_4 = ?, nilai_harian_5 = ?, rata_harian = ?,
              nilai_uts = ?, nilai_uas = ?, nilai_pengetahuan = ?,
              nilai_praktik = ?, nilai_proyek = ?, nilai_portofolio = ?,
              nilai_keterampilan = ?, nilai_akhir = ?, predikat = ?,
              sikap_spiritual = ?, sikap_sosial = ?, deskripsi_capaian = ?,
              deskripsi_sikap = ?, updated_at = NOW()
          WHERE id = ?
        `;
        const [result] = await pool.execute(query, [
          data.nilai_harian_1 || null,
          data.nilai_harian_2 || null,
          data.nilai_harian_3 || null,
          data.nilai_harian_4 || null,
          data.nilai_harian_5 || null,
          data.rata_harian || null,
          data.nilai_uts || null,
          data.nilai_uas || null,
          nilaiPengetahuan || null,
          data.nilai_praktik || null,
          data.nilai_proyek || null,
          data.nilai_portofolio || null,
          nilaiKeterampilan || null,
          nilaiAkhir || null,
          predikat || null,
          data.sikap_spiritual || 'B',
          data.sikap_sosial || 'B',
          data.deskripsi_capaian || null,
          data.deskripsi_sikap || null,
          existing[0].id
        ]);
        return existing[0].id;
      } else {
        // Insert new
        const query = `
          INSERT INTO nilais 
          (siswa_id, mapel_id, kelas_id, tapel_id, guru_id,
           nilai_harian_1, nilai_harian_2, nilai_harian_3, nilai_harian_4, nilai_harian_5,
           rata_harian, nilai_uts, nilai_uas, nilai_pengetahuan,
           nilai_praktik, nilai_proyek, nilai_portofolio, nilai_keterampilan,
           nilai_akhir, predikat, sikap_spiritual, sikap_sosial,
           deskripsi_capaian, deskripsi_sikap, kkm, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await pool.execute(query, [
          data.siswa_id,
          data.mapel_id,
          data.kelas_id,
          data.tapel_id,
          data.guru_id,
          data.nilai_harian_1 || null,
          data.nilai_harian_2 || null,
          data.nilai_harian_3 || null,
          data.nilai_harian_4 || null,
          data.nilai_harian_5 || null,
          data.rata_harian || null,
          data.nilai_uts || null,
          data.nilai_uas || null,
          nilaiPengetahuan || null,
          data.nilai_praktik || null,
          data.nilai_proyek || null,
          data.nilai_portofolio || null,
          nilaiKeterampilan || null,
          nilaiAkhir || null,
          predikat || null,
          data.sikap_spiritual || 'B',
          data.sikap_sosial || 'B',
          data.deskripsi_capaian || null,
          data.deskripsi_sikap || null,
          data.kkm || 75,
          'Draft'
        ]);
        return result.insertId;
      }
    } catch (error) {
      console.error('Error in Nilai.upsert:', error);
      throw error;
    }
  }

  // Get nilai for student dashboard
  static async getBySiswa(siswaId, tapelId) {
    try {
      const query = `
        SELECT n.*, m.nama_mapel
        FROM nilais n
        JOIN mapels m ON n.mapel_id = m.id
        WHERE n.siswa_id = ? AND n.tapel_id = ?
        ORDER BY m.nama_mapel ASC
      `;
      const [rows] = await pool.execute(query, [siswaId, tapelId]);
      return rows;
    } catch (error) {
      console.error('Error in Nilai.getBySiswa:', error);
      throw error;
    }
  }

  // Submit nilai (change status from Draft to Submitted)
  static async submit(id, guruId) {
    try {
      const query = `
        UPDATE nilais
        SET status = 'Submitted', submitted_at = NOW(), submitted_by = ?
        WHERE id = ?
      `;
      const [result] = await pool.execute(query, [guruId, id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error in Nilai.submit:', error);
      throw error;
    }
  }

  // Approve nilai
  static async approve(id, approverUserId) {
    try {
      const query = `
        UPDATE nilais
        SET status = 'Approved', approved_at = NOW(), approved_by = ?
        WHERE id = ?
      `;
      const [result] = await pool.execute(query, [approverUserId, id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error in Nilai.approve:', error);
      throw error;
    }
  }

  // Get class grade summary (untuk wali kelas)
  static async getClassSummary(kelasId, tapelId) {
    try {
      const query = `
        SELECT 
          m.id, m.nama_mapel,
          COUNT(n.id) as total_submitted,
          SUM(CASE WHEN n.status = 'Submitted' THEN 1 ELSE 0 END) as submitted_count,
          SUM(CASE WHEN n.status = 'Approved' THEN 1 ELSE 0 END) as approved_count,
          AVG(n.nilai_akhir) as rata_rata
        FROM mapels m
        LEFT JOIN nilais n ON m.id = n.mapel_id AND n.kelas_id = ? AND n.tapel_id = ?
        GROUP BY m.id, m.nama_mapel
        ORDER BY m.nama_mapel ASC
      `;
      const [rows] = await pool.execute(query, [kelasId, tapelId]);
      return rows;
    } catch (error) {
      console.error('Error in Nilai.getClassSummary:', error);
      throw error;
    }
  }
}

module.exports = Nilai;
