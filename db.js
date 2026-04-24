require('dotenv').config(); // Isso carrega as variáveis do arquivo .env

const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD, // Aqui ele busca a senha do arquivo .env
  port: process.env.DB_PORT,
});

module.exports = pool;