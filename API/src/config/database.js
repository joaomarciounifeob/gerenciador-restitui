import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from '../models/index.js';
import { config } from './env.js';

let db;

try {
  const sql = neon(config.databaseUrl);
  db = drizzle(sql, { schema });
  console.log('✅ Conexão com banco de dados estabelecida');
} catch (error) {
  console.error('❌ Erro ao conectar com o banco de dados:', error.message);
  console.error('Verifique se a DATABASE_URL está correta e o banco está acessível');
  process.exit(1);
}

export { db };