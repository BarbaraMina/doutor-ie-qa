import { test, expect } from '@playwright/test';
import { loginOk, openManual } from '../support/ui';

test.describe('E2E · Fluxo feliz', () => {
  test('login → abrir manual → favoritar → ver em Favoritos', async ({ page }) => {
    await loginOk(page);

    await openManual(page, 'Chevrolet Onix');
    await expect(page.getByTestId('spec-brake-fluid')).toHaveText('DOT 4');
    await expect(page.getByTestId('spec-oil-type')).toContainText('5W-30');
    await expect(page.getByTestId('electrical-table')).toContainText('Faróis baixos');
    await page.getByTestId('detail-back').click();

    const card = page.getByTestId('vehicle-card').filter({ hasText: 'Chevrolet Onix' });
    await card.getByTestId('favorite-btn').click();
    await expect(card.getByTestId('favorite-btn')).toHaveText('★');
    await expect(page.getByTestId('favorites-count')).toHaveText('1');

    await page.getByTestId('nav-favorites').click();
    await expect(page.getByTestId('favorites-grid').getByTestId('vehicle-card')).toHaveCount(1);
    await expect(page.getByTestId('favorites-grid')).toContainText('Chevrolet Onix');
  });
});

test.describe('E2E · Catálogo (busca e ordenação)', () => {
  test.beforeEach(async ({ page }) => loginOk(page));

  test('busca por termo existente filtra o catálogo', async ({ page }) => {
    await page.getByTestId('search-input').fill('Onix');
    await expect(page.getByTestId('vehicle-card')).toHaveCount(1);
    await expect(page.getByTestId('vehicle-title')).toHaveText('Chevrolet Onix');
  });

  test('[negativo] busca sem resultado esvazia o grid', async ({ page }) => {
    await page.getByTestId('search-input').fill('zzzzz');
    await expect(page.getByTestId('vehicle-card')).toHaveCount(0);
  });

  // BUG-16
  test('[BUG-16][negativo] busca sem resultado deve exibir "Nenhum veículo encontrado"', async ({ page }) => {
    await page.getByTestId('search-input').fill('zzzzz');
    await expect(page.getByTestId('empty-state')).toBeVisible();
  });

  // BUG-11
  test('[BUG-11] busca deve ignorar maiúsculas/minúsculas ("onix" acha "Onix")', async ({ page }) => {
    await page.getByTestId('search-input').fill('onix');
    await expect(page.getByTestId('vehicle-card')).toHaveCount(1);
  });

  // BUG-12
  test('[BUG-12] "Ano ↑" deve ordenar do mais antigo ao mais novo', async ({ page }) => {
    const years = async () =>
      (await page.locator('[data-testid="vehicle-card"] .meta').allTextContents()).map((t) => parseInt(t, 10));
    await page.getByTestId('sort-year').click(); // 1º clique alterna sortAsc true→false: rótulo "Ano ↓"
    await page.getByTestId('sort-year').click(); // 2º clique volta a "Ano ↑"
    await expect(page.getByTestId('sort-year')).toHaveText('Ano ↑');
    const list = await years();
    expect(list).toEqual([...list].sort((a, b) => a - b));
  });

  test('"Ano ↓" ordena do mais novo ao mais antigo', async ({ page }) => {
    await page.getByTestId('sort-year').click();
    await expect(page.getByTestId('sort-year')).toHaveText('Ano ↓');
    const list = (await page.locator('[data-testid="vehicle-card"] .meta').allTextContents()).map((t) => parseInt(t, 10));
    expect(list).toEqual([...list].sort((a, b) => b - a));
  });
});

test.describe('E2E · Favoritos (contador)', () => {
  test.beforeEach(async ({ page }) => loginOk(page));

  // BUG-13
  test('[BUG-13] contador deve decrementar ao desfavoritar pelo catálogo', async ({ page }) => {
    const cards = page.getByTestId('vehicle-card');
    await cards.nth(0).getByTestId('favorite-btn').click();
    await cards.nth(1).getByTestId('favorite-btn').click();
    await expect(page.getByTestId('favorites-count')).toHaveText('2');
    await cards.nth(0).getByTestId('favorite-btn').click(); // desfavorita
    await expect(cards.nth(0).getByTestId('favorite-btn')).toHaveText('☆');
    await expect(page.getByTestId('favorites-count')).toHaveText('1');
  });

  // BUG-13 (variante tela de favoritos)
  test('[BUG-13] contador deve decrementar ao remover pela tela de Favoritos', async ({ page }) => {
    await page.getByTestId('vehicle-card').first().getByTestId('favorite-btn').click();
    await expect(page.getByTestId('favorites-count')).toHaveText('1');
    await page.getByTestId('nav-favorites').click();
    await page.getByTestId('favorites-grid').getByTestId('favorite-btn').click();
    await expect(page.getByTestId('favorites-empty')).toBeVisible();
    await expect(page.getByTestId('favorites-count')).toHaveText('0');
  });
});

test.describe('E2E · Detalhe do manual (dados técnicos)', () => {
  // BUG-03
  test('[BUG-03] capacidade do tanque do Onix deve exibir 44 L', async ({ page }) => {
    await loginOk(page);
    await openManual(page, 'Chevrolet Onix');
    await expect(page.getByTestId('spec-fuel-tank')).toHaveText('44 L');
  });

  // BUG-17 (visível na tela)
  test('[BUG-17] torque da vela do Onix deve ser plausível (≈25 Nm)', async ({ page }) => {
    await loginOk(page);
    await openManual(page, 'Chevrolet Onix');
    const nm = parseInt((await page.getByTestId('spec-spark-torque').textContent()) ?? '0', 10);
    expect(nm).toBeGreaterThanOrEqual(15);
    expect(nm).toBeLessThanOrEqual(40);
  });
});
