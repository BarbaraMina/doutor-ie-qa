# BUG-07 — Data futura é aceita

Capturado em 2026-12-02T13:22:31.054Z contra http://localhost:3000

```
$ curl -i -X POST http://localhost:3000/api/vehicles/1/revisions -H "X-Session-Id: evid-bfxzpp3w6k" -d '{"status":"completed","mileage":"50000","date":"2026-12-07","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":"","notes":""}' -H "Content-Type: application/json"
HTTP 201
{"id":164,"vehicleId":1,"mileage":50000,"date":"2026-12-07","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":null,"notes":"","status":"completed","createdAt":"2026-12-02T13:22:31.051Z","updatedAt":"2026-12-02T13:22:31.051Z"}
```

```
$ curl -i -X POST http://localhost:3000/api/vehicles/1/revisions -H "X-Session-Id: evid-bfxzpp3w6k" -d '{"status":"completed","mileage":"50000","date":"9999-01-01","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":"","notes":""}' -H "Content-Type: application/json"
HTTP 201
{"id":165,"vehicleId":1,"mileage":50000,"date":"9999-01-01","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":null,"notes":"","status":"completed","createdAt":"2026-12-02T13:22:31.053Z","updatedAt":"2026-12-02T13:22:31.053Z"}
```
