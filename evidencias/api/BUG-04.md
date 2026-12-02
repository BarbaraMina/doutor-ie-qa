# BUG-04 — Revisão concluída pode ser editada (PUT retorna 200 e altera 111 → 222)

Capturado em 2026-12-02T13:22:31.038Z contra http://localhost:3000

```
$ curl -i -X POST http://localhost:3000/api/vehicles/3/revisions -H "X-Session-Id: evid-okzpgt5nru8" -d '{"status":"completed","mileage":"111","date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":"","notes":""}' -H "Content-Type: application/json"
HTTP 201
{"id":160,"vehicleId":3,"mileage":111,"date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":null,"notes":"","status":"completed","createdAt":"2026-12-02T13:22:31.032Z","updatedAt":"2026-12-02T13:22:31.032Z"}
```

```
$ curl -i -X PUT http://localhost:3000/api/revisions/159 -H "X-Session-Id: evid-okzpgt5nru8" -d '{"status":"completed","mileage":"222","date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":"","notes":""}' -H "Content-Type: application/json"
HTTP 200
{"id":159,"vehicleId":3,"mileage":222,"date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":null,"notes":"","status":"completed","createdAt":"2026-12-02T13:22:31.029Z","updatedAt":"2026-12-02T13:22:31.036Z"}
```
