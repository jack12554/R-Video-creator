/* (c) 2026 Hardest Tech | Free kit, not for sale or redistribution | See LICENSE.md | https://youtube.com/@hardesttechofficial */
/**
 * World Kit — map (GLB) + 70 characters + user cars.
 * Needs: window.THREE set, and characters/roblox_engine.js + roblox_presets.js loaded.
 * Map units = meters. Ground plane ~ y 0, road ~ y 0.09, sidewalk ~ y 0.14.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CHARACTER_SCALE = 0.34; // ~1.8 m tall next to the map's 4.4 m cars

// Camera-ready spots (x, z) measured from the map's node bounds.
export const LOCATIONS = {
  village_road:    { x: -450, z: 0 },
  village_bazaar:  { x: -457, z: 8 },
  village_temple:  { x: -466, z: 15 },
  village_school:  { x: -370, z: -19 },
  city_park:       { x: 0,    z: 0 },
  city_road:       { x: 77,   z: 10 },
  victory_arch:    { x: 0,    z: 85 },
  city_hall:       { x: -112, z: -78 },
  stadium:         { x: -188, z: -142 },
  skyspire:        { x: 112,  z: -80 },
  ferris_wheel:    { x: -112, z: 155 },
  lighthouse:      { x: -282, z: 244 },
  airport:         { x: 288,  z: 0 },
};


// Camera-ready spots (x, z) for maps/stylized_mega_city_world.glb (1,850 m x 1,850 m world, city grid -245..245).
export const MEGA_CITY_LOCATIONS = {
  downtown_center: { x: 0,    z: 0 },
  downtown_north:  { x: 0,    z: -70 },
  downtown_south:  { x: 0,    z: 70 },
  city_park:       { x: 0,    z: 88 },
  suburb_west:     { x: -120, z: 120 },
  suburb_east:     { x: 120,  z: 120 },
  suburb_south:    { x: -44,  z: 150 },
  airport_plane:   { x: 165,  z: -289 },
  main_road_north: { x: 24,   z: -213 },
  main_road_west:  { x: -156, z: -33 },
};

const loader = new GLTFLoader();

export async function loadMap(scene, url) {
  const gltf = await loader.loadAsync(url);
  const map = gltf.scene;
  map.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  scene.add(map);
  map.updateMatrixWorld(true);

  const mixer = new THREE.AnimationMixer(map);
  gltf.animations.forEach((c) => mixer.clipAction(c).play());

  const walkable = map.children.filter((o) => /Terrain|Road_Network|Sidewalks|Bridges/.test(o.name));
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const groundY = (x, z) => {
    ray.set(new THREE.Vector3(x, 100, z), down);
    const hit = ray.intersectObjects(walkable, true)[0];
    return hit ? hit.point.y : 0;
  };

  const hideBuiltInVehicles = () => {
    map.traverse((o) => {
      if (o.name === '06_Vehicles' || /^(Car|Bus)_\d+$/.test(o.name)) o.visible = false;
    });
  };

  return { map, groundY, hideBuiltInVehicles, update: (t) => mixer.setTime(t) };
}

export function spawnCharacter(scene, world, name, x, z, rotationY = 0) {
  const c = window.createRobloxCharacter(name, {
    scale: CHARACTER_SCALE,
    position: { x, y: world.groundY(x, z), z },
    rotationY,
  });
  // The pack was written for r128; newer Three.js needs sRGB on the face texture.
  const face = c.parts.head.material[4].map;
  face.colorSpace = THREE.SRGBColorSpace;
  face.needsUpdate = true;
  scene.add(c.root);
  return c;
}

/** Loads a car GLB, fits its length to `length` meters, centers it, wheels on y = 0, nose toward +Z. */
export async function loadCar(scene, url, { length = 4.4, headingOffset = 0 } = {}) {
  const gltf = await loader.loadAsync(url);
  const model = gltf.scene;
  model.rotation.y = headingOffset;
  model.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  model.scale.multiplyScalar(length / Math.max(size.x, size.z));
  model.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(model);
  const c = box.getCenter(new THREE.Vector3());
  model.position.x -= c.x;
  model.position.z -= c.z;
  model.position.y -= box.min.y;
  model.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const car = new THREE.Group();
  car.add(model);
  scene.add(car);
  return car;
}

/** Loads every car listed in cars/cars.json. Returns {name: car}. Empty list = {}. */
export async function loadCars(scene, carsDir) {
  const list = await fetch(carsDir + 'cars.json').then((r) => r.json());
  const out = {};
  for (const item of list.cars) {
    out[item.name] = await loadCar(scene, carsDir + item.file, item);
  }
  return out;
}

/** Deterministic straight-line drive; u = 0..1 */
export function drive(car, world, from, to, u) {
  const k = Math.max(0, Math.min(1, u));
  const x = from.x + (to.x - from.x) * k;
  const z = from.z + (to.z - from.z) * k;
  car.position.set(x, world.groundY(x, z), z);
  car.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
}
