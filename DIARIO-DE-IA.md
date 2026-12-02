# Diário de Uso de IA

## 1. Como utilizei a IA

Utilizei IA durante o desafio para acelerar a exploração da aplicação, entender o funcionamento da API e desenvolver os testes automatizados.

Primeiro, investiguei a aplicação e suas funcionalidades. Depois, utilizei as informações encontradas para criar e executar os testes com Playwright.

As respostas e sugestões da IA foram conferidas diretamente na aplicação, por meio de requisições, verificação das respostas e execução dos testes.

## 2. Onde a IA ajudou

**Exploração da aplicação**

Utilizei a IA para analisar o front-end, identificar as chamadas da API e entender como algumas funcionalidades estavam implementadas. Isso ajudou a levantar possíveis problemas, como a busca que diferencia letras maiúsculas de minúsculas e a conversão incorreta da capacidade do tanque.

**Testes das regras de negócio**

A IA ajudou a pensar em cenários para as regras RN01–RN06, principalmente valores-limite, campos obrigatórios e mudanças de estado das revisões.

**Automação com Playwright**

Utilizei a IA como apoio na estruturação do projeto, na implementação dos testes de API e de interface e na criação de funções auxiliares para reutilizar código e capturar evidências.

## 3. Onde a IA errou e como corrigi

Algumas sugestões da IA não correspondiam ao comportamento real da aplicação. Por isso, conferi os resultados antes de utilizá-los.

**Paginação**

Inicialmente, a IA considerou que `page=0` retornaria os primeiros veículos. Ao testar a API com `curl`, constatei que o valor era convertido para a primeira página, fazendo com que o primeiro veículo continuasse inacessível. Corrigi a análise com base no comportamento observado (ver BUG-10).

**Classificação de bugs**

Algumas sugestões tratavam como bug comportamentos que não contrariavam nenhum requisito explícito. Revisei esses casos e considerei as limitações das informações disponíveis antes de classificá-los.

**Veículos inexistentes**

A IA presumiu que o endpoint de detalhes de veículos teria o mesmo comportamento do endpoint de especificações. Ao testar os dois, encontrei uma diferença: `GET /api/vehicles/999` retorna `200` com um objeto vazio, enquanto o endpoint de especificações retorna `404`. Esse comportamento foi incluído na análise.

**Execução dos testes**

Na primeira execução, o paralelismo dos testes causou conflitos relacionados ao estado compartilhado da aplicação. Ajustei a configuração para usar um único worker e sessões diferentes (`X-Session-Id`) nos testes de API.

## 4. Decisões que tomei

Optei por manter os testes relacionados aos bugs identificados, em vez de ocultar as falhas com `skip` ou `fixme`. Assim, eles continuam demonstrando o comportamento atual da aplicação e podem ser usados para verificar futuras correções.

Também concentrei os testes de limite das regras RN01–RN06 na API, mantendo na interface os fluxos principais e alguns cenários representativos. Essa divisão permitiu cobrir as regras sem deixar de testar a experiência do usuário.

## 5. Considerações finais

A IA acelerou algumas etapas do desafio, principalmente a exploração técnica e a implementação da automação. Porém, nem todas as sugestões estavam corretas. Foi necessário testar hipóteses, conferir respostas e revisar os resultados antes de considerá-los válidos.
