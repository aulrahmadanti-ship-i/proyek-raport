const pool = require('../config/database');

exports.getDashboard = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    // Get statistics
    const [userStats] = await connection.query(
      'SELECT role_id, COUNT(*) as count FROM users GROUP BY role_id'
    );

    const [siswaStats] = await connection.query(
      'SELECT COUNT(*) as total FROM siswas'
    );

    const [guruStats] = await connection.query(
      'SELECT COUNT(*) as total FROM gurus'
    );

    const [kelasStats] = await connection.query(
      'SELECT COUNT(*) as total FROM kelas'
    );

    connection.release();

    res.render('admin/dashboard', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/dashboard',
      pageTitle: 'Admin Dashboard',
      title: 'Admin Dashboard - E-Raport Digital',
      userStats,
      siswaStats: siswaStats[0].total,
      guruStats: guruStats[0].total,
      kelasStats: kelasStats[0].total
    });
  } catch (error) {
    console.error('[v0] Admin dashboard error:', error);
    res.status(500).render('errors/500', { error });
  }
};
