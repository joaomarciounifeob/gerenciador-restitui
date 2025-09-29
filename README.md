# Sistema de Gerenciamento de Membros da Igreja - RestituiApp

## Descrição

O RestituiApp é um sistema completo de gerenciamento de membros da igreja que oferece funcionalidades de cadastro, autenticação e administração de usuários. O sistema permite o controle eficiente dos membros da congregação, com diferentes níveis de acesso (administrador e usuário padrão).

## Funcionalidades

- **Cadastro e gerenciamento de membros** da igreja
- **Sistema de autenticação** com JWT
- **Controle de acesso** com perfis de administrador e usuário padrão
- **Dashboard** com estatísticas e visualizações
- **API RESTful** para integração
- **Interface web** responsiva e moderna
- **Sistema de relatórios** com exportação em PDF
- **Envio de emails** para comunicação
- **Banco de dados** seguro e eficiente

## Tecnologias Utilizadas

### Backend (API)
- Node.js com Express
- Drizzle ORM para gerenciamento do banco de dados
- PostgreSQL (Neon Database)
- JWT para autenticação
- Bcrypt para criptografia de senhas
- Helmet e CORS para segurança
- Rate limiting para proteção contra ataques

### Frontend
- React 19
- Vite como bundler
- TailwindCSS para estilização
- React Router para navegação
- Chart.js para gráficos e visualizações
- Radix UI para componentes
- jsPDF para geração de relatórios
- Nodemailer para envio de emails

## Estrutura do Projeto

```
gerencia_restitui/
├── API/                 # Backend da aplicação
│   ├── src/
│   │   ├── routes/      # Rotas da API
│   │   ├── config/      # Configurações
│   │   └── scripts/     # Scripts auxiliares
│   └── package.json
├── FRONT/               # Frontend da aplicação
│   └── restituiFRONT/
│       └── package.json
└── README.md
```

## Desenvolvedor

**Nome:** João Márcio Godoy Rodrigues
**RA:** 24001917

---

*Sistema desenvolvido como projeto acadêmico para gerenciamento eficiente de membros da igreja, proporcionando uma solução completa e segura para administração congregacional.*