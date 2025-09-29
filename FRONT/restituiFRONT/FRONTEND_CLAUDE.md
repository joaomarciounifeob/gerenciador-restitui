# CLAUDE.md - Frontend React

Este arquivo fornece orientação ao Claude Code para trabalhar com o frontend React que consome a API RestituiApp.

## Visão Geral do Projeto

**RestituiApp Frontend** é uma aplicação React que consome a API de gerenciamento de membros da igreja com autenticação JWT e controle de acesso baseado em roles.

- **Linguagem**: JavaScript (React) - NUNCA use TypeScript
- **Framework**: React com Create React App ou Vite
- **Roteamento**: React Router DOM
- **Estado Global**: Context API ou Redux Toolkit
- **Estilização**: CSS Modules, Styled Components ou Tailwind CSS
- **HTTP Client**: Axios ou Fetch API
- **Autenticação**: JWT em localStorage/sessionStorage

## Arquitetura Sugerida

```
src/
├── components/
│   ├── common/           # Componentes reutilizáveis
│   │   ├── Header.js
│   │   ├── Sidebar.js
│   │   ├── Loading.js
│   │   └── Modal.js
│   ├── auth/            # Componentes de autenticação
│   │   ├── LoginForm.js
│   │   ├── RegisterForm.js
│   │   └── ProtectedRoute.js
│   ├── members/         # Componentes de membros
│   │   ├── MemberList.js
│   │   ├── MemberCard.js
│   │   ├── MemberForm.js
│   │   └── MemberDetail.js
│   └── dashboard/       # Componentes do dashboard
│       ├── StatsCard.js
│       ├── Charts.js
│       └── RecentMembers.js
├── pages/
│   ├── Login.js
│   ├── Register.js
│   ├── Dashboard.js
│   ├── Members.js
│   ├── MemberDetail.js
│   └── Profile.js
├── contexts/
│   ├── AuthContext.js   # Contexto de autenticação
│   └── MembersContext.js # Contexto de membros
├── services/
│   ├── api.js          # Configuração do Axios
│   ├── authService.js  # Serviços de autenticação
│   └── memberService.js # Serviços de membros
├── hooks/
│   ├── useAuth.js      # Hook personalizado de auth
│   └── useMembers.js   # Hook personalizado de membros
├── utils/
│   ├── constants.js    # Constantes da aplicação
│   ├── helpers.js      # Funções auxiliares
│   └── validators.js   # Validações de formulário
└── styles/
    ├── globals.css     # Estilos globais
    └── components/     # Estilos por componente
```

## API Endpoints (Base URL: http://localhost:3000)

### Autenticação
- `POST /api/auth/register` - Criar usuário
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Perfil do usuário

### Membros
- `POST /api/members` - Criar membro
- `GET /api/members` - Listar membros (com paginação/busca)
- `GET /api/members/:id` - Buscar membro específico
- `PUT /api/members/:id` - Atualizar membro (admin)
- `DELETE /api/members/:id` - Deletar membro (admin)

### Dashboard
- `GET /api/dashboard/stats` - Estatísticas (admin)

## Controle de Acesso

### Roles de Usuário
- **User**: Pode registrar e visualizar membros
- **Admin**: Acesso completo + dashboard

### Regras de Negócio
- Apenas admins autenticados podem criar outros admins
- Usuários não autenticados sempre criam conta como 'user'
- Token JWT deve ser enviado no header: `Authorization: Bearer <token>`

## Funcionalidades Essenciais

### 1. Sistema de Autenticação
```javascript
// Estrutura do AuthContext
const AuthContext = {
  user: null,           // Dados do usuário logado
  token: null,          // JWT token
  isAuthenticated: false,
  isAdmin: false,
  login: (email, password) => {},
  register: (userData) => {},
  logout: () => {},
  loading: false
}
```

### 2. Gerenciamento de Membros
```javascript
// Estrutura de membro
const member = {
  id: 1,
  name: "João Silva",
  age: 35,
  gender: "masculino", // ou "feminino"
  whatsapp: "(11) 99999-9999",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z"
}
```

### 3. Dashboard (Admin Only)
```javascript
// Estrutura das estatísticas
const stats = {
  totalMembers: 22,
  genderStats: {
    masculino: 11,
    feminino: 11
  },
  avgAge: 33.5,
  recentMembers: 22,
  ageGroups: {
    "18-30": 8,
    "31-50": 12,
    "51-70": 2
  }
}
```

## Páginas Principais

### 1. Login/Register
- Formulários de login e registro
- Validação de campos
- Tratamento de erros
- Redirecionamento após sucesso

### 2. Dashboard (Admin)
- Cards com estatísticas
- Gráficos de distribuição
- Lista de membros recentes
- Acesso rápido a funcionalidades

### 3. Lista de Membros
- Tabela/cards de membros
- Busca por nome
- Paginação
- Filtros por idade/gênero
- Botões de ação (editar/excluir para admins)

