# CityFlow API

CityFlow API é uma API simples para gerenciamento de lojas, zonas de entrega e pontos de entrega com suporte a geolocalização e consultas geoespaciais.

## Índice

- Instalação
- Configuração
- Execução
- Testes
- Estrutura do Projeto
- API Overview
- Modelos de Dados
- Swagger
- Geocoding
- Troubleshooting
- Licença

## Instalação

Pré-requisitos:
- Node.js >= 18
- Docker e Docker Compose
- Git e npm

Passos:
1) Clonar o repositório:
```bash
git clone <repository-url>
```

2) Acessar a pasta:
```bash
cd cityflow-api
```

3) Instalar dependências:
```bash
npm install
```

4) Copiar variáveis de ambiente (Windows CMD):
```bash
copy src\.env.example .env
```

5) Iniciar o MongoDB com Docker:
```bash
docker-compose up -d
```

## Configuração

Arquivo .env (exemplo):
```plaintext
MONGO_URI=mongodb://root:postgres@localhost:27017/admin
JWT_SECRET=dev-secret
JWT_EXPIRES_IN=1h
PORT=3000

# Geocoding (opcional)
USE_REAL_GEOCODING=false
GOOGLE_MAPS_API_KEY=YOUR_API_KEY_HERE
```

Notas:
- Não faça commit de secrets reais. Use GitHub Actions Secrets ou variáveis de ambiente do provedor.
- Para habilitar geocoding real no CI, defina USE_REAL_GEOCODING=true e GOOGLE_MAPS_API_KEY nos secrets do repositório.

## Execução

Ambiente de desenvolvimento:
```bash
npm run dev
```

Build:
```bash
npm run build
```

Produção:
```bash
npm start
```

Lint:
```bash
npm run lint
```

Formatar código:
```bash
npm run format
```

Servidor:
- URL base: http://localhost:3000
- Swagger UI: http://localhost:3000/api/docs

## Testes

Executar todos os testes:
```bash
npm test
```

Gerar cobertura:
```bash
npm test -- --coverage
```

Notas:
- Testes de integração utilizam MongoDB via Docker.
- Jest está configurado com `maxWorkers: 1` para evitar interferência entre suites.

## Estrutura do Projeto

```plaintext
src/
├── server.ts
├── config/
│   └── db.ts
├── controllers/
│   ├── auth.controller.ts
│   ├── store.controller.ts
│   ├── zone.controller.ts
│   └── deliveryPoint.controller.ts
├── middleware/
│   ├── auth.middleware.ts
│   └── validate.middleware.ts
├── models/
│   ├── user.model.ts
│   ├── store.model.ts
│   ├── zone.model.ts
│   └── deliveryPoint.model.ts
├── routes/
│   ├── auth.routes.ts
│   ├── store.routes.ts
│   ├── zone.routes.ts
│   └── deliveryPoint.routes.ts
├── schemas/
│   └── index.ts
├── services/
│   ├── geocoding.real.ts
│   ├── geocoding.stub.ts
│   └── geocoding.ts
├── swagger/
│   ├── config.ts
│   └── index.ts
└── utils/
    └── geo.ts
```

## API Overview

Autenticação (JWT):
- POST /auth/register
- POST /auth/login
- GET /auth/me

Stores:
- POST /stores (auth)
- GET /stores
- GET /stores/:id
- PUT /stores/:id (auth)
- DELETE /stores/:id (auth)
- GET /stores/near (consulta por raio)

Zones:
- POST /zones (auth)
- GET /zones
- GET /zones/:id
- PUT /zones/:id (auth)
- DELETE /zones/:id (auth)
- GET /zones/contains (ponto dentro de zonas)
- GET /zones/near (zonas próximas)

Delivery Points:
- POST /delivery-points (auth)
- GET /delivery-points
- GET /delivery-points/:id
- PUT /delivery-points/:id (auth)
- DELETE /delivery-points/:id (auth)
- GET /zones/:zoneId/delivery-points (listar pontos na zona)

## Modelos de Dados (simplificado)

User:
```plaintext
email: string
passwordHash: string
storeId?: ObjectId
timestamps
```

Store:
```plaintext
name: string
category: string
address?: string
location: { type: 'Point', coordinates: [lng, lat] }
timestamps
```

Zone:
```plaintext
name: string
polygon: { type: 'Polygon', coordinates: number[][][] }
ownerStoreId: ObjectId
timestamps
```

DeliveryPoint:
```plaintext
identifier: string
location: { type: 'Point', coordinates: [lng, lat] }
description?: string
storeId: ObjectId
timestamps
```

## Swagger

Swagger UI está disponível em:
```bash
http://localhost:3000/api/docs
```

Os schemas e rotas estão documentados (Stores, Zones, DeliveryPoints, Auth, erros padrão).

## Geocoding

O projeto suporta dois modos:
- Stub (padrão): não realiza chamadas externas, respostas simuladas.
- Real (opcional): utiliza Google Maps API via `@googlemaps/google-maps-services-js`.

Configuração:
- Variáveis: `USE_REAL_GEOCODING` e `GOOGLE_MAPS_API_KEY`.
- No CI, veja `.github/workflows/geocoding-example.yml` para exemplo de como definir secrets.

## Troubleshooting

MongoDB não inicia:
```bash
docker-compose up -d
```

Porta 27017 em uso:
- Ajuste a porta no `docker-compose.yml` ou feche o processo que utiliza a porta.

Erros de conexão:
- Verifique `MONGO_URI` e se o container do Mongo está rodando.

## Licença

ISC

## Autor

CityFlow Team
