const pool = require('../config/database');

exports.getDashboard = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    // Get kelas where guru is wali_kelas
    const [kelas] = await connection.query(
      `SELECT k.* FROM kelas k 
       JOIN gurus g ON k.wali_kelas_id = g.id 
       WHERE g.user_id = ?`,
      [req.session.user.id]
    );

    // Get assigned subjects
    const [subjects] = await connection.query(
      `SELECT DISTINCT m.*, k.nama_kelas FROM guru_mapel_kelas gmk
       JOIN mapels m ON gmk.mapel_id = m.id
       JOIN kelas k ON gmk.kelas_id = k.id
       WHERE gmk.guru_id IN (SELECT id FROM gurus WHERE user_id = ?)`,
      [req.session.user.id]
    );

    connection.release();

    res.render('guru/dashboard', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/guru/dashboard',
      pageTitle: 'Guru Dashboard',
      title: 'Dashboard Guru - E-Raport Digital',
      kelas,
      subjects,
      totalClasses: kelas.length,
      totalSubjects: subjects.length
    });
  } catch (error) {
    console.error('[v0] Guru dashboard error:', error);
    res.status(500).render('errors/500', { error });
  }
};
