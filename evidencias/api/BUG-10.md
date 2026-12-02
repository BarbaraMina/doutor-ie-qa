# BUG-10 — Paginação off-by-one

Capturado em 2026-12-02T13:22:31.065Z contra http://localhost:3000

```
$ curl -i -X GET http://localhost:3000/api/vehicles?page=1&limit=3
HTTP 200
{"total":8,"page":1,"limit":3,"data":[{"id":4,"brand":"Volkswagen","model":"Gol","year":2019,"engine":"1.6 MSI","image":"🚗"},{"id":5,"brand":"Ford","model":"Ka","year":2018,"engine":"1.0 TiVCT","image":"🚙"},{"id":6,"brand":"Hyundai","model":"HB20","year":2022,"engine":"1.0 Turbo","image":"🚗"}]}
```

```
$ curl -i -X GET http://localhost:3000/api/vehicles?page=1&limit=8
HTTP 200
{"total":8,"page":1,"limit":8,"data":[]}
```

```
$ curl -i -X GET http://localhost:3000/api/vehicles?page=1&limit=1
HTTP 200
{"total":8,"page":1,"limit":1,"data":[{"id":2,"brand":"Chevrolet","model":"Cruze","year":2021,"engine":"1.4 Turbo","image":"🚙"}]}
```

```
$ curl -i -X GET http://localhost:3000/api/vehicles
HTTP 200
{"total":8,"data":[{"id":1,"brand":"Chevrolet","model":"Onix","year":2022,"engine":"1.0 Turbo","image":"🚗"},{"id":2,"brand":"Chevrolet","model":"Cruze","year":2021,"engine":"1.4 Turbo","image":"🚙"},{"id":3,"brand":"Fiat","model":"Argo","year":2023,"engine":"1.3 Firefly","image":"🚗"},{"id":4,"brand":"Volkswagen","model":"Gol","year":2019,"engine":"1.6 MSI","image":"🚗"},{"id":5,"brand":"Ford","model":"Ka","year":2018,"engine":"1.0 TiVCT","image":"🚙"},{"id":6,"brand":"Hyundai","model":"HB20","year":2022,"engine":"1.0 Turbo","image":"🚗"},{"id":7,"brand":"Toyota","model":"Corolla","year":2023,"engine":"2.0 Dynamic Force","image":"🚙"},{"id":8,"brand":"Renault","model":"Kwid","year":2021,"en…
```
