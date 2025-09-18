import 'dotenv/config';

const { PERSIST_SQL = 'false', SQL_DIALECT = 'postgres', SQL_URL } = process.env;
let sql = null;

export async function initSQL() {
  if (PERSIST_SQL !== 'true') return;

  if (SQL_DIALECT === 'postgres') {
    const { Pool } = await import('pg');
    sql = new Pool({ connectionString: SQL_URL });
    await sql.query(`
      CREATE TABLE IF NOT EXISTS transcripts (
        id BIGSERIAL PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        ts BIGINT NOT NULL
      )
    `);
  } else if (SQL_DIALECT === 'mysql') {
    const mysql = await import('mysql2/promise');
    sql = await mysql.createConnection(SQL_URL);
    await sql.execute(`
      CREATE TABLE IF NOT EXISTS transcripts (
        id BIGINT PRIMARY KEY AUTO_INCREMENT,
        session_id VARCHAR(255) NOT NULL,
        role VARCHAR(32) NOT NULL,
        content MEDIUMTEXT NOT NULL,
        ts BIGINT NOT NULL
      )
    `);
  }
}

export async function persistMessage(sessionId, role, content) {
  if (!sql || PERSIST_SQL !== 'true') return;
  const ts = Date.now();

  if (SQL_DIALECT === 'postgres') {
    await sql.query(
      'INSERT INTO transcripts (session_id, role, content, ts) VALUES ($1, $2, $3, $4)',
      [sessionId, role, content, ts]
    );
  } else if (SQL_DIALECT === 'mysql') {
    await sql.execute(
      'INSERT INTO transcripts (session_id, role, content, ts) VALUES (?, ?, ?, ?)',
      [sessionId, role, content, ts]
    );
  }
}
