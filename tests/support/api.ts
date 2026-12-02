import { randomUUID } from 'node:crypto';

/** Session-Id único por teste: isola favoritos e revisões (dados ficam em memória). */
export const newSid = () => `qa-${randomUUID()}`;
export const sessionHeaders = (sid: string) => ({ 'X-Session-Id': sid });

export const VALID_CREDENTIALS = { email: 'qa@doutor-ie.com', password: 'Teste123' };

/** YYYY-MM-DD de hoje + N dias (local). */
export function isoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Revisão concluída 100% válida (RN01–RN05). Sobrescreva campos para testar partições. */
export function validRevision(overrides: Record<string, unknown> = {}) {
  return {
    status: 'completed',
    mileage: '50000',
    date: isoDate(-10),
    type: 'preventiva',
    oilChanged: false,
    oilType: '',
    oilQuantity: '',
    notes: '',
    ...overrides,
  };
}
