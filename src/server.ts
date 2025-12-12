import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import storeRoutes from './routes/store.routes';

dotenv.config();
const app = express();
app.use(express.json());

app.use('/stores', storeRoutes);

const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
