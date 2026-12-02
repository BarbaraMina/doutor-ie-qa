# BUG-08 — Troca de óleo sem tipo/quantidade é aceita

Capturado em 2026-12-02T13:22:31.057Z contra http://localhost:3000

```
$ curl -i -X POST http://localhost:3000/api/vehicles/1/revisions -H "X-Session-Id: evid-bfxzpp3w6k" -d '{"status":"completed","mileage":"50000","date":"2026-11-22","type":"preventiva","oilChanged":true,"oilType":"","oilQuantity":"","notes":""}' -H "Content-Type: application/json"
HTTP 201
{"id":166,"vehicleId":1,"mileage":50000,"date":"2026-11-22","type":"preventiva","oilChanged":true,"oilType":"","oilQuantity":null,"notes":"","status":"completed","createdAt":"2026-12-02T13:22:31.055Z","updatedAt":"2026-12-02T13:22:31.055Z"}
```
