# Cars & Vehicles Folder (Rigged Fleet)

Is folder mein 10 clean, lightweight, rigged `.glb` vehicles hain — cars, SUVs, taxi, luxury limo, trucks, aur passenger jet airplane. Har model mein separate wheel nodes aur opening doors/trunk/tailgate rigged hain.

| File | Type | Length (m) | Size (MB) | Wheels | Openable Parts |
|---|---|---|---|---|---|
| `heavy_truck_rigged.glb` | Heavy Truck | 7.3 | 1.18 | 6 | Door_FL, Door_FR |
| `heavy_truck_with_trailer_rigged.glb` | Heavy Truck with Trailer | 12.67 | 1.79 | 10 | Door_FL, Door_FR, Trailer_Door_L, Trailer_Door_R |
| `indian_truck_rigged.glb` | Indian Highway Truck | 9.42 | 1.23 | 6 | Door_FL, Door_FR, Tailgate |
| `legender_suv_rigged.glb` | Legender SUV | 4.87 | 0.98 | 4 | Door_FL, Door_FR, Door_RL, Door_RR, Tailgate |
| `luxury_limo_rigged.glb` | Luxury Limousine | 5.49 | 1.06 | 4 | Door_FL, Door_FR, Door_RL, Door_RR, Trunk |
| `m5_sport_sedan_rigged.glb` | M5 Sport Sedan | 5.03 | 1.04 | 4 | Door_FL, Door_FR, Door_RL, Door_RR, Trunk |
| `passenger_jet_rigged.glb` | Passenger Jet Airplane | 22.02 | 0.67 | 3 | Door_Entry |
| `supercar_rigged.glb` | Supercar | 4.71 | 0.89 | 4 | Door_FL, Door_FR, Engine_Hood |
| `suv_rigged.glb` | Luxury SUV | 4.89 | 1.14 | 4 | Door_FL, Door_FR, Door_RL, Door_RR, Tailgate |
| `taxi_car_rigged.glb` | City Taxi Car | 4.81 | 0.56 | 4 | Door_FL, Door_FR, Door_RL, Door_RR, Trunk |

## Manifest Update

Nayi `.glb` add ya delete karne ke baad run karein:

```bash
python3 cars/update_cars.py
```

- `length`: meters mein total lambai (sedan ~4.8m, truck ~7.3–12.7m, jet ~22m).
- `headingOffset`: agar koi model ulta/tircha chale to `3.1416`, `1.5708` ya `-1.5708`.
- `wheels`: wheel node names (code mein `rotation.x` se spin aur front wheels `rotation.y` se steer karein).
- `doors`: hinge-aligned door / trunk / tailgate / hood nodes (`rotation.y` ya `rotation.x` se open karein).
