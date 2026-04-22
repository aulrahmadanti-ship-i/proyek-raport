const pool = require('../config/database');

exports.getDashboard = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    // Get siswa info
    const [siswa] = await connection.query(
      'SELECT * FROM siswas WHERE user_id = ?',
      [req.session.user.id]
    );

    if (!siswa.length) {
      return res.status(404).render('errors/404');
    }

    const siswaData = siswa[0];

    // Get current kelas
    const [kelas] = await connection.query(
      `SELECT k.*, t.tahun_ajaran FROM siswa_kelas sk
       JOIN kelas k ON sk.kelas_id = k.id
       JOIN tapels t ON sk.tapel_id = t.id
       WHERE sk.siswa_id = ? AND sk.status = 'Aktif'
       LIMIT 1`,
      [siswaData.id]
    );

    // Get nilai summary
    const [nilai] = await connection.query(
      `SELECT COUNT(*) as total, 
              SUM(CASE WHEN is_lulus = 1 THEN 1 ELSE 0 END) as passed
       FROM nilais 
       WHERE siswa_id = ? AND status = 'Approved'`,
      [siswaData.id]
    );

    // Get recent grades
    const [recentNilai] = await connection.query(
      `SELECT n.*, m.nama_mapel, n.predikat 
       FROM nilais n
       JOIN mapels m ON n.mapel_id = m.id
       WHERE n.siswa_id = ? AND n.status = 'Approved'
       ORDER BY n.updated_at DESC LIMIT 5`,
      [siswaData.id]
    );

    connection.release();

    res.render('siswa/dashboard', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/siswa/dashboard',
      pageTitle: 'Siswa Dashboard',
      title: 'Dashboard Siswa - E-Raport Digital',
      siswaData,
      kelas: kelas.length > 0 ? kelas[0] : null,
      nilaiSummary: nilai[0],
      recentNilai
    });
  } catch (error) {
    console.error('[v0] Siswa dashboard error:', error);
    res.status(500).render('errors/500', { error });
  }
};
