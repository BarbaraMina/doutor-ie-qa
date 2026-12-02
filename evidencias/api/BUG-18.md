# BUG-18 — Rota /api inexistente retorna 200

Capturado em 2026-12-02T13:22:31.077Z contra http://localhost:3000

```
$ curl -i -X GET http://localhost:3000/api/rota-que-nao-existe
HTTP 200
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Doutor-IE · Manuais Técnicos</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <!-- Tela de login -->
    <section id="login-screen" class="login-screen" data-testid="login-screen">
      <div class="login-card">
        <div class="brand">
          <img class="brand-icon" src="/logo.svg" alt="Doutor-IE" />
          <h1>Doutor-IE</h1>
        </div>
        <p class="brand-sub">Manuais técnicos de veículos</p>
        <form id="login-form" data-testid="login-form">
          <label>
            E-mail
 …
```
