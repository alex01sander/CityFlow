import request from 'supertest';
import express, { Express } from 'express';
import { authMiddleware } from '../../src/middleware/auth.middleware';
import {
  createZone,
  getZones,
  getZoneById,
  updateZone,
  deleteZone,
} from '../../src/controllers/zone.controller';
import { StoreModel } from '../../src/models/store.model';
import { cleanupCollections } from '../setup';
import { UserModel } from '../../src/models/user.model';
import jwt from 'jsonwebtoken';

let app: Express;
let authToken: string;
let storeId: string;

beforeAll(() => {
  app = express();
  app.use(express.json());
  app.post('/zones', authMiddleware, createZone);
  app.get('/zones', getZones);
  app.get('/zones/:id', getZoneById);
  app.put('/zones/:id', authMiddleware, updateZone);
  app.delete('/zones/:id', authMiddleware, deleteZone);
});

beforeEach(async () => {
  await cleanupCollections();

  const store = await StoreModel.create({
    name: `Test Store ${Date.now()}`,
    category: 'food',
    address: 'Test Address',
    location: { type: 'Point', coordinates: [-46.6, -23.5] },
  });
  storeId = (store as any)._id.toString();

  const user = await UserModel.create({
    email: `zone-test-${Date.now()}@example.com`,
    passwordHash: 'fake-hash',
    storeId: storeId,
  });
  const secret = process.env.JWT_SECRET || 'dev-secret';
  authToken = jwt.sign(
    { id: (user as any)._id.toString(), email: user.email, storeId: storeId },
    secret,
    { expiresIn: '1h' }
  );
});

afterEach(async () => {
  await cleanupCollections();
});

describe('Zone Endpoints', () => {
  it('should create a zone', async () => {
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

    const res = await request(app)
      .post('/zones')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Zone', polygon, ownerStoreId: storeId });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('should list zones', async () => {
    const res = await request(app).get('/zones');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should get zone by ID', async () => {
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

    const createRes = await request(app)
      .post('/zones')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Zone', polygon, ownerStoreId: storeId });

    const id = createRes.body.data._id;
    const res = await request(app).get(`/zones/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.data._id).toBe(id);
  });

  it('should update a zone', async () => {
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

    const createRes = await request(app)
      .post('/zones')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Zone', polygon, ownerStoreId: storeId });

    const id = createRes.body.data._id;
    const res = await request(app)
      .put(`/zones/${id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Updated' });

    expect(res.status).toBe(200);
  });

  it('should delete a zone', async () => {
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

    const createRes = await request(app)
      .post('/zones')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Zone', polygon, ownerStoreId: storeId });

    const id = createRes.body.data._id;
    const res = await request(app)
      .delete(`/zones/${id}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
  });
});
