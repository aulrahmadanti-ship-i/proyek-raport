const pool = require('../config/database');

exports.getDashboard = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    // Get statistics
    const [siswaStats] = await connection.query(
      'SELECT COUNT(*) as total FROM siswas WHERE status_siswa = "Aktif"'
    );

    const [guruStats] = await connection.query(
      'SELECT COUNT(*) as total FROM gurus'
    );

    const [rapors] = await connection.query(
      `SELECT status, COUNT(*) as count FROM rapors 
       GROUP BY status`
    );

    const [nilaiStats] = await connection.query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN is_lulus = 1 THEN 1 ELSE 0 END) as passed
       FROM nilais
       WHERE status = 'Approved'`
    );

    // Get pending approvals
    const [pendingRapors] = await connection.query(
      `SELECT r.*, s.user_id, u.nama_lengkap as siswa_nama, k.nama_kelas
       FROM rapors r
       JOIN siswas s ON r.siswa_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN kelas k ON r.kelas_id = k.id
       WHERE r.status = 'Menunggu TTD'
       ORDER BY r.updated_at DESC
       LIMIT 5`
    );

    connection.release();

    res.render('kepsek/dashboard', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/kepsek/dashboard',
      pageTitle: 'Kepala Sekolah Dashboard',
      title: 'Dashboard Kepala Sekolah - E-Raport Digital',
      siswaTotal: siswaStats[0].total,
      guruTotal: guruStats[0].total,
      nilaiStats: nilaiStats[0],
      raporStats: rapors,
      pendingRapors
    });
  } catch (error) {
    console.error('[v0] Kepsek dashboard error:', error);
    res.status(500).render('errors/500', { error });
  }
};
