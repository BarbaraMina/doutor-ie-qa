import { expect, Page } from '@playwright/test';

export async function login(page: Page, email = 'qa@doutor-ie.com', password = 'Teste123') {
  await page.goto('/');
  await page.getByTestId('login-email').fill(email);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();
}

export async function loginOk(page: Page) {
  await login(page);
  await expect(page.getByTestId('app')).toBeVisible();
  await expect(page.getByTestId('vehicle-card').first()).toBeVisible();
}

/** Abre o manual do veículo pelo título (ex.: "Chevrolet Onix"). */
export async function openManual(page: Page, title: string) {
  const card = page.getByTestId('vehicle-card').filter({ hasText: title });
  await card.getByTestId('open-vehicle').click();
  await expect(page.getByTestId('detail-title')).toHaveText(title);
}

export async function openRevisionForm(page: Page, title = 'Chevrolet Onix') {
  await openManual(page, title);
  await page.getByTestId('start-review').click();
  await expect(page.getByTestId('revision-form')).toBeVisible();
}

export async function fillRevision(
  page: Page,
  f: { mileage?: string; date?: string; type?: string; oil?: { type?: string; qty?: string }; notes?: string }
) {
  if (f.mileage !== undefined) await page.getByTestId('revision-mileage').fill(f.mileage);
  if (f.date !== undefined) await page.getByTestId('revision-date').fill(f.date);
  if (f.type !== undefined) await page.getByTestId('revision-type').selectOption(f.type);
  if (f.oil) {
    await page.getByTestId('revision-oil-changed').check();
    if (f.oil.type !== undefined) await page.getByTestId('revision-oil-type').fill(f.oil.type);
    if (f.oil.qty !== undefined) await page.getByTestId('revision-oil-quantity').fill(f.oil.qty);
  }
  if (f.notes !== undefined) await page.getByTestId('revision-notes').fill(f.notes);
}
