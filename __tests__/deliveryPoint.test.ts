import request from 'supertest';
import express, { Express } from 'express';
import { authMiddleware } from '../src/middleware/auth.middleware';
import {
  createDeliveryPoint,
  getDeliveryPoints,
  getDeliveryPointById,
  updateDeliveryPoint,
  deleteDeliveryPoint,
  getDeliveryPointsByZone,
} from '../src/controllers/deliveryPoint.controller';
import { StoreModel } from '../src/models/store.model';
import { ZoneModel } from '../src/models/zone.model';
import { DeliveryPointModel } from '../src/models/deliveryPoint.model';
import { cleanupCollections } from './setup';
import { UserModel } from '../src/models/user.model';
import jwt from 'jsonwebtoken';

let app: Express;
let authToken: string;
let storeId: string;
let zoneId: string;

beforeAll(() => {
  app = express();
  app.use(express.json());
  app.post('/delivery-points', authMiddleware, createDeliveryPoint);
  app.get('/delivery-points', getDeliveryPoints);
  app.get('/delivery-points/:id', getDeliveryPointById);
  app.put('/delivery-points/:id', authMiddleware, updateDeliveryPoint);
  app.delete('/delivery-points/:id', authMiddleware, deleteDeliveryPoint);
  app.get('/zones/:zoneId/delivery-points', getDeliveryPointsByZone);
});

beforeEach(async () => {
  await cleanupCollections();

  // Create a test store
  const store = await StoreModel.create({
    name: 'Test Store',
    category: 'food',
    address: 'Test Address',
    location: { type: 'Point', coordinates: [-46.6, -23.5] },
  });
  storeId = store._id.toString();

  // Create a test zone
  const polygon = {
    type: 'Polygon',
    coordinates: [
      [
        [-46.7, -23.6],
        [-46.5, -23.6],
        [-46.5, -23.4],
        [-46.7, -23.4],
        [-46.7, -23.6],
      ],
    ],
  };

  const zone = await ZoneModel.create({
    name: 'Test Zone',
    polygon: polygon as any,
    ownerStoreId: storeId,
  });
  zoneId = (zone as any)._id.toString();

  // Create a test user with storeId
  const user = await UserModel.create({
    email: 'dp-test@example.com',
    passwordHash: 'fake-hash',
    storeId: storeId,
  });
  const secret = process.env.JWT_SECRET || 'dev-secret';
  authToken = jwt.sign({ id: user._id.toString(), email: user.email, storeId: storeId }, secret, {
    expiresIn: '1h',
  });
});

afterEach(async () => {
  await cleanupCollections();
});

describe('DeliveryPoint Endpoints', () => {
  it('should create a delivery point', async () => {
    const res = await request(app)
      .post('/delivery-points')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        identifier: 'DP-001',
        storeId: storeId,
        location: { coordinates: [-46.6, -23.5] },
        description: 'Main delivery point',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.identifier).toBe('DP-001');
    expect(res.body.data.location.coordinates).toEqual([-46.6, -23.5]);
  });

  it('should reject creation without auth token', async () => {
    const res = await request(app)
      .post('/delivery-points')
      .send({
        identifier: 'DP-001',
        storeId: storeId,
        location: { coordinates: [-46.6, -23.5] },
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject creation if user does not own the store', async () => {
    // Create another store
    const otherStore = await StoreModel.create({
      name: 'Other Store',
      category: 'retail',
      address: 'Other Address',
      location: { type: 'Point', coordinates: [-46.4, -23.3] },
    });

    const res = await request(app)
      .post('/delivery-points')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        identifier: 'DP-002',
        storeId: otherStore._id.toString(),
        location: { coordinates: [-46.4, -23.3] },
      });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('should list delivery points with pagination', async () => {
    await request(app)
      .post('/delivery-points')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        identifier: 'DP-001',
        storeId: storeId,
        location: { coordinates: [-46.6, -23.5] },
      });

    const res = await request(app).get('/delivery-points').query({ page: 1, limit: 10 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('should get delivery point by ID', async () => {
    const createRes = await request(app)
      .post('/delivery-points')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        identifier: 'DP-001',
        storeId: storeId,
        location: { coordinates: [-46.6, -23.5] },
      });

    const id = createRes.body.data._id;

    const res = await request(app).get(`/delivery-points/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBe(id);
  });

  it('should update a delivery point', async () => {
    const createRes = await request(app)
      .post('/delivery-points')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        identifier: 'DP-001',
        storeId: storeId,
        location: { coordinates: [-46.6, -23.5] },
        description: 'Original',
      });

    const id = createRes.body.data._id;

    const res = await request(app)
      .put(`/delivery-points/${id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        description: 'Updated',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.description).toBe('Updated');
  });

  it('should delete a delivery point', async () => {
    const createRes = await request(app)
      .post('/delivery-points')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        identifier: 'DP-001',
        storeId: storeId,
        location: { coordinates: [-46.6, -23.5] },
      });

    const id = createRes.body.data._id;

    const res = await request(app)
      .delete(`/delivery-points/${id}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should get delivery points by zone', async () => {
    // Create a delivery point inside the zone
    await request(app)
      .post('/delivery-points')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        identifier: 'DP-ZONE-1',
        storeId: storeId,
        location: { coordinates: [-46.6, -23.5] }, // inside zone polygon
      });

    const res = await request(app).get(`/zones/${zoneId}/delivery-points`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });
});
