const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'CityFlow API',
    version: '1.0.0',
    description: 'API para gerenciamento de lojas, zonas e pontos de entrega (CityFlow)',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Development server' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          error: { type: 'object' },
        },
      },
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          email: { type: 'string' },
          storeId: { type: 'string', nullable: true },
        },
      },
      GeoJSONPoint: {
        type: 'object',
        properties: {
          type: { type: 'string', example: 'Point' },
          coordinates: { type: 'array', items: { type: 'number' }, example: [-49.0, -26.0] },
        },
      },
      Store: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string' },
          category: { type: 'string' },
          address: { type: 'string' },
          location: { $ref: '#/components/schemas/GeoJSONPoint' },
        },
      },
      Zone: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string' },
          polygon: { type: 'object' },
          ownerStoreId: { type: 'string' },
        },
      },
      DeliveryPoint: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          identifier: { type: 'string' },
          location: { $ref: '#/components/schemas/GeoJSONPoint' },
          description: { type: 'string' },
          storeId: { type: 'string' },
        },
      },
      Pagination: {
        type: 'object',
        properties: {
          page: { type: 'number' },
          limit: { type: 'number' },
        },
      },
    },
  },
};

export default swaggerDefinition;
