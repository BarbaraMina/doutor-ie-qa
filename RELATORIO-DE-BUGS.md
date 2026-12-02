# Relatório de Bugs — Doutor-IE (build QA sandbox)

- Ambiente: `Doutor-IE-QA-test-win-x64.exe` em `http://localhost:3000`, Windows 11, Chromium (Playwright 1.x), executável reiniciado antes da execução (dados em memória limpos).
- Método: leitura do front-end servido (`app.js`/`index.html`), exploração manual da API com `curl`, depois automação Playwright (`tests/`). **Todos os 20 bugs abaixo foram reproduzidos** contra o app em execução; cada um tem teste automatizado que falha de propósito (tag `[BUG-XX]` no nome) e evidência em `evidencias/`.
- Resultado da suíte: **104 testes → 69 aprovados, 35 reprovados** (todas as 35 falhas são testes `[BUG-XX]`; 0 falhas inesperadas). Detalhes no relatório HTML do Playwright (`evidencias/playwright-report/index.html`).
- Convenção de evidências: `evidencias/screenshots/` (UI), `evidencias/api/BUG-XX.md` (request/resposta reais capturados por `tests/support/capture-evidence.cjs`), `evidencias/logs/`.

## Resumo

| ID | Severidade | Área | Resumo | Teste que expõe |
|---|---|---|---|---|
| BUG-01 | Crítica | Auth | Login aceita qualquer senha | `api/auth` · `e2e/auth` |
| BUG-04 | Crítica | RN06 | Revisão concluída pode ser editada | `api/revisions` · `e2e/revisions` |
| BUG-05 | Crítica | RN06 | Revisão concluída volta para rascunho | `api/revisions` · `e2e/revisions` |
| BUG-02 | Alta | Auth | Nenhum endpoint exige autenticação | `api/auth` |
| BUG-03 | Alta | UI | Capacidade do tanque exibida ÷10 | `e2e/catalog-favorites` |
| BUG-06 | Alta | RN01 | Quilometragem fora de 0–999999 aceita | `api/revisions` · `e2e/revisions` |
| BUG-07 | Alta | RN02 | Data futura aceita | `api/revisions` · `e2e/revisions` |
| BUG-08 | Alta | RN04 | Troca de óleo sem tipo/quantidade aceita | `api/revisions` · `e2e/revisions` |
| BUG-09 | Alta | RN05 | Observações >300 truncadas em silêncio | `api/revisions` · `e2e/revisions` |
| BUG-10 | Alta | API | Paginação off-by-one | `api/vehicles` |
| BUG-11 | Média | UI | Busca diferencia maiúsculas/minúsculas | `e2e/catalog-favorites` |
| BUG-12 | Média | UI | "Ano ↑" nunca ordena crescente | `e2e/catalog-favorites` |
| BUG-13 | Média | UI | Contador de favoritos não decrementa | `e2e/catalog-favorites` |
| BUG-14 | Média | API | Favorito duplicado permitido | `api/favorites` |
| BUG-15 | Média | API | Favoritar inexistente/sem `vehicleId` retorna 201 | `api/favorites` |
| BUG-16 | Média | UI | Busca sem resultado não mostra mensagem | `e2e/catalog-favorites` |
| BUG-17 | Média | Dados | Torque da vela = 200 Nm (irreal) | `api/vehicles` · `e2e/catalog-favorites` |
| BUG-20 | Média | API | Detalhe de veículo inexistente → 200 `{}` | `api/vehicles` |
| BUG-18 | Baixa | API | Rota `/api/*` inexistente → 200 | `api/vehicles` |
| BUG-19 | Baixa | API | `GET /api/login` → 200 | `api/vehicles` |

---

### [BUG-01] Login aceita qualquer senha
- Severidade: Crítica
- Onde: `POST /api/login` / tela de login
- Passos para reproduzir:
  1. Abrir `http://localhost:3000`.
  2. E-mail `qa@doutor-ie.com`, senha `SENHA-TOTALMENTE-ERRADA`, clicar **Entrar**.
  3. (API) `curl -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email":"qa@doutor-ie.com","password":"senha-errada"}'`
