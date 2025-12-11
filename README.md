# CityFlow — API de Geolocalização Comercial

## 🌍 Visão Geral

O **CityFlow** atua com geolocalização avançada para apoiar comércios em decisões inteligentes.  
Sua missão será criar a API responsável por relacionar:

- **Lojas** → possuem localização  
- **Zonas Comerciais** → polígonos  
- **Pontos de Entrega** → pontos geográficos  
- **Consultas geoespaciais** → distância, cobertura, proximidade e interseção  

Você irá melhorar e completar um protótipo com funcionalidades incompletas.

---

## 🛠 Especificações Técnicas

### Obrigatório:
- Node.js 20+
- Typescript
- MongoDB 7+ (via Docker)
- Mongoose / Typegoose
- ESLint + Prettier

### Opcional (mas conta pontos):
- Autenticação JWT
- Docker para o backend

---

## 🔍 Funcionalidades Esperadas

A API deverá implementar:

---

### 1. **Lojas**

CRUD completo para lojas.

**Campos obrigatórios:**
- `name`
- `category` (ex: pharmacy, market, clothing)
- Endereço **ou** coordenadas (GeoJSON Point)

**Regras importantes:**
- Na criação: fornecer **ou** endereço **ou** coordenadas (não ambos, não nenhum).
- Usar um serviço de geolocalização *stub* para converter:
  - endereço → coordenadas  
  - coordenadas → endereço
- Atualizações devem seguir a mesma regra.

---

### 2. **Zonas Comerciais**

Representadas por polígonos GeoJSON.  
CRUD completo.

Cada zona deve ter:
- `name`
- `polygon` (GeoJSON Polygon)
- `ownerStoreId` (a loja responsável pela zona)

---

### 3. **Pontos de Entrega**

CRUD completo.

Cada ponto tem:
- `identifier` (ex: depósito 01, ponto A23)
- `location` (GeoJSON Point)
- `description`
- `storeId` (loja responsável)

---

### 4. **Consultas Geoespaciais**

#### a) Encontrar zonas comerciais que cobrem um ponto  
`GET /zones/contains?lng=&lat=`

#### b) Encontrar lojas num raio específico  
`GET /stores/near?lng=&lat=&radius=`

#### c) Listar pontos de entrega dentro de uma zona  
`GET /zones/:zoneId/delivery-points`

#### d) Listar zonas comerciais a uma certa distância  
`GET /zones/near?lng=&lat=&distance=`

---

## 🧪 Testes

- Unitários e de integração.
- Testar consultas geoespaciais.
- Testar validações de endereço/coordenas.

---

## 🌟 Diferenciais

Não obrigatórios, mas contam pontos:

- Autenticação JWT (store como usuário)
- Documentação Swagger
- Interface web simples (Next.js)
- Internacionalização
- Logs estruturados
- Mongo sessions
- Paginação e filtros avançados

---

## ⚖ Critérios de Avaliação

- Organização e clareza do código  
- Boas práticas com REST  
- Estrutura escalável  
- Testes bem feitos  
- Uso correto de índice 2dsphere  
- Mensagens de erro claras e padronizadas  
- Organização dos commits  

---

## 🚀 Entrega

- Criar um repositório público com o projeto base.
- Criar uma branch de desenvolvimento.
- Ao finalizar, abrir PR para a *main*.


---
