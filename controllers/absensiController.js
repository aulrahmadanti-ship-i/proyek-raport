const Absensi = require('../models/Absensi');
const Kelas = require('../models/Kelas');
const pool = require('../config/database');

class AbsensiController {
  // Guru: View attendance input page
  static async getAttendanceInput(req, res) {
    try {
      const guruId = req.session.user.profile_id;
      const today = new Date().toISOString().split('T')[0];

      // Get classes where guru is wali_kelas
      const query = `
        SELECT DISTINCT k.id, k.nama_kelas, t.tahun_ajaran
        FROM kelas k
        JOIN tapels t ON k.tapel_id = t.id
        WHERE k.wali_kelas_id = ? AND t.is_active = 1
        ORDER BY k.nama_kelas ASC
      `;
      const [classes] = await pool.execute(query, [guruId]);

      res.render('guru/absensi/index', {
        title: 'Input Kehadiran',
        classes,
        today,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in AbsensiController.getAttendanceInput:', error);
      res.status(500).render('errors/500');
    }
  }

  // Guru: Get attendance form for class and date
  static async getAttendanceForm(req, res) {
    try {
      const { kelasId } = req.params;
      let { tanggal } = req.query;
      
      if (!tanggal) {
        tanggal = new Date().toISOString().split('T')[0];
      }

      // Get active tapel
      const [tapels] = await pool.execute('SELECT id FROM tapels WHERE is_active = 1 LIMIT 1');
      const tapelId = tapels[0]?.id;

      // Get kelas info
      const kelas = await Kelas.getById(kelasId);

      // Get students in class
      const [students] = await pool.execute(`
        SELECT sk.siswa_id, s.nis, u.nama_lengkap, sk.nomor_absen,
               a.status, a.jam_masuk, a.keterangan
        FROM siswa_kelas sk
        JOIN siswas s ON sk.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        LEFT JOIN absensi a ON sk.siswa_id = a.siswa_id 
          AND sk.kelas_id = a.kelas_id AND a.tanggal = ?
        WHERE sk.kelas_id = ? AND sk.status = 'Aktif'
        ORDER BY sk.nomor_absen ASC, u.nama_lengkap ASC
      `, [tanggal, kelasId]);

      res.render('guru/absensi/input', {
        title: 'Input Kehadiran',
        kelas,
        tanggal,
        students,
        tapelId,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in AbsensiController.getAttendanceForm:', error);
      res.status(500).render('errors/500');
    }
  }

  // Guru: Save attendance data
  static async postSaveAttendance(req, res) {
    try {
      const { kelasId, tanggal, tapelId } = req.body;
      const guruId = req.session.user.id;

      // Get active tapel if not provided
      let actualTapelId = tapelId;
      if (!actualTapelId) {
        const [tapels] = await pool.execute('SELECT id FROM tapels WHERE is_active = 1 LIMIT 1');
        actualTapelId = tapels[0]?.id;
      }

      // Save each student's attendance
      for (const [key, status] of Object.entries(req.body)) {
        if (key.startsWith('status_')) {
          const siswaId = key.replace('status_', '');

          const absensiData = {
            siswa_id: siswaId,
            kelas_id: kelasId,
            tapel_id: actualTapelId,
            tanggal,
            status,
            jam_masuk: req.body[`jam_masuk_${siswaId}`] || null,
            keterangan: req.body[`keterangan_${siswaId}`] || null,
            dicatat_oleh: guruId
          };

          await Absensi.upsert(absensiData);

          // Update rekap absensi
          await Absensi.updateRekap(siswaId, kelasId, actualTapelId);
        }
      }

      req.session.message = { type: 'success', text: 'Kehadiran berhasil disimpan' };
      res.redirect(`/guru/absensi/${kelasId}?tanggal=${tanggal}`);
    } catch (error) {
      console.error('[v0] Error in AbsensiController.postSaveAttendance:', error);
      req.session.message = { type: 'error', text: 'Gagal menyimpan kehadiran' };
      res.redirect('back');
    }
  }

  // Siswa: View own attendance summary
  static async getSiswaAttendance(req, res) {
    try {
      const siswaId = req.session.user.profile_id;

      // Get active tapel
      const [tapels] = await pool.execute('SELECT id FROM tapels WHERE is_active = 1 LIMIT 1');
      const tapelId = tapels[0]?.id;

      // Get enrollment to find kelas_id
      const [enrollment] = await pool.execute(`
        SELECT kelas_id FROM siswa_kelas 
        WHERE siswa_id = ? AND tapel_id = ? AND status = 'Aktif'
      `, [siswaId, tapelId]);

      if (enrollment.length === 0) {
        return res.render('siswa/absensi/index', {
          title: 'Kehadiran Saya',
          attendanceSummary: null,
          message: 'Data kehadiran tidak tersedia',
          user: req.session.user,
          currentPath: req.path
        });
      }

      const kelasId = enrollment[0].kelas_id;

      // Get attendance summary
      const attendanceSummary = await Absensi.getStuAttendanceSummary(siswaId, tapelId);

      res.render('siswa/absensi/index', {
        title: 'Kehadiran Saya',
        attendanceSummary,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in AbsensiController.getSiswaAttendance:', error);
      res.status(500).render('errors/500');
    }
  }

  // Orang Tua: View child's attendance
  static async getOrangtuaAttendance(req, res) {
    try {
      const orangtuaId = req.session.user.profile_id;

      // Get child (siswa)
      const [children] = await pool.execute(`
        SELECT siswa_id FROM orangtuas WHERE id = ?
      `, [orangtuaId]);

      if (children.length === 0) {
        return res.status(404).render('errors/404');
      }

      const siswaId = children[0].siswa_id;

      // Get active tapel
      const [tapels] = await pool.execute('SELECT id FROM tapels WHERE is_active = 1 LIMIT 1');
      const tapelId = tapels[0]?.id;

      // Get attendance summary
      const attendanceSummary = await Absensi.getStuAttendanceSummary(siswaId, tapelId);

      res.render('orangtua/absensi', {
        title: 'Kehadiran Anak',
        attendanceSummary,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in AbsensiController.getOrangtuaAttendance:', error);
      res.status(500).render('errors/500');
    }
  }

  // Admin/Kepsek: View attendance reports
  static async getAttendanceReport(req, res) {
    try {
      const { kelasId, tapelId } = req.query;

      // Get classes for filter
      const [classes] = await pool.execute('SELECT * FROM kelas ORDER BY nama_kelas ASC');

      // Get tapels for filter
      const [tapels] = await pool.execute('SELECT * FROM tapels ORDER BY tahun_ajaran DESC');

      let statistics = null;
      if (kelasId && tapelId) {
        statistics = await Absensi.getClassStatistics(kelasId, tapelId);
      }

      res.render('admin/absensi/report', {
        title: 'Laporan Kehadiran',
        classes,
        tapels,
        selectedKelasId: kelasId,
        selectedTapelId: tapelId,
        statistics,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in AbsensiController.getAttendanceReport:', error);
      res.status(500).render('errors/500');
    }
  }
}

module.exports = AbsensiController;
