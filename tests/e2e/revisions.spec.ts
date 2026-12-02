import { test, expect } from '@playwright/test';
import { loginOk, openRevisionForm, fillRevision } from '../support/ui';
import { isoDate } from '../support/api';

test.describe('E2E · Revisões (RN01–RN06 pela UI)', () => {
  test.beforeEach(async ({ page }) => {
    await loginOk(page);
    await openRevisionForm(page);
  });

  test('estado inicial: modo "Nova revisão" e histórico vazio', async ({ page }) => {
    await expect(page.getByTestId('revision-mode')).toHaveText('Nova revisão');
    await expect(page.getByTestId('revision-empty')).toBeVisible();
    await expect(page.getByTestId('revision-oil-fields')).toBeHidden();
  });

  test('marcar troca de óleo exibe os campos de óleo', async ({ page }) => {
    await page.getByTestId('revision-oil-changed').check();
    await expect(page.getByTestId('revision-oil-fields')).toBeVisible();
  });

  test('fluxo feliz: concluir revisão válida aparece no histórico como Concluída', async ({ page }) => {
    await fillRevision(page, { mileage: '45000', date: isoDate(-5), type: 'preventiva', oil: { type: '5W-30', qty: '3.5' }, notes: 'Troca de filtro' });
    await page.getByTestId('complete-review').click();

    const item = page.getByTestId('revision-item').first();
    await expect(item).toBeVisible();
    await expect(item.getByTestId('revision-status')).toContainText('Concluída');
    await expect(item.getByTestId('revision-item-type')).toHaveText('Preventiva');
    await expect(item).toContainText('45000 km');
    await expect(item).toContainText('5W-30');
    await expect(page.getByTestId('revision-empty')).toBeHidden();
  });

  test('rascunho incompleto é salvo e aparece como Rascunho', async ({ page }) => {
    await fillRevision(page, { mileage: '1000' });
    await page.getByTestId('save-draft').click();
    await expect(page.getByTestId('revision-item').first().getByTestId('revision-status')).toContainText('Rascunho');
  });

  test('[negativo] concluir com formulário vazio exibe erros de obrigatoriedade', async ({ page }) => {
    await page.getByTestId('complete-review').click();
    const err = page.getByTestId('revision-error');
    await expect(err).toBeVisible();
    await expect(err).toContainText('Quilometragem é obrigatória');
    await expect(err).toContainText('Data é obrigatória');
    await expect(err).toContainText('Tipo de revisão é obrigatório');
    await expect(page.getByTestId('revision-item')).toHaveCount(0);
  });

  test('[negativo][RN01] quilometragem decimal é rejeitada', async ({ page }) => {
    await fillRevision(page, { mileage: '10.5', date: isoDate(-1), type: 'corretiva' });
    await page.getByTestId('complete-review').click();
    await expect(page.getByTestId('revision-error')).toContainText('número inteiro');
  });

  test('[negativo][RN04] quantidade de óleo 10.5 L é rejeitada', async ({ page }) => {
    await fillRevision(page, { mileage: '100', date: isoDate(-1), type: 'inspecao', oil: { type: '5W-30', qty: '10.5' } });
    await page.getByTestId('complete-review').click();
    await expect(page.getByTestId('revision-error')).toContainText('Quantidade de óleo');
  });

  test('[RN06] histórico mostra a revisão mais recente primeiro', async ({ page }) => {
    for (const km of ['100', '200', '300']) {
      await fillRevision(page, { mileage: km, date: isoDate(-1), type: 'preventiva' });
      await page.getByTestId('complete-review').click();
      await expect(page.getByTestId('revision-item')).toHaveCount(['100', '200', '300'].indexOf(km) + 1);
    }
    const items = page.getByTestId('revision-item');
    await expect(items.nth(0)).toContainText('300 km');
    await expect(items.nth(1)).toContainText('200 km');
    await expect(items.nth(2)).toContainText('100 km');
  });

  test('[RN06] rascunho pode ser editado pela UI', async ({ page }) => {
    await fillRevision(page, { mileage: '1000' });
    await page.getByTestId('save-draft').click();
    await page.getByTestId('edit-review').first().click();
    await expect(page.getByTestId('revision-mode')).toContainText('Editando revisão');
    await fillRevision(page, { mileage: '2000' });
    await page.getByTestId('save-draft').click();
    await expect(page.getByTestId('revision-item').first()).toContainText('2000 km');
  });

  // BUG-07
  test('[BUG-07][RN02] data futura deve ser rejeitada', async ({ page }) => {
    await fillRevision(page, { mileage: '100', date: isoDate(5), type: 'preventiva' });
    await page.getByTestId('complete-review').click();
    await expect(page.getByTestId('revision-error')).toBeVisible();
    await expect(page.getByTestId('revision-item')).toHaveCount(0);
  });

  // BUG-06
  test('[BUG-06][RN01] quilometragem negativa deve ser rejeitada', async ({ page }) => {
    await fillRevision(page, { mileage: '-1', date: isoDate(-1), type: 'preventiva' });
    await page.getByTestId('complete-review').click();
    await expect(page.getByTestId('revision-error')).toBeVisible();
    await expect(page.getByTestId('revision-item')).toHaveCount(0);
  });

  // BUG-08
  test('[BUG-08][RN04] troca de óleo sem tipo/quantidade deve ser rejeitada', async ({ page }) => {
    await fillRevision(page, { mileage: '100', date: isoDate(-1), type: 'preventiva' });
    await page.getByTestId('revision-oil-changed').check();
    await page.getByTestId('complete-review').click();
    await expect(page.getByTestId('revision-error')).toBeVisible();
    await expect(page.getByTestId('revision-item')).toHaveCount(0);
  });

  // BUG-09
  test('[BUG-09][RN05] observações com 301 caracteres devem gerar erro, sem truncar', async ({ page }) => {
    await fillRevision(page, { mileage: '100', date: isoDate(-1), type: 'preventiva', notes: 'n'.repeat(301) });
    await page.getByTestId('complete-review').click();
    await expect(page.getByTestId('revision-error')).toBeVisible();
  });

  // BUG-04
  test('[BUG-04][RN06] revisão concluída não pode ser editada pela UI', async ({ page }) => {
    await fillRevision(page, { mileage: '111', date: isoDate(-1), type: 'preventiva' });
    await page.getByTestId('complete-review').click();
    await expect(page.getByTestId('revision-item')).toHaveCount(1);

    await page.getByTestId('edit-review').first().click();
    await fillRevision(page, { mileage: '222' });
    await page.getByTestId('complete-review').click();

    await expect(page.getByTestId('revision-item').first()).toContainText('111 km');
  });

  // BUG-05
  test('[BUG-05][RN06] revisão concluída não pode voltar para rascunho pela UI', async ({ page }) => {
    await fillRevision(page, { mileage: '111', date: isoDate(-1), type: 'preventiva' });
    await page.getByTestId('complete-review').click();
    await expect(page.getByTestId('revision-item')).toHaveCount(1);

    await page.getByTestId('edit-review').first().click();
    await page.getByTestId('save-draft').click();

    await expect(page.getByTestId('revision-item').first().getByTestId('revision-status')).toContainText('Concluída');
  });
});
