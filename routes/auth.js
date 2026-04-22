const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');

// Login page
router.get('/login', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.render('auth/login', { title: 'Login - E-Raport' });
});

// Login process
router.post('/login', [
  body('username').trim().isLength({ min: 3 }).withMessage('Username minimal 3 karakter'),
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/login', { 
      title: 'Login - E-Raport',
      errors: errors.array() 
    });
  }

  try {
    const { username, password } = req.body;
    
    const connection = await pool.getConnection();
    const [users] = await connection.query(
      'SELECT u.*, r.slug as role_slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.username = ?',
      [username]
    );
    
    if (users.length === 0) {
      await connection.query(
        'INSERT INTO audit_logs (username, role, action, description, ip_address) VALUES (?, ?, ?, ?, ?)',
        [username, 'unknown', 'LOGIN_FAILED', 'User not found', req.ip]
      );
      connection.release();
      
      return res.render('auth/login', { 
        title: 'Login - E-Raport',
        error: 'Username atau password salah' 
      });
    }

    const user = users[0];

    // Check if account is locked
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      connection.release();
      return res.render('auth/login', { 
        title: 'Login - E-Raport',
        error: 'Akun Anda terkunci. Coba lagi dalam beberapa menit.' 
      });
    }

    // Check password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      // Increment login attempts
      const newAttempts = user.login_attempts + 1;
      let lockedUntil = null;
      
      if (newAttempts >= 5) {
        lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
      }

      await connection.query(
        'UPDATE users SET login_attempts = ?, locked_until = ? WHERE id = ?',
        [newAttempts, lockedUntil, user.id]
      );

      await connection.query(
        'INSERT INTO audit_logs (user_id, username, role, action, description, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
        [user.id, username, user.role_slug, 'LOGIN_FAILED', `Login attempt ${newAttempts}`, req.ip]
      );

      connection.release();
      
      return res.render('auth/login', { 
        title: 'Login - E-Raport',
        error: 'Username atau password salah' 
      });
    }

    // Check if active
    if (!user.is_active) {
      connection.release();
      return res.render('auth/login', { 
        title: 'Login - E-Raport',
        error: 'Akun Anda tidak aktif. Hubungi administrator.' 
      });
    }

    // Login successful
    const now = new Date();
    await connection.query(
      'UPDATE users SET login_attempts = 0, locked_until = NULL, last_login = ?, last_ip = ? WHERE id = ?',
      [now, req.ip, user.id]
    );

    await connection.query(
      'INSERT INTO audit_logs (user_id, username, role, action, description, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [user.id, username, user.role_slug, 'LOGIN', 'Login berhasil', req.ip, req.get('user-agent')]
    );

    connection.release();

    // Create session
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

    const redirectUrl = redirects[user.role_slug] || '/dashboard';
    res.redirect(redirectUrl);

  } catch (error) {
    console.error('Login error:', error);
    res.render('auth/login', { 
      title: 'Login - E-Raport',
      error: 'Terjadi kesalahan. Coba lagi nanti.' 
    });
  }
});

// Logout
router.get('/logout', (req, res) => {
  const username = req.session.user?.username;
  const userId = req.session.user?.id;
  const role = req.session.user?.role_slug;

  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
  });

  // Log logout action
  if (userId) {
    pool.getConnection().then(conn => {
      conn.query(
        'INSERT INTO audit_logs (user_id, username, role, action, description, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, username, role, 'LOGOUT', 'User logged out', req.ip]
      ).then(() => conn.release()).catch(err => {
        conn.release();
        console.error('Audit log error:', err);
      });
    });
  }

  res.redirect('/');
});

module.exports = router;
