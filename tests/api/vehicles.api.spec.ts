import { test, expect } from '@playwright/test';

test.describe('API · Veículos', () => {
  test('GET /api/vehicles retorna contrato {total,data} com 8 veículos', async ({ request }) => {
    const res = await request.get('/api/vehicles');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.total).toBe(8);
    expect(body.data).toHaveLength(8);
    expect(body.data[0]).toEqual(
      expect.objectContaining({ id: 1, brand: expect.any(String), model: expect.any(String), year: expect.any(Number) })
    );
  });

  test('GET /api/vehicles/:id retorna detalhe com specs e electrical', async ({ request }) => {
    const res = await request.get('/api/vehicles/1');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('specs');
    expect(body.electrical.length).toBeGreaterThan(0);
  });

  test('specs de veículo inexistente retorna 404', async ({ request }) => {
    expect((await request.get('/api/vehicles/999/specs')).status()).toBe(404);
  });

  // BUG-20 (descoberto durante a automação; não estava no plano inicial)
  test('[BUG-20] detalhe de veículo inexistente deve retornar 404 (não 200 com {})', async ({ request }) => {
    const res = await request.get('/api/vehicles/999');
    expect(res.status(), `retornou ${res.status()} com corpo ${await res.text()}`).toBe(404);
  });

  test('page inexistente retorna lista vazia', async ({ request }) => {
    const body = await (await request.get('/api/vehicles?page=999&limit=3')).json();
    expect(body.data).toHaveLength(0);
  });

  // BUG-10
  test('[BUG-10] paginação: page=1&limit=3 deve retornar ids 1,2,3', async ({ request }) => {
    const body = await (await request.get('/api/vehicles?page=1&limit=3')).json();
    expect(body.data.map((v: any) => v.id)).toEqual([1, 2, 3]);
  });

  test('[BUG-10] paginação: page=2&limit=3 deve retornar ids 4,5,6', async ({ request }) => {
    const body = await (await request.get('/api/vehicles?page=2&limit=3')).json();
    expect(body.data.map((v: any) => v.id)).toEqual([4, 5, 6]);
  });

  // BUG-17
  test('[BUG-17] torque da vela do Onix deve ser plausível (~25 Nm, doc da API)', async ({ request }) => {
    const specs = await (await request.get('/api/vehicles/1/specs')).json();
    expect(specs.sparkPlugTorqueNm).toBeGreaterThanOrEqual(15);
    expect(specs.sparkPlugTorqueNm).toBeLessThanOrEqual(40);
  });

  // BUG-18
  test('[BUG-18] rota /api inexistente deve retornar 404', async ({ request }) => {
    expect((await request.get('/api/rota-que-nao-existe')).status()).toBe(404);
  });

  // BUG-19
  test('[BUG-19] GET /api/login (método incorreto) não deve retornar 200', async ({ request }) => {
    expect((await request.get('/api/login')).status()).not.toBe(200);
  });
});