- Resultado esperado: HTTP 401 e mensagem "E-mail ou senha inválidos." na tela.
- Resultado obtido: HTTP 200 com `{"token":"session-token-1",...}`; o usuário entra no catálogo. Também aceita `" Teste123 "` (com espaços). Só o e-mail é validado (e é case-sensitive: `QA@DOUTOR-IE.COM` → 401). O token é estático.
- Evidência: `evidencias/screenshots/BUG-01-login-senha-errada-entra.png`, `evidencias/api/BUG-01.md`. Testes: `[BUG-01] senha errada deve retornar 401` (api) e `[BUG-01][negativo] senha errada deve exibir erro…` (e2e).

### [BUG-04] Revisão concluída pode ser editada
- Severidade: Crítica
- Onde: `PUT /api/revisions/:id` / botão "Editar" do histórico (RN06)
- Passos para reproduzir:
  1. Abrir manual do Onix → **Realizar revisão**; preencher km `111`, data passada, tipo Preventiva; **Concluir revisão**.
  2. No item "Concluída", clicar **Editar**, mudar km para `222`, **Concluir revisão**.
  3. (API) `POST /api/vehicles/3/revisions` com `status:"completed"`, depois `PUT /api/revisions/<id>` com `mileage:"222"`.
- Resultado esperado: edição bloqueada (4xx / mensagem); revisão concluída é imutável (RN06). O botão Editar não deveria permitir alterar.
- Resultado obtido: PUT retorna **200** e a quilometragem muda de 111 para 222.
- Evidência: `evidencias/screenshots/BUG-04-a-revisao-concluida-km-111.png`, `…/BUG-04-b-concluida-editada-km-222.png`, `evidencias/api/BUG-04.md`. Testes: `[BUG-04]` (api e e2e).

### [BUG-05] Revisão concluída volta para rascunho
- Severidade: Crítica
- Onde: `PUT /api/revisions/:id` com `status:"draft"` (RN06)
- Passos para reproduzir:
  1. Criar revisão concluída válida.
  2. Clicar **Editar** e depois **Salvar rascunho** (ou `PUT /api/revisions/<id>` com `{"status":"draft",…}`).
- Resultado esperado: transição `completed → draft` proibida.
- Resultado obtido: HTTP 200; o histórico passa a exibir "Rascunho".
- Evidência: `evidencias/screenshots/BUG-05-concluida-voltou-para-rascunho.png`, `evidencias/api/BUG-05.md`. Testes: `[BUG-05]` (api e e2e).

### [BUG-02] Nenhum endpoint exige autenticação
- Severidade: Alta
- Onde: todos os endpoints `/api/*` (exceto `/login`)
- Passos para reproduzir:
  1. Sem fazer login e sem enviar token: `curl http://localhost:3000/api/favorites -H "X-Session-Id: x"` e `curl http://localhost:3000/api/vehicles`.
- Resultado esperado: 401 sem token válido (o login retorna um token; faz sentido ele ser exigido).
- Resultado obtido: 200 com os dados. O front-end também nunca envia o token nas chamadas seguintes (`app.js` guarda `state.token` mas não o usa).
- Evidência: `evidencias/api/BUG-02.md`. Teste: `[BUG-02]` (api).
- Observação de honestidade: o enunciado não afirma explicitamente que os endpoints exigem token; classifico como defeito de segurança por inferência (existe token emitido e nunca validado).

### [BUG-03] Capacidade do tanque exibida dividida por 10
- Severidade: Alta
- Onde: Tela de detalhe do veículo → Fluidos → "Capacidade do tanque"
- Passos para reproduzir:
  1. Login → "Ver manual" do Chevrolet Onix.
  2. Ler "Capacidade do tanque". (`GET /api/vehicles/1/specs` → `fuelTankLiters: 44`.)
- Resultado esperado: `44 L`.
- Resultado obtido: `4,4 L` (o front divide por 10: `specs.fuelTankLiters / 10`).
- Evidência: `evidencias/screenshots/BUG-03-17-detalhe-tanque-4-4L-vela-200Nm.png`. Teste: `[BUG-03]` (e2e: esperado "44 L", recebido "4,4 L").

