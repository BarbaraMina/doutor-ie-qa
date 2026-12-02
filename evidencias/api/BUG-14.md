# BUG-14 — Favorito duplicado

Capturado em 2026-12-02T13:22:31.070Z contra http://localhost:3000

```
$ curl -i -X POST http://localhost:3000/api/favorites -H "X-Session-Id: evid-lys0a1y1qpe" -d '{"vehicleId":1}' -H "Content-Type: application/json"
HTTP 201
{"vehicleId":1,"count":2}
```

```
$ curl -i -X GET http://localhost:3000/api/favorites -H "X-Session-Id: evid-lys0a1y1qpe"
HTTP 200
{"count":2,"data":[{"id":1,"brand":"Chevrolet","model":"Onix","year":2022,"engine":"1.0 Turbo","image":"🚗"},{"id":1,"brand":"Chevrolet","model":"Onix","year":2022,"engine":"1.0 Turbo","image":"🚗"}]}
```
