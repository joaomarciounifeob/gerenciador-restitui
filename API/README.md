# RestituiApp API

API para gerenciamento de membros da igreja com autenticação JWT e controle de acesso baseado em roles.

## 🚀 Setup Inicial

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Variáveis de Ambiente
```bash
# Copiar arquivo de exemplo
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
PORT=3000
DATABASE_URL=sua_connection_string_do_neon_aqui
JWT_SECRET=sua_chave_secreta_super_forte_aqui_pelo_menos_32_caracteres
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 3. Configurar Banco de Dados Neon

1. Acesse [Neon Console](https://console.neon.tech/)
2. Crie um novo projeto/database
3. Copie a connection string
4. Cole no `.env` como `DATABASE_URL`

### 4. Executar Migrações
```bash
npm run db:generate    # Gerar migrações
npm run db:migrate     # Aplicar no banco
```

### 5. Popular Banco com Dados de Exemplo (Opcional)
```bash
npm run seed          # Adicionar dados de exemplo
npm run seed:reset    # Limpar e recriar todos os dados
```

**Dados criados pelo seed:**
- **Admin**: `admin@igreja.com` / `admin123`
- **Users**: `user1@igreja.com` / `user123`, `user2@igreja.com` / `user123`
- **22 membros** com dados realistas para testing

### 6. Iniciar Servidor
```bash
npm run dev           # Desenvolvimento (com watch)
npm start            # Produção
```

## 📖 Endpoints da API

### Autenticação (`/api/auth`)
```bash
# Registrar usuário
POST /api/auth/register
{
  "email": "user@exemplo.com",
  "password": "123456",
  "name": "Nome do Usuário",
  "role": "user" // ou "admin"
}

# Login
POST /api/auth/login
{
  "email": "user@exemplo.com",
  "password": "123456"
}

# Perfil (requer autenticação)
GET /api/auth/profile
Headers: Authorization: Bearer SEU_TOKEN
```

### Membros (`/api/members`)
```bash
# Criar membro (qualquer usuário autenticado)
POST /api/members
Headers: Authorization: Bearer SEU_TOKEN
{
  "name": "João Silva",
  "age": 35,
  "gender": "masculino",
  "whatsapp": "(11) 99999-9999"
}

# Listar membros (com paginação e busca)
GET /api/members?page=1&limit=10&search=joão
Headers: Authorization: Bearer SEU_TOKEN

# Buscar membro por ID
GET /api/members/1
Headers: Authorization: Bearer SEU_TOKEN

# Atualizar membro (apenas admin)
PUT /api/members/1
Headers: Authorization: Bearer ADMIN_TOKEN
{
  "name": "João Santos",
  "age": 36,
  "gender": "masculino",
  "whatsapp": "(11) 88888-8888"
}

# Deletar membro (apenas admin)
DELETE /api/members/1
Headers: Authorization: Bearer ADMIN_TOKEN
```

### Dashboard (`/api/dashboard`)
```bash
# Estatísticas do dashboard (apenas admin)
GET /api/dashboard/stats
Headers: Authorization: Bearer ADMIN_TOKEN
```

## 🔐 Controle de Acesso

- **Usuário comum**: Pode criar e visualizar membros
- **Admin**: CRUD completo de membros + acesso ao dashboard

## 🛠️ Comandos Úteis

```bash
npm run dev           # Desenvolvimento com watch
npm start            # Produção
npm run db:generate   # Gerar migrações do banco
npm run db:migrate    # Aplicar migrações
npm run db:studio     # Abrir Drizzle Studio (GUI do banco)
npm run seed          # Popular banco com dados de exemplo
npm run seed:reset    # Resetar e recriar todos os dados
```

## 🔧 Troubleshooting

### Erro: "No database connection string"
- Verifique se o arquivo `.env` existe
- Confirme se `DATABASE_URL` está configurada corretamente
- A URL deve começar com `postgresql://`

### Erro: "JWT_SECRET must be at least 32 characters"
- Use uma chave mais longa no `.env`
- Exemplo: `JWT_SECRET=minha_chave_super_secreta_com_mais_de_32_caracteres`

### Erro de conexão com banco
- Verifique se a URL do Neon está correta
- Confirme se o banco de dados está ativo no Neon Console
- Teste a conexão usando um cliente PostgreSQL

## 📊 Estrutura do Projeto

```
src/
├── config/
│   ├── env.js           # Validação de variáveis de ambiente
│   └── database.js      # Configuração Drizzle + Neon
├── controllers/         # Lógica de negócio
├── middleware/          # Autenticação e validação
├── models/             # Schemas do banco (Drizzle)
├── routes/             # Definição de rotas
├── utils/              # Utilitários (JWT, etc.)
└── app.js              # Configuração do Express
```