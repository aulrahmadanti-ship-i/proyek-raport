const pool = require('../config/database');

class User {
  static async findById(id) {
    const connection = await pool.getConnection();
    try {
      const [users] = await connection.query(
        'SELECT u.*, r.slug as role_slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?',
        [id]
      );
      return users.length > 0 ? users[0] : null;
    } finally {
      connection.release();
    }
  }

  static async findByUsername(username) {
    const connection = await pool.getConnection();
    try {
      const [users] = await connection.query(
        'SELECT * FROM users WHERE username = ?',
        [username]
      );
      return users.length > 0 ? users[0] : null;
    } finally {
      connection.release();
    }
  }

  static async findByEmail(email) {
    const connection = await pool.getConnection();
    try {
      const [users] = await connection.query(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );
      return users.length > 0 ? users[0] : null;
    } finally {
      connection.release();
    }
  }

  static async getAll(filters = {}, limit = 10, offset = 0) {
    const connection = await pool.getConnection();
    try {
      let query = 'SELECT u.*, r.nama_role FROM users u JOIN roles r ON u.role_id = r.id WHERE 1=1';
      const params = [];

      if (filters.role_id) {
        query += ' AND u.role_id = ?';
        params.push(filters.role_id);
      }

      if (filters.search) {
        query += ' AND (u.username LIKE ? OR u.nama_lengkap LIKE ? OR u.email LIKE ?)';
        params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
      }

      query += ' ORDER BY u.created_at DESC LIMIT ? OFFSET ?';
      params.push(limit, offset);

      const [users] = await connection.query(query, params);
      
      // Get total count
      let countQuery = 'SELECT COUNT(*) as total FROM users u WHERE 1=1';
      const countParams = [];
      if (filters.role_id) {
        countQuery += ' AND u.role_id = ?';
        countParams.push(filters.role_id);
      }
      if (filters.search) {
        countQuery += ' AND (u.username LIKE ? OR u.nama_lengkap LIKE ? OR u.email LIKE ?)';
        countParams.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
      }

      const [count] = await connection.query(countQuery, countParams);

      return {
        data: users,
        total: count[0].total
      };
    } finally {
      connection.release();
    }
  }

  static async create(userData) {
    const connection = await pool.getConnection();
    try {
      const { username, email, password, nama_lengkap, role_id } = userData;
      
      const [result] = await connection.query(
        'INSERT INTO users (username, email, password, nama_lengkap, role_id) VALUES (?, ?, ?, ?, ?)',
        [username, email, password, nama_lengkap, role_id]
      );

      return result.insertId;
    } finally {
      connection.release();
    }
  }

  static async update(id, userData) {
    const connection = await pool.getConnection();
    try {
      const { nama_lengkap, email, is_active } = userData;
      
      await connection.query(
        'UPDATE users SET nama_lengkap = ?, email = ?, is_active = ? WHERE id = ?',
        [nama_lengkap, email, is_active, id]
      );

      return true;
    } finally {
      connection.release();
    }
  }

  static async delete(id) {
    const connection = await pool.getConnection();
    try {
      await connection.query('DELETE FROM users WHERE id = ?', [id]);
      return true;
    } finally {
      connection.release();
    }
  }
}

module.exports = User;
