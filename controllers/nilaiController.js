const Nilai = require('../models/Nilai');
const Kelas = require('../models/Kelas');
const User = require('../models/User');
const pool = require('../config/database');

class NilaiController {
  // GET: Pilih kelas & mapel (step 1)
  static async getSelectClass(req, res) {
    try {
      const guruId = req.session.user.profile_id;
      
      // Get assigned classes
      const query = `
        SELECT DISTINCT k.id, k.nama_kelas, t.tahun_ajaran, t.semester
        FROM guru_mapel_kelas gmk
        JOIN kelas k ON gmk.kelas_id = k.id
        JOIN tapels t ON gmk.tapel_id = t.id
        WHERE gmk.guru_id = ? AND t.is_active = 1
        ORDER BY k.nama_kelas ASC
      `;
      const [classes] = await pool.execute(query, [guruId]);

      res.render('guru/nilai/index', {
        title: 'Input Nilai',
        classes,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in NilaiController.getSelectClass:', error);
      res.status(500).render('errors/500');
    }
  }

  // GET: Pilih mapel (step 2)
  static async getSelectSubject(req, res) {
    try {
      const { kelasId } = req.params;
      const guruId = req.session.user.profile_id;

      // Get subjects assigned to this guru for this class
      const query = `
        SELECT m.id, m.nama_mapel, gmk.kkm
        FROM guru_mapel_kelas gmk
        JOIN mapels m ON gmk.mapel_id = m.id
        WHERE gmk.guru_id = ? AND gmk.kelas_id = ?
        ORDER BY m.nama_mapel ASC
      `;
      const [subjects] = await pool.execute(query, [guruId, kelasId]);

      // Get kelas info
      const kelas = await Kelas.getById(kelasId);

      res.render('guru/nilai/subjects', {
        title: 'Pilih Mata Pelajaran',
        kelas,
        subjects,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in NilaiController.getSelectSubject:', error);
      res.status(500).render('errors/500');
    }
  }

  // GET: Input nilai (step 3)
  static async getInputNilai(req, res) {
    try {
      const { kelasId, mapelId } = req.params;
      const guruId = req.session.user.profile_id;

      // Get kelas & mapel info
      const kelas = await Kelas.getById(kelasId);
      
      const mapelQuery = 'SELECT * FROM mapels WHERE id = ?';
      const [[mapel]] = await pool.execute(mapelQuery, [mapelId]);

      // Get students in class with their current grades
      const nilaiQuery = `
        SELECT 
          sk.siswa_id, 
          s.nis, 
          u.nama_lengkap,
          n.id as nilai_id,
          n.nilai_harian_1, n.nilai_harian_2, n.nilai_harian_3, 
          n.nilai_harian_4, n.nilai_harian_5, n.rata_harian,
          n.nilai_uts, n.nilai_uas, n.nilai_pengetahuan,
          n.nilai_praktik, n.nilai_proyek, n.nilai_portofolio,
          n.nilai_keterampilan, n.nilai_akhir, n.predikat,
          n.sikap_spiritual, n.sikap_sosial, n.status
        FROM siswa_kelas sk
        JOIN siswas s ON sk.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        LEFT JOIN nilais n ON sk.siswa_id = n.siswa_id 
          AND n.mapel_id = ? AND n.kelas_id = ? AND n.tapel_id = ?
        WHERE sk.kelas_id = ? AND sk.status = 'Aktif'
        ORDER BY sk.nomor_absen ASC, u.nama_lengkap ASC
      `;

      // Get active tapel
      const [tapels] = await pool.execute('SELECT id, tahun_ajaran FROM tapels WHERE is_active = 1 LIMIT 1');
      const tapelId = tapels[0]?.id;

      const [students] = await pool.execute(nilaiQuery, [mapelId, kelasId, tapelId, kelasId]);

      res.render('guru/nilai/input', {
        title: 'Input Nilai',
        kelas,
        mapel,
        students,
        tapelId,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in NilaiController.getInputNilai:', error);
      res.status(500).render('errors/500');
    }
  }

  // POST: Simpan nilai
  static async postSaveNilai(req, res) {
    try {
      const { kelasId, mapelId, tapelId } = req.params;
      const guruId = req.session.user.profile_id;
      const data = req.body;

      // Get KKM for this mapel/kelas
      const [gmk] = await pool.execute(
        'SELECT kkm FROM guru_mapel_kelas WHERE guru_id = ? AND mapel_id = ? AND kelas_id = ?',
        [guruId, mapelId, kelasId]
      );

      // Save each student's nilai
      for (const [key, value] of Object.entries(data)) {
        if (key.startsWith('siswa_')) {
          const siswaId = key.replace('siswa_', '');

          const nilaiData = {
            siswa_id: siswaId,
            mapel_id: mapelId,
            kelas_id: kelasId,
            tapel_id: tapelId,
            guru_id: guruId,
            nilai_harian_1: data[`harian1_${siswaId}`] || null,
            nilai_harian_2: data[`harian2_${siswaId}`] || null,
            nilai_harian_3: data[`harian3_${siswaId}`] || null,
            nilai_harian_4: data[`harian4_${siswaId}`] || null,
            nilai_harian_5: data[`harian5_${siswaId}`] || null,
            rata_harian: data[`rataHarian_${siswaId}`] || null,
            nilai_uts: data[`uts_${siswaId}`] || null,
            nilai_uas: data[`uas_${siswaId}`] || null,
            nilai_praktik: data[`praktik_${siswaId}`] || null,
            nilai_proyek: data[`proyek_${siswaId}`] || null,
            nilai_portofolio: data[`portofolio_${siswaId}`] || null,
            sikap_spiritual: data[`spiritual_${siswaId}`] || 'B',
            sikap_sosial: data[`sosial_${siswaId}`] || 'B',
            deskripsi_capaian: data[`deskripsi_${siswaId}`] || null,
            kkm: gmk[0]?.kkm || 75
          };

          await Nilai.upsert(nilaiData);
        }
      }

      req.session.message = { type: 'success', text: 'Nilai berhasil disimpan' };
      res.redirect(`/guru/nilai/${kelasId}/${mapelId}`);
    } catch (error) {
      console.error('[v0] Error in NilaiController.postSaveNilai:', error);
      req.session.message = { type: 'error', text: 'Gagal menyimpan nilai' };
      res.redirect('back');
    }
  }

  // POST: Submit nilai
  static async postSubmitNilai(req, res) {
    try {
      const { kelasId, mapelId } = req.params;
      const guruId = req.session.user.profile_id;

      // Get active tapel
      const [tapels] = await pool.execute('SELECT id FROM tapels WHERE is_active = 1 LIMIT 1');
      const tapelId = tapels[0]?.id;

      // Mark all grades as submitted
      const query = `
        UPDATE nilais
        SET status = 'Submitted', submitted_at = NOW(), submitted_by = ?
        WHERE mapel_id = ? AND kelas_id = ? AND tapel_id = ? AND status = 'Draft'
      `;
      await pool.execute(query, [guruId, mapelId, kelasId, tapelId]);

      req.session.message = { type: 'success', text: 'Nilai berhasil disubmit' };
      res.redirect('/guru/dashboard');
    } catch (error) {
      console.error('[v0] Error in NilaiController.postSubmitNilai:', error);
      req.session.message = { type: 'error', text: 'Gagal submit nilai' };
      res.redirect('back');
    }
  }
}

module.exports = NilaiController;
