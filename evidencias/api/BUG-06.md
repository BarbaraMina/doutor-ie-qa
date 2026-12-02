# BUG-06 — Quilometragem fora de 0–999999 é aceita

Capturado em 2026-12-02T13:22:31.050Z contra http://localhost:3000

```
$ curl -i -X POST http://localhost:3000/api/vehicles/1/revisions -H "X-Session-Id: evid-bfxzpp3w6k" -d '{"status":"completed","mileage":"-1","date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":"","notes":""}' -H "Content-Type: application/json"
HTTP 201
{"id":162,"vehicleId":1,"mileage":-1,"date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":null,"notes":"","status":"completed","createdAt":"2026-12-02T13:22:31.047Z","updatedAt":"2026-12-02T13:22:31.047Z"}
```

```
$ curl -i -X POST http://localhost:3000/api/vehicles/1/revisions -H "X-Session-Id: evid-bfxzpp3w6k" -d '{"status":"completed","mileage":"1000000","date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":"","notes":""}' -H "Content-Type: application/json"
HTTP 201
{"id":163,"vehicleId":1,"mileage":1000000,"date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":null,"notes":"","status":"completed","createdAt":"2026-12-02T13:22:31.049Z","updatedAt":"2026-12-02T13:22:31.049Z"}
```
