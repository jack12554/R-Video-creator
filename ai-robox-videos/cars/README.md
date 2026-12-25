# Cars folder

Apni car ki `.glb` files yahan daalo, phir root folder se chalao:

```bash
python3 cars/update_cars.py
```

Isse `cars.json` ban jayegi. Har car ke liye:

| Field | Matlab |
|---|---|
| `name` | Code me car ka naam |
| `file` | GLB ka file name |
| `length` | Car ki lambai meters me (sedan 4.4, bus 10, bike 2) |
| `headingOffset` | Car ulti ya tirchi chale to: `3.1416` (ulta), `1.5708` ya `-1.5708` (side) |

- Size, ground par rakhna aur center karna `loadCar()` khud karta hai.
- Draco / Meshopt compressed GLB abhi load nahi hogi; bina compression export karo.
- Pahiye apne aap nahi ghumte. Uske liye car ke wheel nodes ko code me alag se rotate karna padega.
