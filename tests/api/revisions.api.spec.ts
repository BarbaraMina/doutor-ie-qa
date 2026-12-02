import { test, expect, APIRequestContext } from '@playwright/test';
import { isoDate, newSid, sessionHeaders, validRevision } from '../support/api';

/**
 * Módulo de revisões — RN01 a RN06.
 * Cada teste afirma o comportamento CORRETO da especificação. Testes marcados
 * com [BUG-XX] falham hoje de propósito porque expõem um defeito plantado.
 */
const VEHICLE = 1;
let sid: string;
let h: Record<string, string>;

test.beforeEach(() => {
  sid = newSid();
  h = sessionHeaders(sid);
});

const create = (request: APIRequestContext, data: object, vehicle = VEHICLE) =>
  request.post(`/api/vehicles/${vehicle}/revisions`, { headers: h, data });

const expectAccepted = async (request: APIRequestContext, data: object) => {
  const res = await create(request, data);
  expect(res.status(), await res.text()).toBe(201);
  return res.json();
};
const expectRejected = async (request: APIRequestContext, data: object) => {
  const res = await create(request, data);
  expect(res.status(), `deveria rejeitar: ${await res.text()}`).toBe(400);
  expect((await res.json()).errors?.length).toBeGreaterThan(0);
};

test.describe('Revisões · fluxo básico', () => {
  test('cria revisão concluída válida e ela aparece no histórico', async ({ request }) => {
    const rev = await expectAccepted(request, validRevision());
    expect(rev).toMatchObject({ status: 'completed', mileage: 50000, type: 'preventiva', vehicleId: VEHICLE });
    const list = await (await request.get(`/api/vehicles/${VEHICLE}/revisions`, { headers: h })).json();
    expect(list.data.map((r: any) => r.id)).toContain(rev.id);
  });

  test('revisão em veículo inexistente retorna 404', async ({ request }) => {
    const res = await create(request, validRevision(), 999);
    expect(res.status()).toBe(404);
  });

  test('concluir sem nenhum campo retorna 400 com 3 erros obrigatórios', async ({ request }) => {
    const res = await create(request, { status: 'completed' });
    expect(res.status()).toBe(400);
    expect((await res.json()).errors).toHaveLength(3);
  });
});

test.describe('RN01 · Quilometragem (inteiro 0–999999, obrigatória)', () => {
  for (const mileage of ['0', '1', '999998', '999999', '50000.0']) {
    test(`aceita valor válido/limite: ${mileage}`, async ({ request }) => {
      await expectAccepted(request, validRevision({ mileage }));
    });
  }
  for (const mileage of ['1.5', 'abc', '0.1']) {
    test(`rejeita não inteiro: ${mileage}`, async ({ request }) => {
      await expectRejected(request, validRevision({ mileage }));
    });
  }
  test('rejeita ausente ao concluir', async ({ request }) => {
    await expectRejected(request, validRevision({ mileage: '' }));
  });
  test('[BUG-06] rejeita abaixo do mínimo: -1', async ({ request }) => {
    await expectRejected(request, validRevision({ mileage: '-1' }));
  });
  test('[BUG-06] rejeita acima do máximo: 1000000', async ({ request }) => {
    await expectRejected(request, validRevision({ mileage: '1000000' }));
  });
});

test.describe('RN02 · Data (obrigatória, nunca no futuro)', () => {
  test('aceita data passada', async ({ request }) => {
    await expectAccepted(request, validRevision({ date: isoDate(-1) }));
  });
  test('aceita data de hoje (limite)', async ({ request }) => {
    await expectAccepted(request, validRevision({ date: isoDate(0) }));
  });
  test('rejeita ausente ao concluir', async ({ request }) => {
    await expectRejected(request, validRevision({ date: '' }));
  });
  test('rejeita data malformada', async ({ request }) => {
    await expectRejected(request, validRevision({ date: 'not-a-date' }));
  });
  test('[BUG-07] rejeita amanhã (limite superior)', async ({ request }) => {
    await expectRejected(request, validRevision({ date: isoDate(1) }));
  });
  test('[BUG-07] rejeita data muito distante: 9999-01-01', async ({ request }) => {
    await expectRejected(request, validRevision({ date: '9999-01-01' }));
  });
});

test.describe('RN03 · Tipo (preventiva | corretiva | inspecao)', () => {
  for (const type of ['preventiva', 'corretiva', 'inspecao']) {
    test(`aceita ${type}`, async ({ request }) => {
      await expectAccepted(request, validRevision({ type }));
    });
  }
  for (const type of ['xpto', 'INSPECAO', '']) {
    test(`rejeita ao concluir: "${type}"`, async ({ request }) => {
      await expectRejected(request, validRevision({ type }));
    });
  }
});

