import { test, expect } from '@playwright/test';
import { login, loginOk } from '../support/ui';

test.describe('E2E · Login', () => {
  test('tela de login exibe credenciais de teste e formulário', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('login-screen')).toBeVisible();
    await expect(page.getByTestId('login-credentials-hint')).toContainText('qa@doutor-ie.com');
    await expect(page.getByTestId('app')).toBeHidden();
  });

  test('login válido abre o catálogo com o nome do usuário', async ({ page }) => {
    await loginOk(page);
    await expect(page.getByTestId('user-name')).toHaveText('Usuario QA');
    await expect(page.getByTestId('vehicle-card')).toHaveCount(8);
  });

  test('[negativo] campos vazios exibem erro e permanecem no login', async ({ page }) => {
    await login(page, '', '');
    await expect(page.getByTestId('login-error')).toHaveText('E-mail ou senha inválidos.');
    await expect(page.getByTestId('login-screen')).toBeVisible();
  });

  test('[negativo] e-mail inexistente exibe erro', async ({ page }) => {
    await login(page, 'naoexiste@doutor-ie.com', 'Teste123');
    await expect(page.getByTestId('login-error')).toBeVisible();
    await expect(page.getByTestId('app')).toBeHidden();
  });

  // BUG-01
  test('[BUG-01][negativo] senha errada deve exibir erro e não entrar', async ({ page }) => {
    await login(page, 'qa@doutor-ie.com', 'senha-errada');
    await expect(page.getByTestId('login-error')).toBeVisible();
    await expect(page.getByTestId('app')).toBeHidden();
  });

  test('logout retorna à tela de login', async ({ page }) => {
    await loginOk(page);
    await page.getByTestId('logout-btn').click();
    await expect(page.getByTestId('login-screen')).toBeVisible();
  });
});
