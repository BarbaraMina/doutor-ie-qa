# BUG-05 — Revisão concluída volta para rascunho (PUT status=draft retorna 200)

Capturado em 2026-12-02T13:22:31.046Z contra http://localhost:3000

```
$ curl -i -X PUT http://localhost:3000/api/revisions/161 -H "X-Session-Id: evid-6ocqync5x3w" -d '{"status":"draft","mileage":"50000","date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":"","notes":""}' -H "Content-Type: application/json"
HTTP 200
{"id":161,"vehicleId":3,"mileage":50000,"date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":null,"notes":"","status":"draft","createdAt":"2026-12-02T13:22:31.039Z","updatedAt":"2026-12-02T13:22:31.042Z"}
```

```
$ curl -i -X GET http://localhost:3000/api/vehicles/3/revisions -H "X-Session-Id: evid-6ocqync5x3w"
HTTP 200
{"count":1,"data":[{"id":161,"vehicleId":3,"mileage":50000,"date":"2026-11-22","type":"preventiva","oilChanged":false,"oilType":"","oilQuantity":null,"notes":"","status":"draft","createdAt":"2026-12-02T13:22:31.039Z","updatedAt":"2026-12-02T13:22:31.042Z"}]}
```
