import { test, expect } from '@playwright/test';
import { VALID_CREDENTIALS, newSid, sessionHeaders } from '../support/api';

test.describe('API · Autenticação', () => {
  test('login válido retorna 200 e contrato {token,name,email}', async ({ request }) => {
    const res = await request.post('/api/login', { data: VALID_CREDENTIALS });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ name: 'Usuario QA', email: VALID_CREDENTIALS.email });
    expect(typeof body.token).toBe('string');
  });

  test('login sem campos retorna 401', async ({ request }) => {
    const res = await request.post('/api/login', { data: {} });
    expect(res.status()).toBe(401);
    expect(await res.json()).toHaveProperty('error');
  });

  test('e-mail desconhecido retorna 401', async ({ request }) => {
    const res = await request.post('/api/login', { data: { email: 'x@y.com', password: 'Teste123' } });
    expect(res.status()).toBe(401);
  });

  // BUG-01
  test('[BUG-01] senha errada deve retornar 401', async ({ request }) => {
    const res = await request.post('/api/login', {
      data: { email: VALID_CREDENTIALS.email, password: 'senha-errada' },
    });
    expect(res.status(), 'Esperado 401; a API autentica com qualquer senha').toBe(401);
  });

  // BUG-02
  test('[BUG-02] endpoint de dados deve exigir autenticação (sem token → 401)', async ({ request }) => {
    const res = await request.get('/api/favorites', { headers: sessionHeaders(newSid()) });
    expect(res.status(), 'Esperado 401 sem Authorization; a API é aberta').toBe(401);
  });
});
