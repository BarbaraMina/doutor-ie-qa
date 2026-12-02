# BUG-09 — Observações com 301 caracteres são truncadas para 300 sem erro (resposta mostra notes truncado)

Capturado em 2026-12-02T13:22:31.059Z contra http://localhost:3000

```
$ curl -i -X POST http://localhost:3000/api/vehicles/1/revisions -H "X-Session-Id: evid-bfxzpp3w6k" -d '{"status":"completed","mileage":"50000","date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":"","notes":"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}' -H "Content-Type: application/json"
HTTP 201
{"id":167,"vehicleId":1,"mileage":50000,"date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":null,"notes":"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx","status":"completed","createdAt":"2026-12-02T13:22:31.057Z","updatedAt":"2026-12-02T13:22:31.057Z"}
```
