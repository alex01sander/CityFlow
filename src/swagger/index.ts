import swaggerJSDoc from 'swagger-jsdoc';
import swaggerDefinition from './config';
import path from 'path';

const options = {
  definition: swaggerDefinition,
  apis: [path.join(__dirname, '..', 'routes', '*.ts')],
};

const swaggerSpec = swaggerJSDoc(options as any);

export default swaggerSpec;
