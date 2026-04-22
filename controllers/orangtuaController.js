const pool = require('../config/database');

exports.getDashboard = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    // Get orangtua & child info
    const [orangtua] = await connection.query(
      'SELECT * FROM orangtuas WHERE user_id = ?',
      [req.session.user.id]
    );

    if (!orangtua.length) {
      return res.status(404).render('errors/404');
    }

    const orangtuaData = orangtua[0];

    // Get child info
    const [siswa] = await connection.query(
      'SELECT * FROM siswas WHERE id = ?',
      [orangtuaData.siswa_id]
    );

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

    // Get nilai
    const [nilai] = await connection.query(
      `SELECT n.*, m.nama_mapel 
       FROM nilais n
       JOIN mapels m ON n.mapel_id = m.id
       WHERE n.siswa_id = ? AND n.status = 'Approved'
       ORDER BY m.nama_mapel`,
      [siswaData.id]
    );

    connection.release();

    res.render('orangtua/dashboard', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/orangtua/dashboard',
      pageTitle: 'Dashboard Orang Tua',
      title: 'Dashboard Orang Tua - E-Raport Digital',
      orangtuaData,
      siswaData,
      kelas: kelas.length > 0 ? kelas[0] : null,
      nilai
    });
  } catch (error) {
    console.error('[v0] Orangtua dashboard error:', error);
    res.status(500).render('errors/500', { error });
  }
};
