# BUG-20 — Detalhe de veículo inexistente retorna 200 com {} (specs retorna 404)

Capturado em 2026-12-02T13:22:31.084Z contra http://localhost:3000

```
$ curl -i -X GET http://localhost:3000/api/vehicles/999
HTTP 200
{}
```

```
$ curl -i -X GET http://localhost:3000/api/vehicles/999/specs
HTTP 404
{"error":"Veículo não encontrado"}
```
