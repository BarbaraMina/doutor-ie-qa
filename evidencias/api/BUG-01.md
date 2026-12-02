# BUG-01 — Login aceita qualquer senha

Capturado em 2026-12-02T13:22:31.023Z contra http://localhost:3000

```
$ curl -i -X POST http://localhost:3000/api/login -d '{"email":"qa@doutor-ie.com","password":"senha-errada"}' -H "Content-Type: application/json"
HTTP 200
{"token":"session-token-1","name":"Usuario QA","email":"qa@doutor-ie.com"}
```

```
$ curl -i -X POST http://localhost:3000/api/login -d '{"email":"qa@doutor-ie.com","password":" Teste123 "}' -H "Content-Type: application/json"
HTTP 200
{"token":"session-token-1","name":"Usuario QA","email":"qa@doutor-ie.com"}
```
