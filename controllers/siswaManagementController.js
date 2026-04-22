const pool = require('../config/database');

// List all students
exports.getList = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';
    const status_filter = req.query.status || '';

    const connection = await pool.getConnection();

    // Get siswas with user info
    let query = `
      SELECT s.*, u.username, u.email, u.nama_lengkap, u.is_active
      FROM siswas s
      JOIN users u ON s.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ` AND (u.nama_lengkap LIKE ? OR u.username LIKE ? OR s.nis LIKE ? OR s.nisn LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (status_filter) {
      query += ` AND s.status_siswa = ?`;
      params.push(status_filter);
    }

    query += ` ORDER BY u.nama_lengkap ASC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const [siswas] = await connection.query(query, params);

    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM siswas s JOIN users u ON s.user_id = u.id WHERE 1=1`;
    const countParams = [];
    if (search) {
      countQuery += ` AND (u.nama_lengkap LIKE ? OR u.username LIKE ? OR s.nis LIKE ? OR s.nisn LIKE ?)`;
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (status_filter) {
      countQuery += ` AND s.status_siswa = ?`;
      countParams.push(status_filter);
    }

    const [countResult] = await connection.query(countQuery, countParams);
    connection.release();

    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    res.render('admin/siswa/index', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/siswa',
      pageTitle: 'Manajemen Siswa',
      title: 'Manajemen Siswa - E-Raport Digital',
      siswas,
      pagination: {
        currentPage: page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      },
      search,
      status_filter
    });
  } catch (error) {
    console.error('[v0] Student list error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Edit siswa form
exports.getEdit = async (req, res) => {
  try {
    const siswaId = req.params.id;
    const connection = await pool.getConnection();

    const [siswa] = await connection.query(
      `SELECT s.*, u.username, u.email, u.nama_lengkap, u.is_active
       FROM siswas s
       JOIN users u ON s.user_id = u.id
       WHERE s.id = ?`,
      [siswaId]
    );

    if (!siswa.length) {
      connection.release();
      return res.status(404).render('errors/404');
    }

    connection.release();

    res.render('admin/siswa/edit', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/siswa/edit',
      pageTitle: 'Edit Data Siswa',
      title: 'Edit Data Siswa - E-Raport Digital',
      siswa: siswa[0],
      errors: null
    });
  } catch (error) {
    console.error('[v0] Siswa edit form error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Update siswa
exports.postEdit = async (req, res) => {
  try {
    const siswaId = req.params.id;
    const { 
      nisn, jenis_kelamin, tanggal_lahir, tempat_lahir, agama, 
      nama_ayah, pekerjaan_ayah, nama_ibu, pekerjaan_ibu, status_siswa 
    } = req.body;

    const connection = await pool.getConnection();

    await connection.query(
      `UPDATE siswas 
       SET nisn = ?, jenis_kelamin = ?, tanggal_lahir = ?, tempat_lahir = ?, agama = ?,
           nama_ayah = ?, pekerjaan_ayah = ?, nama_ibu = ?, pekerjaan_ibu = ?, status_siswa = ?
       WHERE id = ?`,
      [nisn, jenis_kelamin, tanggal_lahir, tempat_lahir, agama,
       nama_ayah, pekerjaan_ayah, nama_ibu, pekerjaan_ibu, status_siswa, siswaId]
    );

    connection.release();

    res.redirect('/admin/siswa?success=Data siswa berhasil diupdate');
  } catch (error) {
    console.error('[v0] Siswa update error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Delete siswa
exports.delete = async (req, res) => {
  try {
    const siswaId = req.params.id;
    const connection = await pool.getConnection();

    // Get siswa info first
    const [siswa] = await connection.query('SELECT user_id FROM siswas WHERE id = ?', [siswaId]);

    if (siswa.length > 0) {
      const userId = siswa[0].user_id;

      // Delete siswa record
      await connection.query('DELETE FROM siswas WHERE id = ?', [siswaId]);

      // Delete user record
      await connection.query('DELETE FROM users WHERE id = ?', [userId]);
    }

    connection.release();
    res.redirect('/admin/siswa?success=Siswa berhasil dihapus');
  } catch (error) {
    console.error('[v0] Siswa delete error:', error);
    res.status(500).render('errors/500', { error });
  }
};
