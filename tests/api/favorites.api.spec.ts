import { test, expect } from '@playwright/test';
import { newSid, sessionHeaders } from '../support/api';

test.describe('API · Favoritos', () => {
  test('lista vazia inicialmente e contrato {count,data}', async ({ request }) => {
    const res = await request.get('/api/favorites', { headers: sessionHeaders(newSid()) });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ count: 0, data: [] });
  });

  test('adicionar veículo válido retorna 201 e aparece na lista', async ({ request }) => {
    const h = sessionHeaders(newSid());
    const add = await request.post('/api/favorites', { headers: h, data: { vehicleId: 1 } });
    expect(add.status()).toBe(201);
    const list = await (await request.get('/api/favorites', { headers: h })).json();
    expect(list.count).toBe(1);
    expect(list.data[0].id).toBe(1);
  });

  test('favoritos são isolados por X-Session-Id', async ({ request }) => {
    await request.post('/api/favorites', { headers: sessionHeaders(newSid()), data: { vehicleId: 2 } });
    const other = await (await request.get('/api/favorites', { headers: sessionHeaders(newSid()) })).json();
    expect(other.count).toBe(0);
  });

  test('remover favorito existente reduz a contagem', async ({ request }) => {
    const h = sessionHeaders(newSid());
    await request.post('/api/favorites', { headers: h, data: { vehicleId: 3 } });
    const del = await request.delete('/api/favorites/3', { headers: h });
    expect(del.status()).toBe(200);
    expect((await (await request.get('/api/favorites', { headers: h })).json()).count).toBe(0);
  });

  // BUG-14
  test('[BUG-14] favoritar o mesmo veículo 2x não deve duplicar', async ({ request }) => {
    const h = sessionHeaders(newSid());
    await request.post('/api/favorites', { headers: h, data: { vehicleId: 1 } });
    await request.post('/api/favorites', { headers: h, data: { vehicleId: 1 } });
    const list = await (await request.get('/api/favorites', { headers: h })).json();
    expect(list.data.map((v: any) => v.id)).toEqual([1]);
  });

  // BUG-15
  test('[BUG-15] vehicleId inexistente deve ser rejeitado (4xx)', async ({ request }) => {
    const res = await request.post('/api/favorites', { headers: sessionHeaders(newSid()), data: { vehicleId: 999 } });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
  });

  test('[BUG-15] body sem vehicleId deve ser rejeitado (4xx)', async ({ request }) => {
    const res = await request.post('/api/favorites', { headers: sessionHeaders(newSid()), data: {} });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
  });
});
