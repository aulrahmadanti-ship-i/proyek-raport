const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const User = require('../models/User');

// List all users
exports.getList = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';
    const role_filter = req.query.role || '';

    const filters = {};
    if (role_filter) filters.role_id = parseInt(role_filter);
    if (search) filters.search = search;

    const result = await User.getAll(filters, limit, offset);
    const totalPages = Math.ceil(result.total / limit);

    res.render('admin/users/index', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/users',
      pageTitle: 'Manajemen User',
      title: 'Manajemen User - E-Raport Digital',
      users: result.data,
      pagination: {
        currentPage: page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      },
      search,
      role_filter
    });
  } catch (error) {
    console.error('[v0] User list error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Create user form
exports.getCreate = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [roles] = await connection.query('SELECT * FROM roles WHERE id != 1');
    connection.release();

    res.render('admin/users/create', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/users/create',
      pageTitle: 'Buat User Baru',
      title: 'Buat User Baru - E-Raport Digital',
      roles,
      errors: null
    });
  } catch (error) {
    console.error('[v0] Create user form error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Store new user
exports.postCreate = async (req, res) => {
  try {
    const { username, email, password, nama_lengkap, role_id } = req.body;
    const errors = [];

    // Validation
    if (!username || username.length < 3) {
      errors.push('Username minimal 3 karakter');
    }
    if (!email || !email.includes('@')) {
      errors.push('Email tidak valid');
    }
    if (!password || password.length < 8) {
      errors.push('Password minimal 8 karakter');
    }
    if (!nama_lengkap) {
      errors.push('Nama lengkap harus diisi');
    }

    // Check if username/email exists
    const existingUser = await User.findByUsername(username);
    if (existingUser) {
      errors.push('Username sudah terdaftar');
    }

    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      errors.push('Email sudah terdaftar');
    }

    if (errors.length > 0) {
      const connection = await pool.getConnection();
      const [roles] = await connection.query('SELECT * FROM roles WHERE id != 1');
      connection.release();

      return res.render('admin/users/create', {
        layout: 'layouts/main',
        user: req.session.user,
        currentPath: '/admin/users/create',
        pageTitle: 'Buat User Baru',
        title: 'Buat User Baru - E-Raport Digital',
        roles,
        errors,
        formData: req.body
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const userId = await User.create({
      username,
      email,
      password: hashedPassword,
      nama_lengkap,
      role_id: parseInt(role_id)
    });

    // Create profile based on role
    const connection = await pool.getConnection();
    if (role_id == 2) { // Guru
      await connection.query(
        'INSERT INTO gurus (user_id, jenis_kelamin, status_guru) VALUES (?, ?, ?)',
        [userId, 'L', 'Honorer']
      );
    } else if (role_id == 3) { // Siswa
      const nis = `2024${String(userId).padStart(3, '0')}`;
      await connection.query(
        'INSERT INTO siswas (user_id, nis, jenis_kelamin, tahun_masuk, status_siswa) VALUES (?, ?, ?, ?, ?)',
        [userId, nis, 'L', new Date().getFullYear(), 'Aktif']
      );
    } else if (role_id == 4) { // Orang Tua
      // Orang tua will be linked to siswa separately
    }
    connection.release();

    res.redirect('/admin/users?success=User berhasil dibuat');
  } catch (error) {
    console.error('[v0] Create user error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Edit user form
exports.getEdit = async (req, res) => {
  try {
    const userId = req.params.id;
    const userToEdit = await User.findById(userId);

    if (!userToEdit) {
      return res.status(404).render('errors/404');
    }

    const connection = await pool.getConnection();
    const [roles] = await connection.query('SELECT * FROM roles WHERE id != 1');
    connection.release();

    res.render('admin/users/edit', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/users/edit',
      pageTitle: 'Edit User',
      title: 'Edit User - E-Raport Digital',
      userToEdit,
      roles,
      errors: null
    });
  } catch (error) {
    console.error('[v0] Edit user form error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Update user
exports.postEdit = async (req, res) => {
  try {
    const userId = req.params.id;
    const { nama_lengkap, email, is_active } = req.body;
    const errors = [];

    // Validation
    if (!nama_lengkap) {
      errors.push('Nama lengkap harus diisi');
    }
    if (!email || !email.includes('@')) {
      errors.push('Email tidak valid');
    }

    if (errors.length > 0) {
      const userToEdit = await User.findById(userId);
      const connection = await pool.getConnection();
      const [roles] = await connection.query('SELECT * FROM roles WHERE id != 1');
      connection.release();

      return res.render('admin/users/edit', {
        layout: 'layouts/main',
        user: req.session.user,
        currentPath: '/admin/users/edit',
        pageTitle: 'Edit User',
        title: 'Edit User - E-Raport Digital',
        userToEdit,
        roles,
        errors,
        formData: req.body
      });
    }

    await User.update(userId, {
      nama_lengkap,
      email,
      is_active: is_active ? 1 : 0
    });

    res.redirect('/admin/users?success=User berhasil diupdate');
  } catch (error) {
    console.error('[v0] Update user error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// Delete user
exports.delete = async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent deleting self
    if (userId == req.session.user.id) {
      return res.status(400).json({ error: 'Tidak bisa menghapus user yang sedang login' });
    }

    await User.delete(userId);
    res.redirect('/admin/users?success=User berhasil dihapus');
  } catch (error) {
    console.error('[v0] Delete user error:', error);
    res.status(500).render('errors/500', { error });
  }
};
