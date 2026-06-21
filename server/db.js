import mariadb from 'mariadb';
import dotenv from 'dotenv';

dotenv.config();

const databaseUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
const parsedUrl = databaseUrl ? new URL(databaseUrl) : null;

export const pool = mariadb.createPool({
  host: parsedUrl?.hostname || process.env.DB_HOST || 'localhost',
  port: Number(parsedUrl?.port || process.env.DB_PORT || 3306),
  user: parsedUrl ? decodeURIComponent(parsedUrl.username) : process.env.DB_USER || 'root',
  password: parsedUrl ? decodeURIComponent(parsedUrl.password) : process.env.DB_PASSWORD || '',
  database: parsedUrl?.pathname.replace(/^\//, '') || process.env.DB_NAME || 'bonanza_db',
  connectionLimit: 5,
  connectTimeout: 5000,
  acquireTimeout: 5000,
  decimalAsNumber: true,
});

export async function query(sql, params = []) {
  let connection;
  try {
    connection = await pool.getConnection();
    return await connection.query(sql, params);
  } finally {
    if (connection) connection.release();
  }
}
