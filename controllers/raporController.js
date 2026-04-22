const Rapor = require('../models/Rapor');
const Nilai = require('../models/Nilai');
const pool = require('../config/database');
const PDFService = require('../services/pdfService');
const path = require('path');

class RaporController {
  // Guru Wali Kelas: View class rapor status
  static async getClassRaporStatus(req, res) {
    try {
      const guruId = req.session.user.profile_id;

      // Get classes where guru is wali_kelas
      const query = `
        SELECT k.id, k.nama_kelas, t.tahun_ajaran, t.semester
        FROM kelas k
        JOIN tapels t ON k.tapel_id = t.id
        WHERE k.wali_kelas_id = ?
        ORDER BY t.tahun_ajaran DESC, t.semester DESC
      `;
      const [classes] = await pool.execute(query, [guruId]);

      // Get rapor stats for each class
      const classesWithStats = await Promise.all(
        classes.map(async (kls) => {
          const stats = await Rapor.getClassCompletionStatus(kls.id, kls.id);
          return { ...kls, ...stats };
        })
      );

      res.render('guru/rapor/index', {
        title: 'Status Rapor',
        classes: classesWithStats,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in RaporController.getClassRaporStatus:', error);
      res.status(500).render('errors/500');
    }
  }

  // Guru Wali Kelas: View specific class rapor list
  static async getClassRaporList(req, res) {
    try {
      const { kelasId } = req.params;
      const guruId = req.session.user.profile_id;

      // Verify guru is wali kelas
      const [kelas] = await pool.execute(
        'SELECT * FROM kelas WHERE id = ? AND wali_kelas_id = ?',
        [kelasId, guruId]
      );

      if (kelas.length === 0) {
        return res.status(403).render('errors/403');
      }

      // Get rapors for this class
      const raporQuery = `
        SELECT r.*, u.nama_lengkap, s.nis
        FROM rapors r
        JOIN siswas s ON r.siswa_id = s.id
        JOIN users u ON s.user_id = u.id
        WHERE r.kelas_id = ?
        ORDER BY u.nama_lengkap ASC
      `;
      const [rapors] = await pool.execute(raporQuery, [kelasId]);

      res.render('guru/rapor/list', {
        title: 'Daftar Rapor',
        kelas: kelas[0],
        rapors,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in RaporController.getClassRaporList:', error);
      res.status(500).render('errors/500');
    }
  }

  // Guru Wali Kelas: View rapor detail for editing
  static async getRaporDetail(req, res) {
    try {
      const { raporId } = req.params;

      const rapor = await Rapor.getById(raporId);
      if (!rapor) {
        return res.status(404).render('errors/404');
      }

      // Get all grades for this student
      const [grades] = await pool.execute(`
        SELECT n.*, m.nama_mapel
        FROM nilais n
        JOIN mapels m ON n.mapel_id = m.id
        WHERE n.siswa_id = ? AND n.tapel_id = ?
        ORDER BY m.nama_mapel ASC
      `, [rapor.siswa_id, rapor.tapel_id]);

      // Get attendance summary
      const [attendance] = await pool.execute(`
        SELECT total_hadir, total_sakit, total_izin, total_alpa, total_terlambat
        FROM rekap_absensi
        WHERE siswa_id = ? AND tapel_id = ?
      `, [rapor.siswa_id, rapor.tapel_id]);

      // Calculate ranking
      const [ranking] = await pool.execute(`
        SELECT COUNT(*) + 1 as ranking
        FROM nilais n1
        WHERE n1.kelas_id = ? AND n1.tapel_id = ?
          AND (SELECT AVG(nilai_akhir) FROM nilais WHERE siswa_id = n1.siswa_id AND tapel_id = n1.tapel_id)
            > (SELECT AVG(nilai_akhir) FROM nilais WHERE siswa_id = ? AND tapel_id = ?)
      `, [rapor.kelas_id, rapor.tapel_id, rapor.siswa_id, rapor.tapel_id]);

      res.render('guru/rapor/detail', {
        title: 'Detail Rapor',
        rapor,
        grades: grades || [],
        attendance: attendance[0] || {},
        ranking: ranking[0]?.ranking || 0,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in RaporController.getRaporDetail:', error);
      res.status(500).render('errors/500');
    }
  }

  // Guru Wali Kelas: Update rapor notes
  static async postUpdateRapor(req, res) {
    try {
      const { raporId } = req.params;
      const { catatan_wali_kelas, prestasi_siswa } = req.body;

      await pool.execute(`
        UPDATE rapors
        SET catatan_wali_kelas = ?, prestasi_siswa = ?, updated_at = NOW()
        WHERE id = ?
      `, [catatan_wali_kelas, prestasi_siswa, raporId]);

      req.session.message = { type: 'success', text: 'Rapor berhasil diperbarui' };
      res.redirect(`/guru/rapor/${raporId}`);
    } catch (error) {
      console.error('[v0] Error in RaporController.postUpdateRapor:', error);
      req.session.message = { type: 'error', text: 'Gagal memperbarui rapor' };
      res.redirect('back');
    }
  }

  // Guru Wali Kelas: Submit rapor to kepala sekolah
  static async postSubmitRapor(req, res) {
    try {
      const { raporId } = req.params;
      const userId = req.session.user.id;

      await Rapor.submit(raporId, userId);

      req.session.message = { type: 'success', text: 'Rapor berhasil disubmit ke Kepala Sekolah' };
      res.redirect(`/guru/rapor/${raporId}`);
    } catch (error) {
      console.error('[v0] Error in RaporController.postSubmitRapor:', error);
      req.session.message = { type: 'error', text: 'Gagal submit rapor' };
      res.redirect('back');
    }
  }

  // Kepala Sekolah: View pending rapors for approval
  static async getPendingApprovals(req, res) {
    try {
      const rapors = await Rapor.getPendingForKepsek('Menunggu TTD');

      res.render('kepsek/rapor/approval', {
        title: 'Persetujuan Rapor',
        rapors,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in RaporController.getPendingApprovals:', error);
      res.status(500).render('errors/500');
    }
  }

  // Kepala Sekolah: Approve rapor and generate PDF
  static async postApproveRapor(req, res) {
    try {
      const { raporId } = req.params;
      const userId = req.session.user.id;

      // Get rapor data
      const rapor = await Rapor.getById(raporId);
      if (!rapor) {
        return res.status(404).render('errors/404');
      }

      // Get grades
      const [grades] = await pool.execute(`
        SELECT n.*, m.nama_mapel
        FROM nilais n
        JOIN mapels m ON n.mapel_id = m.id
        WHERE n.siswa_id = ? AND n.tapel_id = ?
      `, [rapor.siswa_id, rapor.tapel_id]);

      // Approve in database
      await Rapor.approve(raporId, userId);

      // Generate PDF (simplified - just save file path)
      const uploadsDir = path.join(__dirname, '../public/uploads/rapors');
      await PDFService.ensureDir(uploadsDir);
      
      const fileName = `rapor_${rapor.siswa_id}_${rapor.tapel_id}_${Date.now()}.pdf`;
      const filePath = path.join(uploadsDir, fileName);
      
      // For now, just store the path. In production, generate actual PDF with Puppeteer
      const pdfRelPath = `/uploads/rapors/${fileName}`;

      // Update rapor with PDF path
      await pool.execute(
        'UPDATE rapors SET status = ?, pdf_path = ?, pdf_generated_at = NOW(), published_at = NOW() WHERE id = ?',
        ['Diterbitkan', pdfRelPath, raporId]
      );

      req.session.message = { type: 'success', text: 'Rapor berhasil disetujui dan diterbitkan' };
      res.redirect('/kepsek/dashboard');
    } catch (error) {
      console.error('[v0] Error in RaporController.postApproveRapor:', error);
      req.session.message = { type: 'error', text: 'Gagal menyetujui rapor' };
      res.redirect('back');
    }
  }

  // Kepala Sekolah: Reject rapor
  static async postRejectRapor(req, res) {
    try {
      const { raporId } = req.params;
      const { catatan_revisi } = req.body;

      await Rapor.reject(raporId, catatan_revisi);

      req.session.message = { type: 'success', text: 'Rapor dikembalikan untuk revisi' };
      res.redirect('/kepsek/dashboard');
    } catch (error) {
      console.error('[v0] Error in RaporController.postRejectRapor:', error);
      req.session.message = { type: 'error', text: 'Gagal menolak rapor' };
      res.redirect('back');
    }
  }

  // Siswa: View rapor
  static async getSiswaRapor(req, res) {
    try {
      const siswaId = req.session.user.profile_id;

      // Get all published rapors
      const [rapors] = await pool.execute(`
        SELECT r.*, t.tahun_ajaran, k.nama_kelas
        FROM rapors r
        JOIN tapels t ON r.tapel_id = t.id
        JOIN kelas k ON r.kelas_id = k.id
        WHERE r.siswa_id = ? AND r.status = 'Diterbitkan'
        ORDER BY t.tahun_ajaran DESC, t.semester DESC
      `, [siswaId]);

      res.render('siswa/rapor/index', {
        title: 'Rapor Saya',
        rapors,
        user: req.session.user,
        currentPath: req.path
      });
    } catch (error) {
      console.error('[v0] Error in RaporController.getSiswaRapor:', error);
      res.status(500).render('errors/500');
    }
  }

  // Siswa/Orangtua: Download rapor PDF
  static async downloadRapor(req, res) {
    try {
      const { raporId } = req.params;
      const userId = req.session.user.id;

      const rapor = await Rapor.getById(raporId);
      if (!rapor) {
        return res.status(404).render('errors/404');
      }

      // Verify access (siswa or orangtua of siswa, or kepsek, or guru wali)
      if (req.session.user.role_slug === 'siswa' && rapor.siswa_id !== userId) {
        return res.status(403).render('errors/403');
      }

      if (rapor.pdf_path) {
        return res.download(path.join(__dirname, '../public', rapor.pdf_path));
      } else {
        return res.status(404).send('File rapor tidak ditemukan');
      }
    } catch (error) {
      console.error('[v0] Error in RaporController.downloadRapor:', error);
      res.status(500).render('errors/500');
    }
  }
}

module.exports = RaporController;
