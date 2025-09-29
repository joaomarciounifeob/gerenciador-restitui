import app from './src/app.js';
import { config } from './src/config/env.js';

app.listen(config.port, () => {
  console.log(`🚀 Servidor rodando na porta ${config.port}`);
  console.log(`🔗 URL: http://localhost:${config.port}`);
  console.log(`📖 Documentação: http://localhost:${config.port}/`);
  console.log(`🔧 Ambiente: ${config.nodeEnv}`);
});