### [BUG-06] Quilometragem fora de 0–999999 é aceita (RN01)
- Severidade: Alta
- Onde: `POST /api/vehicles/:id/revisions` (e `PUT`) / formulário de revisão
- Passos para reproduzir:
  1. Concluir revisão com `mileage = -1` (e outra com `1000000`), demais campos válidos.
- Resultado esperado: 400 com erro de validação (intervalo 0–999999).
- Resultado obtido: 201; revisões salvas com `-1` e `1000000`. (Corretos: rejeita decimais/texto; aceita 0 e 999999.)
- Evidência: `evidencias/screenshots/BUG-06-km-negativa-aceita.png`, `evidencias/api/BUG-06.md`. Testes: `[BUG-06]` (api ×2, e2e).

### [BUG-07] Data futura é aceita (RN02)
- Severidade: Alta
- Onde: `POST /api/vehicles/:id/revisions` / formulário de revisão
- Passos para reproduzir:
  1. Concluir revisão com data de daqui a 5 dias (ou amanhã, ou `9999-01-01`).
- Resultado esperado: 400 ("data não pode ser futura").
- Resultado obtido: 201; salva e exibe no histórico. (Corretos: data vazia e malformada são rejeitadas; hoje é aceita.)
- Evidência: `evidencias/screenshots/BUG-07-data-futura-aceita.png`, `evidencias/api/BUG-07.md`. Testes: `[BUG-07]` (api ×2, e2e).

### [BUG-08] Troca de óleo sem tipo/quantidade é aceita (RN04)
- Severidade: Alta
- Onde: `POST /api/vehicles/:id/revisions` / formulário de revisão
- Passos para reproduzir:
  1. Preencher km, data e tipo; marcar **Houve troca de óleo** e deixar tipo e quantidade vazios; **Concluir revisão**.
  2. Variantes: só quantidade; só tipo.
- Resultado esperado: 400 (tipo e quantidade obrigatórios quando marcado).
- Resultado obtido: 201 nas três variantes. (Correto: faixa da quantidade — rejeita 0, −3, 10.1, 10.5; aceita 0.1 e 10.)
- Evidência: `evidencias/screenshots/BUG-08-oleo-sem-tipo-quantidade-aceito.png`, `evidencias/api/BUG-08.md`. Testes: `[BUG-08]` (api ×3, e2e).

### [BUG-09] Observações com mais de 300 caracteres são truncadas em silêncio (RN05)
- Severidade: Alta
- Onde: `POST /api/vehicles/:id/revisions` / campo Observações
- Passos para reproduzir:
  1. Concluir revisão com observações de 301 caracteres (na UI: 300×`n` + `FIM-PERDIDO`).
- Resultado esperado: erro de validação; nada de truncamento silencioso.
- Resultado obtido: 201; texto salvo com 300 caracteres, o final é perdido sem aviso (verificado: "FIM-PERDIDO" não aparece no histórico).
- Evidência: `evidencias/screenshots/BUG-09-observacoes-truncadas-silenciosamente.png`, `evidencias/api/BUG-09.md`, `evidencias/api/BUG-09-ui-notes-length.txt`. Testes: `[BUG-09]` (api, e2e).

### [BUG-10] Paginação com off-by-one
- Severidade: Alta
- Onde: `GET /api/vehicles?page=&limit=`
- Passos para reproduzir:
  1. `curl "http://localhost:3000/api/vehicles?page=1&limit=3"`.
  2. `curl "http://localhost:3000/api/vehicles?page=1&limit=1"` e `…?page=1&limit=8`.
- Resultado esperado: página 1 = ids 1,2,3; página 2 = ids 4,5,6.
- Resultado obtido: página 1 = ids **4,5,6**; `page=1&limit=1` = id 2; `page=1&limit=8` = vazio. O offset é `page*limit`; o veículo 1 é inalcançável por paginação (só aparece sem parâmetros). `page=0` é convertido para 1; `limit=0`/`abc` caem no default 5.
- Evidência: `evidencias/api/BUG-10.md`. Testes: `[BUG-10]` (api ×2).

