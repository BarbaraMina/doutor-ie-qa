// Captura evidências REAIS contra o app em http://localhost:3000:
//  - evidencias/screenshots/*.png  (UI)
//  - evidencias/api/BUG-XX.md      (request/resposta reais da API)
// Uso: node support/capture-evidence.cjs   (app precisa estar rodando)
const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');

const BASE = 'http://localhost:3000';
const ROOT = path.join(__dirname, '..', '..', 'evidencias');
const SHOTS = path.join(ROOT, 'screenshots');
const APIDIR = path.join(ROOT, 'api');
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(APIDIR, { recursive: true });

const pad = (n) => String(n).padStart(2, '0');
const isoDate = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

// ---------------- API ----------------
const sid = () => 'evid-' + Math.random().toString(36).slice(2);
async function call(method, url, { headers = {}, body } = {}) {
  const res = await fetch(BASE + url, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  return { req: { method, url, headers, body }, status: res.status, text };
}
const fmt = (c) => {
  const hs = Object.entries(c.req.headers).map(([k, v]) => ` -H "${k}: ${v}"`).join('');
  const d = c.req.body ? ` -d '${JSON.stringify(c.req.body)}' -H "Content-Type: application/json"` : '';
  return `\`\`\`\n$ curl -i -X ${c.req.method} ${BASE}${c.req.url}${hs}${d}\nHTTP ${c.status}\n${c.text.length > 700 ? c.text.slice(0, 700) + '…' : c.text}\n\`\`\`\n`;
};
const rev = (o = {}) => ({ status: 'completed', mileage: '50000', date: isoDate(-10), type: 'preventiva', oilChanged: false, oilType: '', oilQuantity: '', notes: '', ...o });

async function captureApi() {
  const out = {};
  const w = (id, title, ...calls) => { out[id] = `# ${id} — ${title}\n\nCapturado em ${new Date().toISOString()} contra ${BASE}\n\n` + calls.map(fmt).join('\n'); };

  w('BUG-01', 'Login aceita qualquer senha',
    await call('POST', '/api/login', { body: { email: 'qa@doutor-ie.com', password: 'senha-errada' } }),
    await call('POST', '/api/login', { body: { email: 'qa@doutor-ie.com', password: ' Teste123 ' } }));

  w('BUG-02', 'API sem autenticação (nenhum token enviado)',
    await call('GET', '/api/favorites', { headers: { 'X-Session-Id': sid() } }),
    await call('GET', '/api/vehicles'));

  const h4 = { 'X-Session-Id': sid() };
  const done = JSON.parse((await call('POST', '/api/vehicles/3/revisions', { headers: h4, body: rev({ mileage: '111' }) })).text);
  const c1 = await call('POST', '/api/vehicles/3/revisions', { headers: h4, body: rev({ mileage: '111' }) });
  const c2 = await call('PUT', `/api/revisions/${done.id}`, { headers: h4, body: rev({ mileage: '222' }) });
  w('BUG-04', 'Revisão concluída pode ser editada (PUT retorna 200 e altera 111 → 222)', c1, c2);

  const h5 = { 'X-Session-Id': sid() };
  const done5 = JSON.parse((await call('POST', '/api/vehicles/3/revisions', { headers: h5, body: rev() })).text);
  const p5 = await call('PUT', `/api/revisions/${done5.id}`, { headers: h5, body: { ...rev(), status: 'draft' } });
  const g5 = await call('GET', '/api/vehicles/3/revisions', { headers: h5 });
  w('BUG-05', 'Revisão concluída volta para rascunho (PUT status=draft retorna 200)', { ...p5, req: { ...p5.req, url: `/api/revisions/${done5.id}` } }, g5);

  const h6 = { 'X-Session-Id': sid() };
  w('BUG-06', 'Quilometragem fora de 0–999999 é aceita',
    await call('POST', '/api/vehicles/1/revisions', { headers: h6, body: rev({ mileage: '-1' }) }),
    await call('POST', '/api/vehicles/1/revisions', { headers: h6, body: rev({ mileage: '1000000' }) }));
  w('BUG-07', 'Data futura é aceita',
    await call('POST', '/api/vehicles/1/revisions', { headers: h6, body: rev({ date: isoDate(5) }) }),
    await call('POST', '/api/vehicles/1/revisions', { headers: h6, body: rev({ date: '9999-01-01' }) }));
  w('BUG-08', 'Troca de óleo sem tipo/quantidade é aceita',
    await call('POST', '/api/vehicles/1/revisions', { headers: h6, body: rev({ oilChanged: true }) }));
  w('BUG-09', 'Observações com 301 caracteres são truncadas para 300 sem erro (resposta mostra notes truncado)',
    await call('POST', '/api/vehicles/1/revisions', { headers: h6, body: rev({ notes: 'x'.repeat(301) }) }));
  w('BUG-10', 'Paginação off-by-one',
    await call('GET', '/api/vehicles?page=1&limit=3'),
    await call('GET', '/api/vehicles?page=1&limit=8'),
    await call('GET', '/api/vehicles?page=1&limit=1'),
    await call('GET', '/api/vehicles'));
  const hf = { 'X-Session-Id': sid() };
  await call('POST', '/api/favorites', { headers: hf, body: { vehicleId: 1 } });
  w('BUG-14', 'Favorito duplicado',
    await call('POST', '/api/favorites', { headers: hf, body: { vehicleId: 1 } }),
    await call('GET', '/api/favorites', { headers: hf }));
  w('BUG-15', 'Favoritar inexistente / sem vehicleId é aceito',
    await call('POST', '/api/favorites', { headers: hf, body: { vehicleId: 999 } }),
    await call('POST', '/api/favorites', { headers: hf, body: {} }));
  w('BUG-17', 'Torque da vela 200 Nm (doc da API usa 25 Nm)', await call('GET', '/api/vehicles/1/specs'));
  w('BUG-18', 'Rota /api inexistente retorna 200', await call('GET', '/api/rota-que-nao-existe'));
  w('BUG-19', 'GET /api/login retorna 200', await call('GET', '/api/login'));
  w('BUG-20', 'Detalhe de veículo inexistente retorna 200 com {} (specs retorna 404)',
    await call('GET', '/api/vehicles/999'), await call('GET', '/api/vehicles/999/specs'));

  for (const [id, md] of Object.entries(out)) fs.writeFileSync(path.join(APIDIR, `${id}.md`), md);
  console.log('API evidences:', Object.keys(out).join(', '));
}

// ---------------- UI ----------------
async function captureUi() {
  const browser = await chromium.launch();
  const fresh = async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    return { ctx, page };
  };
  const login = async (page, pass = 'Teste123') => {
    await page.goto(BASE);
    await page.getByTestId('login-email').fill('qa@doutor-ie.com');
    await page.getByTestId('login-password').fill(pass);
    await page.getByTestId('login-submit').click();
  };
  const shot = (page, name, opts = {}) => page.screenshot({ path: path.join(SHOTS, name + '.png'), ...opts });
  const openOnix = async (page) => {
    await page.getByTestId('vehicle-card').filter({ hasText: 'Chevrolet Onix' }).getByTestId('open-vehicle').click();
    await page.getByTestId('detail-title').waitFor();
  };
  const form = async (page, f) => {
    if (f.mileage !== undefined) await page.getByTestId('revision-mileage').fill(f.mileage);
    if (f.date !== undefined) await page.getByTestId('revision-date').fill(f.date);
    if (f.type !== undefined) await page.getByTestId('revision-type').selectOption(f.type);
    if (f.oil) { await page.getByTestId('revision-oil-changed').check(); if (f.oil.type) await page.getByTestId('revision-oil-type').fill(f.oil.type); if (f.oil.qty) await page.getByTestId('revision-oil-quantity').fill(f.oil.qty); }
    if (f.notes !== undefined) await page.getByTestId('revision-notes').fill(f.notes);
  };
  const toRevision = async (page) => { await login(page); await page.getByTestId('vehicle-card').first().waitFor(); await openOnix(page); await page.getByTestId('start-review').click(); await page.getByTestId('revision-form').waitFor(); };

  // Fluxo feliz (referência)
  { const { ctx, page } = await fresh(); await login(page); await page.getByTestId('vehicle-card').first().waitFor();
    await shot(page, '00-fluxo-feliz-catalogo');
    await page.getByTestId('vehicle-card').filter({ hasText: 'Chevrolet Onix' }).getByTestId('favorite-btn').click();
    await page.waitForTimeout(300); await shot(page, '00-fluxo-feliz-favoritado'); await ctx.close(); }

  // BUG-01
  { const { ctx, page } = await fresh(); await login(page, 'SENHA-TOTALMENTE-ERRADA'); await page.getByTestId('vehicle-card').first().waitFor();
    await shot(page, 'BUG-01-login-senha-errada-entra'); await ctx.close(); }

  // BUG-03 e BUG-17
  { const { ctx, page } = await fresh(); await login(page); await page.getByTestId('vehicle-card').first().waitFor(); await openOnix(page);
    await shot(page, 'BUG-03-17-detalhe-tanque-4-4L-vela-200Nm', { fullPage: true }); await ctx.close(); }

  // BUG-11
  { const { ctx, page } = await fresh(); await login(page); await page.getByTestId('vehicle-card').first().waitFor();
    await page.getByTestId('search-input').fill('onix'); await page.waitForTimeout(300); await shot(page, 'BUG-11-busca-minuscula-sem-resultado'); await ctx.close(); }

  // BUG-16
  { const { ctx, page } = await fresh(); await login(page); await page.getByTestId('vehicle-card').first().waitFor();
    await page.getByTestId('search-input').fill('zzzzz'); await page.waitForTimeout(300); await shot(page, 'BUG-16-busca-sem-resultado-sem-mensagem'); await ctx.close(); }

  // BUG-12
  { const { ctx, page } = await fresh(); await login(page); await page.getByTestId('vehicle-card').first().waitFor();
    await page.getByTestId('sort-year').click(); await page.getByTestId('sort-year').click(); await page.waitForTimeout(300);
    await shot(page, 'BUG-12-ano-seta-cima-mostra-decrescente'); await ctx.close(); }

  // BUG-13
  { const { ctx, page } = await fresh(); await login(page); await page.getByTestId('vehicle-card').first().waitFor();
    const cards = page.getByTestId('vehicle-card');
    await cards.nth(0).getByTestId('favorite-btn').click(); await cards.nth(1).getByTestId('favorite-btn').click(); await page.waitForTimeout(300);
    await shot(page, 'BUG-13-a-dois-favoritos-contador-2');
    await cards.nth(0).getByTestId('favorite-btn').click(); await page.waitForTimeout(300);
    await shot(page, 'BUG-13-b-desfavoritou-um-contador-continua-2'); await ctx.close(); }

  // BUG-06 (km -1)
  { const { ctx, page } = await fresh(); await toRevision(page);
    await form(page, { mileage: '-1', date: isoDate(-1), type: 'preventiva' }); await page.getByTestId('complete-review').click(); await page.waitForTimeout(400);
    await shot(page, 'BUG-06-km-negativa-aceita', { fullPage: true }); await ctx.close(); }

  // BUG-07 (data futura)
  { const { ctx, page } = await fresh(); await toRevision(page);
    await form(page, { mileage: '100', date: isoDate(5), type: 'preventiva' }); await page.getByTestId('complete-review').click(); await page.waitForTimeout(400);
    await shot(page, 'BUG-07-data-futura-aceita', { fullPage: true }); await ctx.close(); }

  // BUG-08 (óleo sem tipo/qtd)
  { const { ctx, page } = await fresh(); await toRevision(page);
    await form(page, { mileage: '100', date: isoDate(-1), type: 'preventiva' }); await page.getByTestId('revision-oil-changed').check();
    await page.getByTestId('complete-review').click(); await page.waitForTimeout(400);
    await shot(page, 'BUG-08-oleo-sem-tipo-quantidade-aceito', { fullPage: true }); await ctx.close(); }

  // BUG-09 (notes 301)
  { const { ctx, page } = await fresh(); await toRevision(page);
    await form(page, { mileage: '100', date: isoDate(-1), type: 'preventiva', notes: 'n'.repeat(300) + 'FIM-PERDIDO' }); await page.getByTestId('complete-review').click(); await page.waitForTimeout(400);
    await shot(page, 'BUG-09-observacoes-truncadas-silenciosamente', { fullPage: true });
    const saved = (await page.locator('.revision-item-notes').first().textContent()) || '';
    fs.writeFileSync(path.join(APIDIR, 'BUG-09-ui-notes-length.txt'), `Enviado: 311 caracteres (300 'n' + 'FIM-PERDIDO'). Exibido no histórico: ${saved.length} caracteres. Contém "FIM-PERDIDO"? ${saved.includes('FIM-PERDIDO')}\n`);
    await ctx.close(); }

  // BUG-04 / BUG-05
  { const { ctx, page } = await fresh(); await toRevision(page);
    await form(page, { mileage: '111', date: isoDate(-1), type: 'preventiva' }); await page.getByTestId('complete-review').click(); await page.waitForTimeout(400);
    await shot(page, 'BUG-04-a-revisao-concluida-km-111', { fullPage: true });
    await page.getByTestId('edit-review').first().click(); await form(page, { mileage: '222' }); await page.getByTestId('complete-review').click(); await page.waitForTimeout(400);
    await shot(page, 'BUG-04-b-concluida-editada-km-222', { fullPage: true });
    await page.getByTestId('edit-review').first().click(); await page.getByTestId('save-draft').click(); await page.waitForTimeout(400);
    await shot(page, 'BUG-05-concluida-voltou-para-rascunho', { fullPage: true }); await ctx.close(); }

  await browser.close();
  console.log('UI screenshots:', fs.readdirSync(SHOTS).length);
}

(async () => { await captureApi(); await captureUi(); })().catch((e) => { console.error(e); process.exit(1); });
