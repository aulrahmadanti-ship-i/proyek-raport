const pool = require('../config/database');

// ============= TAPEL (Tahun Ajaran) =============

exports.getTapelList = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [tapels] = await connection.query(
      'SELECT * FROM tapels ORDER BY tahun_ajaran DESC, semester DESC'
    );
    connection.release();

    res.render('admin/academic/tapel/index', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/tapel',
      pageTitle: 'Tahun Ajaran',
      title: 'Manajemen Tahun Ajaran - E-Raport Digital',
      tapels
    });
  } catch (error) {
    console.error('[v0] Tapel list error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.getTapelCreate = async (req, res) => {
  res.render('admin/academic/tapel/create', {
    layout: 'layouts/main',
    user: req.session.user,
    currentPath: '/admin/tapel/create',
    pageTitle: 'Buat Tahun Ajaran',
    title: 'Buat Tahun Ajaran - E-Raport Digital',
    errors: null
  });
};

exports.postTapelCreate = async (req, res) => {
  try {
    const { tahun_ajaran, semester, tanggal_mulai, tanggal_selesai, kkm_default } = req.body;
    const errors = [];

    if (!tahun_ajaran) errors.push('Tahun ajaran harus diisi');
    if (!semester || !['1', '2'].includes(semester)) errors.push('Semester harus 1 atau 2');
    if (!tanggal_mulai) errors.push('Tanggal mulai harus diisi');
    if (!tanggal_selesai) errors.push('Tanggal selesai harus diisi');

    if (errors.length > 0) {
      return res.render('admin/academic/tapel/create', {
        layout: 'layouts/main',
        user: req.session.user,
        currentPath: '/admin/tapel/create',
        pageTitle: 'Buat Tahun Ajaran',
        title: 'Buat Tahun Ajaran - E-Raport Digital',
        errors,
        formData: req.body
      });
    }

    const connection = await pool.getConnection();
    
    // Deactivate other tapels if this one is active
    if (req.body.is_active) {
      await connection.query('UPDATE tapels SET is_active = 0');
    }

    await connection.query(
      'INSERT INTO tapels (tahun_ajaran, semester, tanggal_mulai, tanggal_selesai, is_active, kkm_default) VALUES (?, ?, ?, ?, ?, ?)',
      [tahun_ajaran, semester, tanggal_mulai, tanggal_selesai, req.body.is_active ? 1 : 0, kkm_default || 75]
    );
    
    connection.release();
    res.redirect('/admin/tapel?success=Tahun ajaran berhasil dibuat');
  } catch (error) {
    console.error('[v0] Tapel create error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.getTapelEdit = async (req, res) => {
  try {
    const tapelId = req.params.id;
    const connection = await pool.getConnection();
    const [tapels] = await connection.query('SELECT * FROM tapels WHERE id = ?', [tapelId]);
    connection.release();

    if (tapels.length === 0) return res.status(404).render('errors/404');

    res.render('admin/academic/tapel/edit', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/tapel/edit',
      pageTitle: 'Edit Tahun Ajaran',
      title: 'Edit Tahun Ajaran - E-Raport Digital',
      tapel: tapels[0],
      errors: null
    });
  } catch (error) {
    console.error('[v0] Tapel edit error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.postTapelEdit = async (req, res) => {
  try {
    const tapelId = req.params.id;
    const { tanggal_mulai, tanggal_selesai, kkm_default } = req.body;

    const connection = await pool.getConnection();
    
    if (req.body.is_active) {
      await connection.query('UPDATE tapels SET is_active = 0');
    }

    await connection.query(
      'UPDATE tapels SET tanggal_mulai = ?, tanggal_selesai = ?, is_active = ?, kkm_default = ? WHERE id = ?',
      [tanggal_mulai, tanggal_selesai, req.body.is_active ? 1 : 0, kkm_default || 75, tapelId]
    );
    
    connection.release();
    res.redirect('/admin/tapel?success=Tahun ajaran berhasil diupdate');
  } catch (error) {
    console.error('[v0] Tapel edit error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.deleteTapel = async (req, res) => {
  try {
    const tapelId = req.params.id;
    const connection = await pool.getConnection();
    await connection.query('DELETE FROM tapels WHERE id = ?', [tapelId]);
    connection.release();

    res.redirect('/admin/tapel?success=Tahun ajaran berhasil dihapus');
  } catch (error) {
    console.error('[v0] Tapel delete error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// ============= MAPEL (Mata Pelajaran) =============

exports.getMapelList = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [mapels] = await connection.query(
      'SELECT * FROM mapels ORDER BY nama_mapel ASC'
    );
    connection.release();

    res.render('admin/academic/mapel/index', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/mapel',
      pageTitle: 'Mata Pelajaran',
      title: 'Manajemen Mata Pelajaran - E-Raport Digital',
      mapels
    });
  } catch (error) {
    console.error('[v0] Mapel list error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.getMapelCreate = (req, res) => {
  res.render('admin/academic/mapel/create', {
    layout: 'layouts/main',
    user: req.session.user,
    currentPath: '/admin/mapel/create',
    pageTitle: 'Buat Mata Pelajaran',
    title: 'Buat Mata Pelajaran - E-Raport Digital',
    errors: null
  });
};

exports.postMapelCreate = async (req, res) => {
  try {
    const { nama_mapel, kode_mapel, kelompok } = req.body;
    const errors = [];

    if (!nama_mapel) errors.push('Nama mapel harus diisi');
    if (!kode_mapel) errors.push('Kode mapel harus diisi');
    if (!kelompok || !['A', 'B', 'C'].includes(kelompok)) errors.push('Kelompok harus A, B, atau C');

    if (errors.length > 0) {
      return res.render('admin/academic/mapel/create', {
        layout: 'layouts/main',
        user: req.session.user,
        currentPath: '/admin/mapel/create',
        pageTitle: 'Buat Mata Pelajaran',
        title: 'Buat Mata Pelajaran - E-Raport Digital',
        errors,
        formData: req.body
      });
    }

    const connection = await pool.getConnection();
    await connection.query(
      'INSERT INTO mapels (nama_mapel, kode_mapel, kelompok, is_active) VALUES (?, ?, ?, 1)',
      [nama_mapel, kode_mapel, kelompok]
    );
    connection.release();

    res.redirect('/admin/mapel?success=Mata pelajaran berhasil dibuat');
  } catch (error) {
    console.error('[v0] Mapel create error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.getMapelEdit = async (req, res) => {
  try {
    const mapelId = req.params.id;
    const connection = await pool.getConnection();
    const [mapels] = await connection.query('SELECT * FROM mapels WHERE id = ?', [mapelId]);
    connection.release();

    if (mapels.length === 0) return res.status(404).render('errors/404');

    res.render('admin/academic/mapel/edit', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/mapel/edit',
      pageTitle: 'Edit Mata Pelajaran',
      title: 'Edit Mata Pelajaran - E-Raport Digital',
      mapel: mapels[0],
      errors: null
    });
  } catch (error) {
    console.error('[v0] Mapel edit error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.postMapelEdit = async (req, res) => {
  try {
    const mapelId = req.params.id;
    const { nama_mapel, kode_mapel, kelompok } = req.body;

    const connection = await pool.getConnection();
    await connection.query(
      'UPDATE mapels SET nama_mapel = ?, kode_mapel = ?, kelompok = ?, is_active = ? WHERE id = ?',
      [nama_mapel, kode_mapel, kelompok, req.body.is_active ? 1 : 0, mapelId]
    );
    connection.release();

    res.redirect('/admin/mapel?success=Mata pelajaran berhasil diupdate');
  } catch (error) {
    console.error('[v0] Mapel edit error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.deleteMapel = async (req, res) => {
  try {
    const mapelId = req.params.id;
    const connection = await pool.getConnection();
    await connection.query('DELETE FROM mapels WHERE id = ?', [mapelId]);
    connection.release();

    res.redirect('/admin/mapel?success=Mata pelajaran berhasil dihapus');
  } catch (error) {
    console.error('[v0] Mapel delete error:', error);
    res.status(500).render('errors/500', { error });
  }
};

// ============= KELAS =============

exports.getKelasList = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [kelas] = await connection.query(
      `SELECT k.*, t.tahun_ajaran, g.nama_lengkap as wali_kelas_nama 
       FROM kelas k
       JOIN tapels t ON k.tapel_id = t.id
       LEFT JOIN gurus g ON k.wali_kelas_id = g.id
       ORDER BY t.tahun_ajaran DESC, k.tingkat DESC, k.nama_kelas ASC`
    );
    connection.release();

    res.render('admin/academic/kelas/index', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/kelas',
      pageTitle: 'Kelas',
      title: 'Manajemen Kelas - E-Raport Digital',
      kelas
    });
  } catch (error) {
    console.error('[v0] Kelas list error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.getKelasCreate = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [tapels] = await connection.query('SELECT * FROM tapels WHERE is_active = 1');
    const [gurus] = await connection.query(
      'SELECT g.id, u.nama_lengkap FROM gurus g JOIN users u ON g.user_id = u.id ORDER BY u.nama_lengkap'
    );
    connection.release();

    res.render('admin/academic/kelas/create', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/kelas/create',
      pageTitle: 'Buat Kelas',
      title: 'Buat Kelas - E-Raport Digital',
      tapels,
      gurus,
      errors: null
    });
  } catch (error) {
    console.error('[v0] Kelas create form error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.postKelasCreate = async (req, res) => {
  try {
    const { tapel_id, nama_kelas, tingkat, jurusan, wali_kelas_id, kurikulum, kapasitas, ruangan } = req.body;
    const errors = [];

    if (!tapel_id) errors.push('Tahun ajaran harus dipilih');
    if (!nama_kelas) errors.push('Nama kelas harus diisi');
    if (!tingkat) errors.push('Tingkat harus diisi');

    if (errors.length > 0) {
      const connection = await pool.getConnection();
      const [tapels] = await connection.query('SELECT * FROM tapels WHERE is_active = 1');
      const [gurus] = await connection.query(
        'SELECT g.id, u.nama_lengkap FROM gurus g JOIN users u ON g.user_id = u.id ORDER BY u.nama_lengkap'
      );
      connection.release();

      return res.render('admin/academic/kelas/create', {
        layout: 'layouts/main',
        user: req.session.user,
        currentPath: '/admin/kelas/create',
        pageTitle: 'Buat Kelas',
        title: 'Buat Kelas - E-Raport Digital',
        tapels,
        gurus,
        errors,
        formData: req.body
      });
    }

    const connection = await pool.getConnection();
    await connection.query(
      'INSERT INTO kelas (tapel_id, nama_kelas, tingkat, jurusan, wali_kelas_id, kurikulum, kapasitas, ruangan) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [tapel_id, nama_kelas, tingkat, jurusan, wali_kelas_id || null, kurikulum || '2013', kapasitas || 36, ruangan]
    );
    connection.release();

    res.redirect('/admin/kelas?success=Kelas berhasil dibuat');
  } catch (error) {
    console.error('[v0] Kelas create error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.getKelasEdit = async (req, res) => {
  try {
    const kelasId = req.params.id;
    const connection = await pool.getConnection();
    
    const [kelas] = await connection.query('SELECT * FROM kelas WHERE id = ?', [kelasId]);
    const [tapels] = await connection.query('SELECT * FROM tapels');
    const [gurus] = await connection.query(
      'SELECT g.id, u.nama_lengkap FROM gurus g JOIN users u ON g.user_id = u.id ORDER BY u.nama_lengkap'
    );
    
    connection.release();

    if (kelas.length === 0) return res.status(404).render('errors/404');

    res.render('admin/academic/kelas/edit', {
      layout: 'layouts/main',
      user: req.session.user,
      currentPath: '/admin/kelas/edit',
      pageTitle: 'Edit Kelas',
      title: 'Edit Kelas - E-Raport Digital',
      kelas: kelas[0],
      tapels,
      gurus,
      errors: null
    });
  } catch (error) {
    console.error('[v0] Kelas edit form error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.postKelasEdit = async (req, res) => {
  try {
    const kelasId = req.params.id;
    const { tapel_id, nama_kelas, tingkat, jurusan, wali_kelas_id, kurikulum, kapasitas, ruangan } = req.body;

    const connection = await pool.getConnection();
    await connection.query(
      'UPDATE kelas SET tapel_id = ?, nama_kelas = ?, tingkat = ?, jurusan = ?, wali_kelas_id = ?, kurikulum = ?, kapasitas = ?, ruangan = ? WHERE id = ?',
      [tapel_id, nama_kelas, tingkat, jurusan, wali_kelas_id || null, kurikulum || '2013', kapasitas || 36, ruangan, kelasId]
    );
    connection.release();

    res.redirect('/admin/kelas?success=Kelas berhasil diupdate');
  } catch (error) {
    console.error('[v0] Kelas edit error:', error);
    res.status(500).render('errors/500', { error });
  }
};

exports.deleteKelas = async (req, res) => {
  try {
    const kelasId = req.params.id;
    const connection = await pool.getConnection();
    await connection.query('DELETE FROM kelas WHERE id = ?', [kelasId]);
    connection.release();

    res.redirect('/admin/kelas?success=Kelas berhasil dihapus');
  } catch (error) {
    console.error('[v0] Kelas delete error:', error);
    res.status(500).render('errors/500', { error });
  }
};