### [BUG-11] Busca diferencia maiúsculas de minúsculas
- Severidade: Média
- Onde: Catálogo → campo de busca
- Passos para reproduzir:
  1. Login → digitar `onix` na busca.
- Resultado esperado: o card "Chevrolet Onix".
- Resultado obtido: nenhum card (`includes` sem normalizar caixa; `Onix` funciona).
- Evidência: `evidencias/screenshots/BUG-11-busca-minuscula-sem-resultado.png`. Teste: `[BUG-11]` (e2e).

### [BUG-12] "Ano ↑" nunca ordena do mais antigo ao mais novo
- Severidade: Média
- Onde: Catálogo → botão de ordenação por ano
- Passos para reproduzir:
  1. Login → clicar em "Ano" duas vezes até o rótulo voltar a "Ano ↑".
- Resultado esperado: lista crescente por ano.
- Resultado obtido: lista sempre decrescente (o rótulo alterna, a ordenação não). Antes de qualquer clique o rótulo já mostra "Ano ↑" mas a lista está na ordem original do catálogo.
- Evidência: `evidencias/screenshots/BUG-12-ano-seta-cima-mostra-decrescente.png`. Teste: `[BUG-12]` (e2e). O teste de "Ano ↓" (decrescente) passa.

### [BUG-13] Contador de Favoritos não decrementa
- Severidade: Média
- Onde: Badge "Favoritos" no topo
- Passos para reproduzir:
  1. Favoritar dois veículos (badge = 2).
  2. Desfavoritar um (pelo card, ou pela tela Favoritos → ✕).
- Resultado esperado: badge = 1 (e 0 ao remover o último).
- Resultado obtido: badge permanece 2 (e 1 ao remover o único favorito pela tela de Favoritos), embora o ícone volte a ☆ / o card suma. (Pela leitura do código, `toggleFavorite` só faz `+= 1` ao favoritar e nunca decrementa; não testei o valor após novo login.)
- Evidência: `evidencias/screenshots/BUG-13-a-dois-favoritos-contador-2.png`, `…/BUG-13-b-desfavoritou-um-contador-continua-2.png`. Testes: `[BUG-13]` (e2e ×2: recebido "2" esperado "1"; recebido "1" esperado "0").

### [BUG-14] Mesmo veículo pode ser favoritado várias vezes
- Severidade: Média
- Onde: `POST /api/favorites`
- Passos para reproduzir:
  1. `POST /api/favorites {"vehicleId":1}` duas vezes (mesmo `X-Session-Id`), depois `GET /api/favorites`.
- Resultado esperado: um único favorito (idempotente ou 409).
- Resultado obtido: `count: 2` e `data` com o id 1 repetido.
- Evidência: `evidencias/api/BUG-14.md`. Teste: `[BUG-14]` (api).

### [BUG-15] Favoritar veículo inexistente ou sem `vehicleId` retorna 201
- Severidade: Média
- Onde: `POST /api/favorites`
- Passos para reproduzir:
  1. `POST /api/favorites {"vehicleId":999}` e `POST /api/favorites {}`.
- Resultado esperado: 404/400.
- Resultado obtido: 201 em ambos e o contador (`count`) aumenta.
- Evidência: `evidencias/api/BUG-15.md`. Testes: `[BUG-15]` (api ×2).

### [BUG-16] Busca sem resultado não exibe a mensagem de estado vazio
- Severidade: Média
- Onde: Catálogo → busca
- Passos para reproduzir:
  1. Login → digitar `zzzzz`.
- Resultado esperado: mensagem "Nenhum veículo encontrado." (existe no HTML, `data-testid="empty-state"`).
- Resultado obtido: grid vazio sem mensagem (a função de render nunca remove o atributo `hidden` do elemento).
- Evidência: `evidencias/screenshots/BUG-16-busca-sem-resultado-sem-mensagem.png`. Teste: `[BUG-16]` (e2e). O teste que só verifica grid vazio passa.

### [BUG-17] Torque da vela de ignição irreal (200 Nm)
- Severidade: Média
- Onde: `GET /api/vehicles/:id/specs` / detalhe do manual
- Passos para reproduzir:
  1. `GET /api/vehicles/1/specs` ou abrir o manual do Onix.
