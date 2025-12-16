import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import storeRoutes from './routes/store.routes';
import zoneRoutes from './routes/zone.routes';
import deliveryPointRoutes from './routes/deliveryPoint.routes';
import authRoutes from './routes/auth.routes';
// @ts-ignore
import * as swaggerUI from 'swagger-ui-express';
import swaggerSpec from './swagger';

dotenv.config();
const app = express();
app.use(express.json());
// Simple request logging (no external libs)
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.use('/stores', storeRoutes);
app.use('/zones', zoneRoutes);
app.use('/delivery-points', deliveryPointRoutes);
app.use('/auth', authRoutes);

// Swagger UI
app.use('/api/docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));

const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
