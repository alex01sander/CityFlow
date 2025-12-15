# CityFlow API

Uma API robusta para gerenciamento de lojas, zonas de entrega e pontos de entrega com suporte a geolocalização.

## 📋 Índice

- [Instalação](#instalação)
- [Configuração](#configuração)
- [Rodar o Projeto](#rodar-o-projeto)
- [Testes](#testes)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [API Endpoints](#api-endpoints)

## 🚀 Instalação

### Pré-requisitos

- Node.js >= 16
- Docker e Docker Compose
- npm ou yarn

### Passos

1. Clone o repositório:

```bash
git clone <repository>
cd cityflow-api
```

2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente:

```bash
cp src/.env.example .env
```

4. Inicie o MongoDB usando Docker:

```bash
docker-compose up -d
```

## ⚙️ Configuração

### Variáveis de Ambiente (.env)

```env
MONGO_URI=mongodb://root:postgres@localhost:27017/admin
JWT_SECRET=dev-secret
JWT_EXPIRES_IN=1h
PORT=3000
```

### Credenciais Docker

- **MongoDB Root User**: root
- **MongoDB Root Password**: postgres
- **Database Port**: 27017

## 🏃 Rodar o Projeto

### Desenvolvimento

```bash
npm run dev
```

O servidor estará disponível em `http://localhost:3000`

### Build

```bash
npm run build
```

### Produção

```bash
npm start
```

### Lint

```bash
npm run lint
```

### Formatação de Código

```bash
npm run format
```

## 🧪 Testes

A estrutura de testes foi reorganizada em pastas separadas para melhor clareza:

### Estrutura de Testes

```
__tests__/
├── integration/          # Testes de integração (API endpoints)
│   ├── auth.test.ts
│   ├── store.test.ts
│   ├── zone.test.ts
│   └── deliveryPoint.test.ts
├── unit/                # Testes unitários (futuros)
└── setup.ts            # Configuração global dos testes
```

### Executar Testes

**Todos os testes:**

```bash
npm test
```

**Teste específico:**

```bash
npm test -- __tests__/integration/auth.test.ts
```

**Com cobertura:**

```bash
npm test -- --coverage
```

### Status dos Testes

✅ **Auth Endpoints**: 7/7 testes passando
✅ **Store Endpoints**: 8/8 testes passando  
✅ **Zone Endpoints**: 5/5 testes passando
✅ **DeliveryPoint Endpoints**: 8/8 testes passando

**Total: 28/28 testes passando** ✅

### Notas Importantes sobre Testes

- Os testes usam `maxWorkers: 1` no Jest para evitar interferências entre test suites
- Cada teste executa `beforeEach` com `cleanupCollections()` para garantir isolamento
- Emails e nomes de recursos incluem timestamps para evitar conflitos de duplicação
- Os testes conectam a um banco MongoDB real (não em memória)

## 📦 Estrutura do Projeto

```
src/
├── server.ts              # Entrada principal da aplicação
├── config/
│   └── db.ts             # Configuração do MongoDB
├── controllers/           # Controllers dos endpoints
│   ├── auth.controller.ts
│   ├── store.controller.ts
│   ├── zone.controller.ts
│   └── deliveryPoint.controller.ts
├── middleware/           # Middlewares Express
│   └── auth.middleware.ts
├── models/              # Modelos Mongoose
│   ├── user.model.ts
│   ├── store.model.ts
│   ├── zone.model.ts
│   └── deliveryPoint.model.ts
├── routes/              # Rotas Express
│   ├── auth.routes.ts
│   ├── store.routes.ts
│   ├── zone.routes.ts
│   └── deliveryPoint.routes.ts
├── services/            # Serviços
│   └── geocoding.stub.ts
├── types/               # Tipos TypeScript
│   ├── auth.ts
│   └── express.d.ts
└── utils/               # Utilitários
    └── geo.ts
```

## 🔌 API Endpoints

### Autenticação

- `POST /auth/register` - Registrar novo usuário
- `POST /auth/login` - Login de usuário
- `GET /auth/me` - Obter dados do usuário autenticado

### Lojas (Stores)

- `POST /stores` - Criar loja (requer autenticação)
- `GET /stores` - Listar lojas com paginação
- `GET /stores/:id` - Obter loja por ID
- `PUT /stores/:id` - Atualizar loja (requer autenticação)
- `DELETE /stores/:id` - Deletar loja (requer autenticação)
- `GET /stores/near` - Encontrar lojas dentro de um raio

### Zonas (Zones)

- `POST /zones` - Criar zona (requer autenticação)
- `GET /zones` - Listar zonas com paginação
- `GET /zones/:id` - Obter zona por ID
- `PUT /zones/:id` - Atualizar zona (requer autenticação)
- `DELETE /zones/:id` - Deletar zona (requer autenticação)
- `GET /zones/contains` - Encontrar zonas que contêm um ponto
- `GET /zones/near` - Encontrar zonas próximas

### Pontos de Entrega (DeliveryPoints)

- `POST /delivery-points` - Criar ponto de entrega (requer autenticação)
- `GET /delivery-points` - Listar pontos de entrega com paginação
- `GET /delivery-points/:id` - Obter ponto de entrega por ID
- `PUT /delivery-points/:id` - Atualizar ponto de entrega (requer autenticação)
- `DELETE /delivery-points/:id` - Deletar ponto de entrega (requer autenticação)
- `GET /zones/:zoneId/delivery-points` - Listar pontos dentro de uma zona

## 🔒 Autenticação

A API usa JWT (JSON Web Tokens) para autenticação. Inclua o token no header:

```bash
Authorization: Bearer <token>
```

## 🗂️ Modelos de Dados

### User

```typescript
{
  email: string (único)
  passwordHash: string
  storeId?: ObjectId (referência a Store)
  createdAt: Date
  updatedAt: Date
}
```

### Store

```typescript
{
  name: string
  category: string
  address?: string
  location: {
    type: 'Point',
    coordinates: [lng, lat]
  }
  createdAt: Date
  updatedAt: Date
}
```

### Zone

```typescript
{
  name: string
  polygon: {
    type: 'Polygon',
    coordinates: [[[lng, lat], ...]]
  }
  ownerStoreId: ObjectId (referência a Store)
  createdAt: Date
  updatedAt: Date
}
```

### DeliveryPoint

```typescript
{
  identifier: string
  location: {
    type: 'Point',
    coordinates: [lng, lat]
  }
  description?: string
  storeId: ObjectId (referência a Store)
  createdAt: Date
  updatedAt: Date
}
```

## 🐛 Troubleshooting

### MongoDB Connection Error

Certifique-se de que o Docker está rodando:

```bash
docker-compose up -d
```

### Porta 27017 em Uso

Mude a porta no `docker-compose.yml` ou mate o processo:

```bash
lsof -ti:27017 | xargs kill -9
```

### Testes Falhando

Limpe o banco de testes e execute novamente:

```bash
npm test
```

## 📄 Licença

ISC

## 👨‍💻 Autor

CityFlow Team
