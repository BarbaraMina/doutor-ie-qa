# Doutor-IE — Teste Técnico de QA

Automação **Playwright (TypeScript)** + relatório de bugs do sandbox Doutor-IE (manuais técnicos de veículos).

| Arquivo / pasta | Conteúdo |
|---|---|
| `RELATORIO-DE-BUGS.md` | 20 bugs reproduzidos, formato da banca, com evidências |
| `tests/` | Suíte Playwright (`api/` e `e2e/`) + helpers (`support/`) |
| `evidencias/` | Screenshots, requests/respostas de API, logs e resultados da execução |
| `DIARIO-DE-IA.md` | Como a IA foi usada no desafio, onde errou e como foi corrigida |

## Dependências

- **Windows 10/11** (o executável fornecido é `Doutor-IE-QA-test-win-x64.exe`; para Linux/macOS use o binário correspondente)
- **Node.js 18+** (testado com Node 24.15 / npm 11) — só para os testes; o app em si não precisa de Node
- Playwright `@playwright/test` 1.65.2 + Chromium (instalados pelos comandos abaixo)

## Instalação

```powershell
cd tests
npm install
npx playwright install chromium
```

## Executando

1. **Suba o app** (mantenha a janela/processo aberto) e confirme que responde em `http://localhost:3000`:

   ```powershell
   Start-Process .\Doutor-IE-QA-test-win-x64.exe
   ```

   Os dados ficam **em memória**. Para rodar do zero, feche o processo e abra de novo. Os testes não dependem de estado limpo (cada teste usa um `X-Session-Id` próprio e a UI usa um contexto de navegador novo), mas as evidências ficam mais claras num app recém-iniciado.

2. **Rode a suíte** (a partir de `tests/`):

   ```powershell
   npm test                 # tudo (API + E2E), ~2 min
   npm run test:api         # só API (~15 s)
   npm run test:e2e         # só UI (~1,5 min; as falhas esperam 5 s de timeout)
   npx playwright test --grep "BUG-04"      # um bug específico
   npx playwright test --grep-invert "BUG-" # só os testes que NÃO expõem bugs (todos passam)
   npx playwright show-report ../evidencias/playwright-report
   ```

3. **Recapture as evidências** (opcional):

   ```powershell
   node support\capture-evidence.cjs   # recaptura screenshots e requests/respostas reais em evidencias/
   ```

   > `capture-evidence.cjs` cria revisões/favoritos no app em execução (sessões isoladas). Não altera o app.

## Organização dos testes

```
tests/
├── playwright.config.ts          # baseURL, projetos api/e2e, reporters (list, html, json), workers=1
├── api/
│   ├── auth.api.spec.ts          # login (contrato, 401), BUG-01, BUG-02
│   ├── vehicles.api.spec.ts      # contrato, 404, paginação (BUG-10), specs (BUG-17), BUG-18/19/20
│   ├── favorites.api.spec.ts     # fluxo, isolamento por sessão, BUG-14, BUG-15
│   └── revisions.api.spec.ts     # RN01–RN06 com valores-limite e transição de estados
├── e2e/
│   ├── auth.spec.ts              # login válido/inválido/logout, BUG-01
│   ├── catalog-favorites.spec.ts # fluxo feliz (login→manual→favoritar), busca, ordenação, contador, tanque/torque
│   └── revisions.spec.ts         # RN01–RN06 pela UI, BUG-04..09
└── support/
    ├── api.ts, ui.ts             # helpers (session-id, payload válido, login, preenchimento do formulário)
    ├── summarize.cjs             # resumo da execução
    └── capture-evidence.cjs      # screenshots + requests/respostas reais
```

Técnicas usadas (Parte 3): **valores-limite** (RN01: −1, 0, 1, 999998, 999999, 1000000; RN02: ontem/hoje/amanhã; RN04: 0, 0.1, 10, 10.1; RN05: 300 e 301 caracteres), **partição de equivalência** (tipos válidos/ inválidos, óleo marcado/não marcado, tipo/quantidade ausentes) e **transição de estados** (draft→draft, draft→completed, completed→edit, completed→draft).

## Como interpretar os resultados

**Convenção central:** cada teste afirma o comportamento **correto** segundo o enunciado. Os bugs são plantados, então testes cujo nome contém `[BUG-XX]` **falham de propósito** — o *esperado × recebido* da mensagem de erro é a demonstração do defeito, e o `XX` remete ao item em `RELATORIO-DE-BUGS.md`. Testes sem a tag documentam o que funciona hoje e devem passar (serviriam de regressão).

Última execução registrada (`evidencias/playwright-report/index.html`):

| | Testes | Aprovados | Reprovados |
|---|---:|---:|---:|
| API | 72 | 51 | 21 |
| E2E (Chromium) | 32 | 18 | 14 |
| **Total** | **104** | **69** | **35** |

As 35 reprovações correspondem a **20 bugs distintos** (BUG-01 a BUG-20, todos expostos por ao menos um teste), e **nenhuma falha é inesperada** (sem tag de bug). Se aparecer falha **sem** `[BUG-`, trate como problema da automação, do ambiente (app fora do ar, porta ocupada) ou um bug novo.

Onde olhar:

- `evidencias/playwright-report/index.html` — relatório HTML com esperado × obtido, screenshots e traces dos testes que falham
- `evidencias/resultados/results.json` — saída bruta do reporter JSON do Playwright
- `evidencias/screenshots/` — prints dos bugs de UI capturados de forma controlada
- `evidencias/api/BUG-XX.md` — comando `curl` equivalente + resposta real
- `evidencias/logs/` — saída completa da execução, da captura e do app

## Problemas comuns

- `ECONNREFUSED localhost:3000`: o executável não está rodando.
- Porta 3000 ocupada: finalize processos antigos do Doutor-IE (`Get-Process Doutor*`) antes de iniciar de novo.
- SmartScreen: *Mais informações → Executar assim mesmo* (app não assinado).
- Os testes `[BUG-…]` de UI demoram por causa do timeout de 5 s do `expect`; é esperado.
