# BUG-17 — Torque da vela 200 Nm (doc da API usa 25 Nm)

Capturado em 2026-12-02T13:22:31.075Z contra http://localhost:3000

```
$ curl -i -X GET http://localhost:3000/api/vehicles/1/specs
HTTP 200
{"sparkPlugTorqueNm":200,"wheelNutTorqueNm":103,"engineOil":{"type":"5W-30","capacityLiters":3.5},"brakeFluid":"DOT 4","fuelTankLiters":44,"oilChangeIntervalKm":10000,"electrical":[{"fuse":"F1","ampere":10,"circuit":"Faróis baixos"},{"fuse":"F5","ampere":15,"circuit":"Vidros elétricos"},{"fuse":"F8","ampere":20,"circuit":"Ar-condicionado"}]}
```