test.describe('RN04 · Troca de óleo (tipo e quantidade >0 e ≤10 L)', () => {
  const oil = (oilQuantity: string, oilType = '5W-30') =>
    validRevision({ oilChanged: true, oilType, oilQuantity });

  for (const qty of ['0.1', '3.5', '10']) {
    test(`aceita quantidade válida/limite: ${qty} L`, async ({ request }) => {
      await expectAccepted(request, oil(qty));
    });
  }
  for (const qty of ['0', '-3', '10.1', '10.5']) {
    test(`rejeita quantidade fora da faixa: ${qty} L`, async ({ request }) => {
      await expectRejected(request, oil(qty));
    });
  }
  test('sem troca de óleo, tipo/quantidade não são exigidos', async ({ request }) => {
    await expectAccepted(request, validRevision({ oilChanged: false }));
  });
  test('[BUG-08] oilChanged=true sem tipo nem quantidade deve ser rejeitado', async ({ request }) => {
    await expectRejected(request, validRevision({ oilChanged: true, oilType: '', oilQuantity: '' }));
  });
  test('[BUG-08] oilChanged=true com quantidade mas sem tipo deve ser rejeitado', async ({ request }) => {
    await expectRejected(request, oil('3', ''));
  });
  test('[BUG-08] oilChanged=true com tipo mas sem quantidade deve ser rejeitado', async ({ request }) => {
    await expectRejected(request, validRevision({ oilChanged: true, oilType: '5W-30', oilQuantity: '' }));
  });
});

test.describe('RN05 · Observações (opcional, máx. 300, sem truncamento silencioso)', () => {
  test('aceita vazio', async ({ request }) => {
    await expectAccepted(request, validRevision({ notes: '' }));
  });
  test('aceita exatamente 300 caracteres e preserva o texto', async ({ request }) => {
    const notes = 'a'.repeat(300);
    const rev = await expectAccepted(request, validRevision({ notes }));
    expect(rev.notes).toBe(notes);
  });
  test('[BUG-09] 301 caracteres deve gerar validação (400), não truncar', async ({ request }) => {
    const res = await create(request, validRevision({ notes: 'x'.repeat(301) }));
    const body = await res.json();
    expect(res.status(), `status ${res.status()}; notes salvo com ${body.notes?.length} chars`).toBe(400);
  });
});

test.describe('RN06 · Estados e histórico', () => {
  test('rascunho totalmente vazio é aceito', async ({ request }) => {
    const rev = await expectAccepted(request, { status: 'draft' });
    expect(rev.status).toBe('draft');
  });

  test('rascunho incompleto é aceito (pode estar incompleto)', async ({ request }) => {
    await expectAccepted(request, { status: 'draft', mileage: '123' });
  });

  test('rascunho pode ser editado (PUT 200)', async ({ request }) => {
    const draft = await expectAccepted(request, { status: 'draft' });
    const res = await request.put(`/api/revisions/${draft.id}`, { headers: h, data: { status: 'draft', mileage: '777' } });
    expect(res.status()).toBe(200);
    expect((await res.json()).mileage).toBe(777);
  });

  test('rascunho pode ser concluído quando cumpre RN01–RN05', async ({ request }) => {
    const draft = await expectAccepted(request, { status: 'draft' });
    const res = await request.put(`/api/revisions/${draft.id}`, { headers: h, data: validRevision() });
    expect(res.status()).toBe(200);
    expect((await res.json()).status).toBe('completed');
  });

  test('rascunho NÃO pode ser concluído se incompleto (PUT → 400)', async ({ request }) => {
    const draft = await expectAccepted(request, { status: 'draft' });
    const res = await request.put(`/api/revisions/${draft.id}`, { headers: h, data: { status: 'completed' } });
    expect(res.status()).toBe(400);
  });

  test('PUT em revisão inexistente retorna 404', async ({ request }) => {
    const res = await request.put('/api/revisions/999999', { headers: h, data: validRevision() });
    expect(res.status()).toBe(404);
  });

  test('histórico exibe as mais recentes primeiro', async ({ request }) => {
    const ids: number[] = [];
    for (const mileage of ['100', '200', '300']) ids.push((await expectAccepted(request, validRevision({ mileage }))).id);
    const list = await (await request.get(`/api/vehicles/${VEHICLE}/revisions`, { headers: h })).json();
    expect(list.data.map((r: any) => r.id)).toEqual([...ids].reverse());
  });

  test('histórico é isolado por X-Session-Id', async ({ request }) => {
    await expectAccepted(request, validRevision());
    const other = await (await request.get(`/api/vehicles/${VEHICLE}/revisions`, { headers: sessionHeaders(newSid()) })).json();
    expect(other.data).toHaveLength(0);
  });

  test('[BUG-04] revisão concluída não pode ser editada (PUT → 4xx)', async ({ request }) => {
    const done = await expectAccepted(request, validRevision({ mileage: '111' }));
    const res = await request.put(`/api/revisions/${done.id}`, { headers: h, data: validRevision({ mileage: '222' }) });
    const after = await (await request.get(`/api/vehicles/${VEHICLE}/revisions`, { headers: h })).json();
    const stored = after.data.find((r: any) => r.id === done.id);
    expect(res.status(), `PUT retornou ${res.status()} e quilometragem ficou ${stored.mileage}`).toBeGreaterThanOrEqual(400);
    expect(stored.mileage).toBe(111);
  });

  test('[BUG-05] revisão concluída não pode voltar para rascunho', async ({ request }) => {
    const done = await expectAccepted(request, validRevision());
    const res = await request.put(`/api/revisions/${done.id}`, { headers: h, data: { ...validRevision(), status: 'draft' } });
    const after = await (await request.get(`/api/vehicles/${VEHICLE}/revisions`, { headers: h })).json();
    const stored = after.data.find((r: any) => r.id === done.id);
    expect(res.status(), `PUT retornou ${res.status()} e status ficou "${stored.status}"`).toBeGreaterThanOrEqual(400);
    expect(stored.status).toBe('completed');
  });
});