### 4. Formulário de Membro
- Campos: nome, idade, gênero, WhatsApp
- Validação em tempo real
- Máscaras de input (WhatsApp)
- Modo criação/edição

### 5. Perfil do Usuário
- Dados do usuário logado
- Possibilidade de editar informações
- Histórico de atividades

## Configuração do Axios

```javascript
// services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000,
});

// Interceptor para adicionar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para tratar erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

## Validações de Formulário

### Registro de Usuário
- Email: formato válido, obrigatório
- Senha: mínimo 6 caracteres, obrigatório
- Nome: entre 2-255 caracteres, obrigatório

### Registro de Membro
- Nome: entre 2-255 caracteres, obrigatório
- Idade: número entre 1-150, obrigatório
- Gênero: "masculino" ou "feminino", obrigatório
- WhatsApp: formato "(00) 00000-0000", obrigatório

## Tratamento de Erros

### Códigos HTTP Esperados
- `200` - Sucesso
- `201` - Criado com sucesso
- `400` - Erro de validação
- `401` - Não autenticado
- `403` - Sem permissão (não é admin)
- `404` - Não encontrado
- `500` - Erro interno do servidor

### Estrutura de Erro da API
```javascript
// Erro de validação
{
  "errors": [
    {
      "type": "field",
      "msg": "Nome deve ter entre 2 e 255 caracteres",
      "path": "name",
      "location": "body"
    }
  ]
}

// Erro simples
{
  "error": "Apenas administradores podem criar outros administradores"
}
```

## Rotas Sugeridas

```javascript
// App.js routes
<Routes>
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />

  <Route path="/" element={<ProtectedRoute />}>
    <Route index element={<Dashboard />} />
    <Route path="members" element={<Members />} />
    <Route path="members/:id" element={<MemberDetail />} />
    <Route path="members/new" element={<MemberForm />} />
    <Route path="members/:id/edit" element={<MemberForm />} />
    <Route path="profile" element={<Profile />} />
  </Route>
</Routes>
```

## Componentes Essenciais

### ProtectedRoute
```javascript
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) return <Loading />;

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" />;
  }

  return children;
};
```

### Hook de Autenticação
```javascript
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};
```

## Responsividade

- Design mobile-first
- Breakpoints padrão: 768px (tablet), 1024px (desktop)
- Menu hamburguer em dispositivos móveis
- Tabelas responsivas com scroll horizontal
- Cards empilháveis em telas pequenas

## Acessibilidade

- Labels adequados em formulários
- Navegação por teclado
- Contraste adequado de cores
- Alt text em imagens
- ARIA labels em componentes interativos

## Performance

- Lazy loading de rotas
- Memoização de componentes pesados
- Debounce em campos de busca
- Paginação para listas grandes
- Otimização de imagens

## Testes Sugeridos

### Cenários de Teste
1. **Login/Logout**: Fluxo completo de autenticação
2. **Registro**: Usuário normal e tentativa de admin
3. **CRUD Membros**: Criar, listar, editar, excluir
4. **Permissões**: Acesso negado para não-admins
5. **Busca/Filtros**: Funcionalidade de pesquisa
6. **Responsividade**: Diferentes tamanhos de tela

## Bibliotecas Recomendadas

### Essenciais
- `react-router-dom` - Roteamento
- `axios` - Cliente HTTP
- `react-hook-form` - Formulários
- `date-fns` - Manipulação de datas

### UI/Estilização
- `@tailwindcss/forms` - Estilos de formulário
- `react-icons` - Ícones
- `react-loading-skeleton` - Loading states
- `react-toastify` - Notificações

### Charts/Dashboard
- `recharts` - Gráficos simples
- `chart.js` + `react-chartjs-2` - Gráficos avançados

### Utilitários
- `classnames` - Manipulação de classes CSS
- `react-input-mask` - Máscaras de input
- `react-query` - Cache e sincronização de dados

## Notas de Desenvolvimento

- **Sempre use JavaScript puro** - NUNCA TypeScript
- **Mantenha estado no Context** - Evite prop drilling
- **Componentes pequenos** - Máximo 100 linhas
- **Nomes descritivos** - Use convenções claras
- **Tratamento de loading** - Estados de carregamento em todas as operações
- **Feedback visual** - Toasts/alerts para ações do usuário
- **Validação client-side** - Mas sempre validar no backend também

## Integração com API

### Exemplo de Serviço
```javascript
// services/memberService.js
import api from './api';

export const memberService = {
  async getMembers(page = 1, limit = 10, search = '') {
    const params = { page, limit };
    if (search) params.search = search;

    const response = await api.get('/members', { params });
    return response.data;
  },

  async createMember(memberData) {
    const response = await api.post('/members', memberData);
    return response.data;
  },

  async updateMember(id, memberData) {
    const response = await api.put(`/members/${id}`, memberData);
    return response.data;
  },

  async deleteMember(id) {
    const response = await api.delete(`/members/${id}`);
    return response.data;
  }
};
```

Esta documentação deve ser suficiente para desenvolver um frontend React completo e funcional para a API RestituiApp!