const pool = require('../config/database');

class Kelas {
  // Get all kelas dengan filter tapel_id
  static async getAll(tapelId = null) {
    try {
      let query = `
        SELECT k.*, g.nama_lengkap as wali_nama
        FROM kelas k
        LEFT JOIN gurus g ON k.wali_kelas_id = g.id
      `;
      const params = [];

      if (tapelId) {
        query += ' WHERE k.tapel_id = ?';
        params.push(tapelId);
      }

      query += ' ORDER BY k.nama_kelas ASC';

      const [rows] = await pool.execute(query, params);
      return rows;
    } catch (error) {
      console.error('Error in Kelas.getAll:', error);
      throw error;
    }
  }

  // Get kelas by ID
  static async getById(id) {
    try {
      const query = `
        SELECT k.*, g.nama_lengkap as wali_nama, t.tahun_ajaran
        FROM kelas k
        LEFT JOIN gurus g ON k.wali_kelas_id = g.id
        LEFT JOIN tapels t ON k.tapel_id = t.id
        WHERE k.id = ?
      `;
      const [rows] = await pool.execute(query, [id]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error in Kelas.getById:', error);
      throw error;
    }
  }

  // Create kelas
  static async create(data) {
    try {
      const query = `
        INSERT INTO kelas (tapel_id, nama_kelas, tingkat, jurusan, wali_kelas_id, kurikulum, kapasitas, ruangan)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const [result] = await pool.execute(query, [
        data.tapel_id,
        data.nama_kelas,
        data.tingkat,
        data.jurusan || null,
        data.wali_kelas_id || null,
        data.kurikulum || '2013',
        data.kapasitas || 36,
        data.ruangan || null
      ]);
      return result.insertId;
    } catch (error) {
      console.error('Error in Kelas.create:', error);
      throw error;
    }
  }

  // Update kelas
  static async update(id, data) {
    try {
      const query = `
        UPDATE kelas
        SET nama_kelas = ?, tingkat = ?, jurusan = ?, wali_kelas_id = ?, 
            kurikulum = ?, kapasitas = ?, ruangan = ?, updated_at = NOW()
        WHERE id = ?
      `;
      const [result] = await pool.execute(query, [
        data.nama_kelas,
        data.tingkat,
        data.jurusan || null,
        data.wali_kelas_id || null,
        data.kurikulum || '2013',
        data.kapasitas || 36,
        data.ruangan || null,
        id
      ]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error in Kelas.update:', error);
      throw error;
    }
  }

  // Delete kelas
  static async delete(id) {
    try {
      const query = 'DELETE FROM kelas WHERE id = ?';
      const [result] = await pool.execute(query, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error in Kelas.delete:', error);
      throw error;
    }
  }

  // Get kelas with student count
  static async getWithStudentCount(tapelId = null) {
    try {
      let query = `
        SELECT k.*, 
               g.nama_lengkap as wali_nama,
               COUNT(sk.id) as jumlah_siswa
        FROM kelas k
        LEFT JOIN gurus g ON k.wali_kelas_id = g.id
        LEFT JOIN siswa_kelas sk ON k.id = sk.kelas_id
      `;
      const params = [];

      if (tapelId) {
        query += ' WHERE k.tapel_id = ?';
        params.push(tapelId);
      }

      query += ' GROUP BY k.id ORDER BY k.nama_kelas ASC';

      const [rows] = await pool.execute(query, params);
      return rows;
    } catch (error) {
      console.error('Error in Kelas.getWithStudentCount:', error);
      throw error;
    }
  }
}

module.exports = Kelas;
