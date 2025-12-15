import request from 'supertest';
import express, { Express } from 'express';
import { authMiddleware } from '../src/middleware/auth.middleware';
import {
  createStore,
  getStores,
  getStoreById,
  updateStore,
  deleteStore,
  getStoresNear,
} from '../src/controllers/store.controller';
import { StoreModel } from '../src/models/store.model';
import { cleanupCollections } from './setup';
import { UserModel } from '../src/models/user.model';
import jwt from 'jsonwebtoken';

let app: Express;
let authToken: string;
let storeId: string;

beforeAll(() => {
  app = express();
  app.use(express.json());
  app.post('/stores', authMiddleware, createStore);
  app.get('/stores', getStores);
  app.get('/stores/:id', getStoreById);
  app.put('/stores/:id', authMiddleware, updateStore);
  app.delete('/stores/:id', authMiddleware, deleteStore);
  app.get('/stores/near', getStoresNear);
});

beforeEach(async () => {
  await cleanupCollections();
  // Create a test user and token
  const user = await UserModel.create({
    email: 'store-test@example.com',
    passwordHash: 'fake-hash',
    storeId: null,
  });
  const secret = process.env.JWT_SECRET || 'dev-secret';
  authToken = jwt.sign(
    { id: (user as any)._id.toString(), email: (user as any).email, storeId: null },
    secret,
    {
      expiresIn: '1h',
    }
  );
});

afterEach(async () => {
  await cleanupCollections();
});

describe('Store Endpoints', () => {
  it('should create a store with address', async () => {
    const res = await request(app)
      .post('/stores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Coffee Shop',
        category: 'food',
        address: 'Av. Paulista, 1000',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('_id');
    expect(res.body.data.name).toBe('Coffee Shop');
    expect(res.body.data).toHaveProperty('location');
    storeId = res.body.data._id;
  });

  it('should create a store with location', async () => {
    const res = await request(app)
      .post('/stores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Pharmacy',
        category: 'health',
        location: { coordinates: [-46.6333, -23.5505] },
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.location.coordinates).toEqual([-46.6333, -23.5505]);
  });

  it('should reject store creation without auth token', async () => {
    const res = await request(app).post('/stores').send({
      name: 'Bookstore',
      category: 'retail',
      address: 'Rua das Flores, 456',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should list stores with pagination', async () => {
    await request(app).post('/stores').set('Authorization', `Bearer ${authToken}`).send({
      name: 'Store 1',
      category: 'food',
      address: 'Address 1',
    });

    await request(app).post('/stores').set('Authorization', `Bearer ${authToken}`).send({
      name: 'Store 2',
      category: 'retail',
      address: 'Address 2',
    });

    const res = await request(app).get('/stores').query({ page: 1, limit: 10 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBe(2);
    expect(res.body.meta.total).toBe(2);
  });

  it('should get store by ID', async () => {
    const createRes = await request(app)
      .post('/stores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Target Store',
        category: 'retail',
        address: 'Av. Target',
      });

    const id = createRes.body.data._id;

    const res = await request(app).get(`/stores/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBe(id);
    expect(res.body.data.name).toBe('Target Store');
  });

  it('should update a store', async () => {
    const createRes = await request(app)
      .post('/stores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Original Name',
        category: 'food',
        address: 'Original Address',
      });

    const id = createRes.body.data._id;

    const res = await request(app)
      .put(`/stores/${id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Updated Name',
        category: 'retail',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Updated Name');
    expect(res.body.data.category).toBe('retail');
  });

  it('should delete a store', async () => {
    const createRes = await request(app)
      .post('/stores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'To Delete',
        category: 'food',
        address: 'Delete Me',
      });

    const id = createRes.body.data._id;

    const res = await request(app)
      .delete(`/stores/${id}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const getRes = await request(app).get(`/stores/${id}`);
    expect(getRes.status).toBe(404);
  });

  it('should find stores within radius', async () => {
    // Create stores at specific coordinates
    await request(app)
      .post('/stores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Store Near',
        category: 'food',
        location: { coordinates: [-46.6333, -23.5505] },
      });

    await request(app)
      .post('/stores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Store Far',
        category: 'food',
        location: { coordinates: [-46.4, -23.2] }, // far away
      });

    const res = await request(app)
      .get('/stores/near')
      .query({ lng: -46.6333, lat: -23.5505, radius: 50000 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    // First result should be the "Near" store
    expect(res.body.data[0].name).toBe('Store Near');
  });
});
