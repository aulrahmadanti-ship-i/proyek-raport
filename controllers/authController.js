const bcrypt = require('bcryptjs');
const pool = require('../config/database');

exports.getLogin = (req, res) => {
  res.render('auth/login', {
    title: 'Login - E-Raport Digital',
    error: null
  });
};

exports.postLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.render('auth/login', {
        title: 'Login - E-Raport Digital',
        error: 'Username dan password harus diisi'
      });
    }

    const connection = await pool.getConnection();
    const [users] = await connection.query(
      'SELECT u.*, r.slug as role_slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.username = ?',
      [username]
    );
    connection.release();

    if (users.length === 0) {
      return res.render('auth/login', {
        title: 'Login - E-Raport Digital',
        error: 'Username atau password salah'
      });
    }

    const user = users[0];

    // Check account lock
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return res.render('auth/login', {
        title: 'Login - E-Raport Digital',
        error: 'Akun terkunci. Coba lagi dalam beberapa menit.'
      });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      const conn = await pool.getConnection();
      await conn.query(
        'UPDATE users SET login_attempts = login_attempts + 1 WHERE id = ?',
        [user.id]
      );

      if (user.login_attempts >= 4) {
        const lockTime = new Date(Date.now() + 15 * 60 * 1000);
        await conn.query(
          'UPDATE users SET locked_until = ? WHERE id = ?',
          [lockTime, user.id]
        );
      }
      conn.release();

      return res.render('auth/login', {
        title: 'Login - E-Raport Digital',
        error: 'Username atau password salah'
      });
    }

    // Login successful
    const conn = await pool.getConnection();
    await conn.query(
      'UPDATE users SET login_attempts = 0, last_login = NOW(), last_ip = ? WHERE id = ?',
      [req.ip, user.id]
    );
    conn.release();

    // Set session
    req.session.user = {
      id: user.id,
      username: user.username,
      nama_lengkap: user.nama_lengkap,
      email: user.email,
      role_id: user.role_id,
      role_slug: user.role_slug
    };

    // Redirect based on role
    const redirects = {
      'admin': '/admin/dashboard',
      'guru': '/guru/dashboard',
      'siswa': '/siswa/dashboard',
      'orangtua': '/orangtua/dashboard',
      'kepsek': '/kepsek/dashboard'
    };

    res.redirect(redirects[user.role_slug] || '/');
  } catch (error) {
    console.error('[v0] Login error:', error);
    res.render('auth/login', {
      title: 'Login - E-Raport Digital',
      error: 'Terjadi kesalahan. Silahkan coba lagi.'
    });
  }
};

exports.getLogout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error('[v0] Session destroy error:', err);
    res.redirect('/');
  });
};
