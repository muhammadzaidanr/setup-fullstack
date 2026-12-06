import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { randomUUID } from 'crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Auth + Routines (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const runId = randomUUID().slice(0, 8);
  const email = `e2e-${runId}@example.com`;
  const password = 'password123'; // >= 8 karakter sesuai RegisterDto
  const routineNama = `E2E Push Day ${runId}`;
  let accessToken: string;
  let createdRoutineId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    prisma = moduleFixture.get(PrismaService);
  });

  afterAll(async () => {
    if (createdRoutineId) {
      await prisma.routine.deleteMany({ where: { id: createdRoutineId } });
    }
    await prisma.user.deleteMany({ where: { email } });
    await app.close();
  });

  it('GET /routines tanpa token -> 401', async () => {
    await request(app.getHttpServer()).get('/routines').expect(401);
  });

  it('POST /auth/register -> 201 berisi accessToken', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password })
      .expect(201);

    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(email);
  });

  it('POST /auth/register email duplikat -> 409', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password })
      .expect(409);
  });

  it('POST /auth/login password salah -> 401', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'wrong-password' })
      .expect(401);
  });

  it('POST /auth/login kredensial benar -> 200 berisi accessToken', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    expect(res.body.accessToken).toEqual(expect.any(String));
    accessToken = res.body.accessToken;
  });

  it('POST /routines tanpa nama/fokus valid -> 400', async () => {
    await request(app.getHttpServer())
      .post('/routines')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ nama: '', fokus: '' })
      .expect(400);
  });

  it('POST /routines body valid + token -> 201', async () => {
    const res = await request(app.getHttpServer())
      .post('/routines')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        nama: routineNama,
        fokus: 'Latihan dada dan trisep',
        tingkat: 'menengah',
      })
      .expect(201);

    expect(res.body.id).toEqual(expect.any(String));
    expect(res.body.nama).toBe(routineNama);
    createdRoutineId = res.body.id;
  });

  it('GET /routines dengan token -> 200 dan memuat routine yang dibuat', async () => {
    const res = await request(app.getHttpServer())
      .get('/routines')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(
      res.body.some((r: { id: string }) => r.id === createdRoutineId),
    ).toBe(true);
  });

  it('PATCH /routines/:id menandai routine selesai', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/routines/${createdRoutineId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ selesai: true })
      .expect(200);

    expect(res.body.selesai).toBe(true);
  });

  it('DELETE /routines/:id -> 204', async () => {
    await request(app.getHttpServer())
      .delete(`/routines/${createdRoutineId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(204);
  });

  it('GET /routines/:id setelah dihapus -> 404', async () => {
    await request(app.getHttpServer())
      .get(`/routines/${createdRoutineId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);

    createdRoutineId = ''; 
  });
});