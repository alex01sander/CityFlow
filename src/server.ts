import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import storeRoutes from './routes/store.routes';
import zoneRoutes from './routes/zone.routes';
import deliveryPointRoutes from './routes/deliveryPoint.routes';
import authRoutes from './routes/auth.routes';

dotenv.config();
const app = express();
app.use(express.json());

app.use('/stores', storeRoutes);
app.use('/zones', zoneRoutes);
app.use('/delivery-points', deliveryPointRoutes);
app.use('/auth', authRoutes);

const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