- Resultado esperado: valor plausível (~25 Nm; a documentação da API usa 25 como exemplo).
- Resultado obtido: `sparkPlugTorqueNm: 200` (exibido "200 Nm"). Informação técnica errada num manual — risco de dano ao cabeçote.
- Evidência: `evidencias/screenshots/BUG-03-17-detalhe-tanque-4-4L-vela-200Nm.png`, `evidencias/api/BUG-17.md`. Testes: `[BUG-17]` (api, e2e).
- Observação: o enunciado diz que os valores dos exemplos são "ilustrativos"; a classificação se apoia em plausibilidade de domínio (vela típica 20–30 Nm), não em um requisito formal. Só verifiquei o Onix.

### [BUG-20] Detalhe de veículo inexistente retorna 200 com `{}`
- Severidade: Média
- Onde: `GET /api/vehicles/:id` (descoberto durante a automação)
- Passos para reproduzir:
  1. `curl -i http://localhost:3000/api/vehicles/999` (também `/abc`, `/0`, `/-1`).
- Resultado esperado: 404 `{"error":"Veículo não encontrado"}` (como `/api/vehicles/999/specs` já faz).
- Resultado obtido: 200 com corpo `{}`.
- Evidência: `evidencias/api/BUG-20.md`. Teste: `[BUG-20]` (api).

### [BUG-18] Rota `/api/*` inexistente retorna 200
- Severidade: Baixa
- Onde: roteamento
- Passos para reproduzir: `curl -i http://localhost:3000/api/rota-que-nao-existe`
- Resultado esperado: 404 JSON.
- Resultado obtido: 200 (fallback de SPA engole o caminho).
- Evidência: `evidencias/api/BUG-18.md`. Teste: `[BUG-18]` (api).

### [BUG-19] `GET /api/login` retorna 200
- Severidade: Baixa
- Onde: `/api/login` com método incorreto
- Passos para reproduzir: `curl -i http://localhost:3000/api/login`
- Resultado esperado: 404/405.
- Resultado obtido: 200 (mesmo fallback do BUG-18).
- Evidência: `evidencias/api/BUG-19.md`. Teste: `[BUG-19]` (api).

---

## Comportamentos corretos verificados (testes que passam)

- Login: e-mail inexistente/campos vazios → erro e permanece no login; login válido mostra nome e 8 veículos; logout funciona.
- RN01: rejeita decimais e texto; aceita 0, 1, 999998, 999999 e `50000.0`.
- RN02: data vazia/malformada rejeitada; hoje e passado aceitos.
- RN03: aceita preventiva/corretiva/inspecao; rejeita `xpto`, `INSPECAO` (caixa alta) e vazio ao concluir.
- RN04: faixa da quantidade correta (rejeita 0, −3, 10.1, 10.5; aceita 0.1, 3.5, 10); sem troca de óleo, campos de óleo não são exigidos.
- RN05: 300 caracteres exatos são preservados; vazio aceito; notas são escapadas no histórico (sem injeção de HTML).
- RN06: rascunho vazio/incompleto aceito e editável; rascunho concluível quando válido e bloqueado quando incompleto (400); histórico mais recente primeiro; histórico e favoritos isolados por `X-Session-Id`; PUT em revisão inexistente → 404; revisão em veículo inexistente → 404.
- Favoritos: fluxo feliz (★, badge 0→1, lista) funciona.
- Catálogo: busca com caixa correta filtra; ordenação "Ano ↓" é decrescente.

## Limitações / o que não foi validado

- Testado apenas no Windows/Chromium; builds Linux/macOS não estavam disponíveis.
- Specs foram conferidas apenas para o veículo 1 (Onix); as dos outros 7 veículos não foram revisadas (pode haver outros dados incorretos além de BUG-17). Revisões foram exercitadas nos veículos 1, 2 e 3.
- Não foi testado XSS no catálogo/detalhe: o front monta `innerHTML` com `brand/model/engine`/`circuit` sem escape, mas os dados vêm do servidor e não são editáveis pela UI/API, então não consegui explorá-lo.
- A UI do campo de data exibe `mm/dd/yyyy` conforme o locale do Chromium de teste; não foi tratado como defeito.
