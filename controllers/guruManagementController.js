const pool = require('../config/database');

// List all gurus
exports.getList = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';

    const connection = await pool.getConnection();

    // Get gurus with user info
    let query = `
      SELECT g.*, u.username, u.email, u.nama_lengkap, u.is_active
      FROM gurus g
      JOIN users u ON g.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ` AND (u.nama_lengkap LIKE ? OR u.username LIKE ? OR g.nip LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY u.nama_lengkap ASC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const [gurus] = await connection.query(query, params);

    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM gurus g JOIN users u ON g.user_id = u.id WHERE 1=1`;
    if (search) {
      countQuery += ` AND (u.nama_lengkap LIKE ? OR u.username LIKE ? OR g.nip LIKE ?)`;
    }

    const countParams = search ? [`%${search}%`, `%${search}%`, `%${search}%`] : [];
    const [countResult] = await connection.query(countQuery, countParams);

    connection.release();

    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    res.render('admin/guru/index', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/guru',
      pageTitle: 'Manajemen Guru',
      title: 'Manajemen Guru - E-Raport Digital',
      gurus,
      pagination: {
        currentPage: page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      },
      search
    });
  } catch (error) {
    console.error('[v0] Guru list error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Edit guru form
exports.getEdit = async (req, res) => {
  try {
    const guruId = req.params.id;
    const connection = await pool.getConnection();

    const [guru] = await connection.query(
      `SELECT g.*, u.username, u.email, u.nama_lengkap, u.is_active
       FROM gurus g
       JOIN users u ON g.user_id = u.id
       WHERE g.id = ?`,
      [guruId]
    );

    if (!guru.length) {
      connection.release();
      return res.status(404).render('errors/404');
    }

    connection.release();

    res.render('admin/guru/edit', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/guru/edit',
      pageTitle: 'Edit Data Guru',
      title: 'Edit Data Guru - E-Raport Digital',
      guru: guru[0],
      errors: null
    });
  } catch (error) {
    console.error('[v0] Guru edit form error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Update guru
exports.postEdit = async (req, res) => {
  try {
    const guruId = req.params.id;
    const { nip, jenis_kelamin, tanggal_lahir, tempat_lahir, agama, pendidikan_terakhir } = req.body;

    const connection = await pool.getConnection();

    await connection.query(
      `UPDATE gurus 
       SET nip = ?, jenis_kelamin = ?, tanggal_lahir = ?, tempat_lahir = ?, agama = ?, pendidikan_terakhir = ?
       WHERE id = ?`,
      [nip, jenis_kelamin, tanggal_lahir, tempat_lahir, agama, pendidikan_terakhir, guruId]
    );

    connection.release();

    res.redirect('/admin/guru?success=Data guru berhasil diupdate');
  } catch (error) {
    console.error('[v0] Guru update error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Delete guru (with confirmation)
exports.delete = async (req, res) => {
  try {
    const guruId = req.params.id;
    const connection = await pool.getConnection();

    // Get guru info first
    const [guru] = await connection.query('SELECT user_id FROM gurus WHERE id = ?', [guruId]);

    if (guru.length > 0) {
      const userId = guru[0].user_id;

      // Delete guru record
      await connection.query('DELETE FROM gurus WHERE id = ?', [guruId]);

      // Delete user record
      await connection.query('DELETE FROM users WHERE id = ?', [userId]);
    }

    connection.release();
    res.redirect('/admin/guru?success=Guru berhasil dihapus');
  } catch (error) {
    console.error('[v0] Guru delete error:', error);
    res.status(500).render('errors/500', { error });
  }
};
