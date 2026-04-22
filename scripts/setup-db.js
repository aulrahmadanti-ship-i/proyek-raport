const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
  let connection;
  try {
    // Connect to MySQL server (without specifying database first)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306
    });

    console.log('✓ Connected to MySQL server');

    // Read and execute schema
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

    // Split by GO or semicolon and execute each statement
    const statements = schemaSQL.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await connection.query(statement);
        } catch (error) {
          if (error.code !== 'ER_DB_CREATE_EXISTS' && error.code !== 'ER_TABLE_EXISTS_ERROR') {
            console.error('Error executing statement:', error.message);
          }
        }
      }
    }

    console.log('✓ Database schema created/updated');

    // Read and execute seed data
    const seedPath = path.join(__dirname, '../database/seed.sql');
    if (fs.existsSync(seedPath)) {
      const seedSQL = fs.readFileSync(seedPath, 'utf8');
      const seedStatements = seedSQL.split(';').filter(stmt => stmt.trim() && !stmt.trim().startsWith('--'));
      
      for (const statement of seedStatements) {
        if (statement.trim()) {
          try {
            await connection.query(statement);
          } catch (error) {
            if (error.code !== 'ER_DUP_ENTRY') {
              console.warn('Warning on seed insert:', error.message);
            }
          }
        }
      }
      console.log('✓ Seed data loaded');
    }

    console.log('\n✓ Database setup completed successfully!');
    console.log('\nTest Accounts:');
    console.log('Admin: admin / password123');
    console.log('Guru: guru1 / password123');
    console.log('Siswa: siswa1 / password123');
    console.log('Orang Tua: orangtua1 / password123');
    console.log('Kepala Sekolah: kepsek / password123');

  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();
