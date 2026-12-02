# BUG-15 — Favoritar inexistente / sem vehicleId é aceito

Capturado em 2026-12-02T13:22:31.073Z contra http://localhost:3000

```
$ curl -i -X POST http://localhost:3000/api/favorites -H "X-Session-Id: evid-lys0a1y1qpe" -d '{"vehicleId":999}' -H "Content-Type: application/json"
HTTP 201
{"vehicleId":999,"count":3}
```

```
$ curl -i -X POST http://localhost:3000/api/favorites -H "X-Session-Id: evid-lys0a1y1qpe" -d '{}' -H "Content-Type: application/json"
HTTP 201
{"count":4}
```
