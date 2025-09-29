import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

// Validar variáveis obrigatórias
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Erro: Variáveis de ambiente obrigatórias não configuradas:');
  missingVars.forEach(varName => {
    console.error(`   - ${varName}`);
  });
  console.error('\n📝 Instruções:');
  console.error('1. Copie o arquivo .env.example para .env');
  console.error('2. Configure as variáveis necessárias no arquivo .env');
  console.error('3. Para DATABASE_URL, use sua connection string do Neon');
  console.error('4. Para JWT_SECRET, use uma chave forte com pelo menos 32 caracteres');
  process.exit(1);
}

// Validar formato da DATABASE_URL
if (!process.env.DATABASE_URL.startsWith('postgresql://')) {
  console.error('❌ Erro: DATABASE_URL deve ser uma URL PostgreSQL válida');
  console.error('Formato esperado: postgresql://username:password@host/database_name');
  process.exit(1);
}

// Validar tamanho do JWT_SECRET
if (process.env.JWT_SECRET.length < 32) {
  console.error('❌ Erro: JWT_SECRET deve ter pelo menos 32 caracteres para segurança');
  process.exit(1);
}

console.log('✅ Variáveis de ambiente validadas com sucesso');

export const config = {
  port: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || '*'
};