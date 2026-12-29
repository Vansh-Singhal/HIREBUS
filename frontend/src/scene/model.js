import {
  CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShadowMaterial, Shape,
  TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';

const FLAT = -Math.PI / 2;

// Where the road runs. It bends away at both ends.
const ROAD = -2.7;
const bend = (x) => (x > 6 ? -((x - 6) ** 2) * 0.02 : x < -6 ? (x + 6) ** 2 * 0.028 : 0);
const slope = (x) => (x > 6 ? -(x - 6) * 0.04 : x < -6 ? (x + 6) * 0.056 : 0);
export const roadAt = (x) => ({ z: ROAD + bend(x), turn: -Math.atan(slope(x)) });

// A box with rounded corners and a soft edge.
const roundedBox = (width, height, depth, radius, edge = 0.03) => {
  const bevel = Math.min(edge, depth / 2 - 0.001, radius);
  const x = width / 2 - bevel;
  const y = height / 2 - bevel;
  const corner = Math.max(0.001, Math.min(radius - bevel * 0.5, x - 0.0005, y - 0.0005));
  const points = [[1, -1, -0.5], [1, 1, 0], [-1, 1, 0.5], [-1, -1, 1]].flatMap(([right, up, start]) => (
    Array.from({ length: 11 }, (_, step) => {
      const angle = (start + step / 20) * Math.PI;
      return new Vector2(right * (x - corner) + Math.cos(angle) * corner, up * (y - corner) + Math.sin(angle) * corner);
    })
  ));
  const geometry = new ExtrudeGeometry(new Shape(points), {
    depth: depth - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 10,
  });
  geometry.translate(0, 0, -(depth - 2 * bevel) / 2);
  return geometry;
};

const cylinder = (radius, height, sides = 18) => new CylinderGeometry(radius, radius, height, sides);

// Real lacquer hides the colour underneath when it's seen from the side, which leaves flat
// roofs grey. Here the shine is only added on top.
const keepColour = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('( 1.0 - material.clearcoat * Fcc )', '1.0');
};

const makeMaterials = () => {
  const glossy = (options) => Object.assign(new MeshPhysicalMaterial({
    metalness: 0.1, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, ...options,
  }), { onBeforeCompile: keepColour });
  const materials = {
    bus: glossy(), trim: glossy(), roof: glossy(), seat: glossy(),
    frame: glossy({ metalness: 0.35 }),
    slab: glossy({ roughness: 0.6, clearcoat: 0.2 }),
    pane: glossy({ roughness: 0.12, metalness: 0, clearcoat: 0.35 }),
    tyre: glossy({ roughness: 0.75, clearcoat: 0, color: '#0a0f16' }),
    glass: glossy({ transparent: true, opacity: 0.2, roughness: 0.04, depthWrite: false, side: DoubleSide }),
    glow: new MeshBasicMaterial(),
  };
  for (let index = 0; index < 4; index += 1) materials[`road${index}`] = glossy();
  return materials;
};

// A blue sky and four soft panels around the stop, seen only as reflections.
const makeSurroundings = (renderer) => {
  const room = new Scene();
  room.background = new Color(0.25, 1, 2.25);
  for (const [width, height, x, y, z, light] of [[10, 3, 0, 8, 1, 5.1], [2, 8, -8, 2, 3, 3.5], [1.2, 9, 8, 2, 2, 6.4], [9, 0.6, 0, 3.5, 9, 2.6]]) {
    const panel = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ color: new Color(light, light, light), side: DoubleSide }));
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }
  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0.02);
  generator.dispose();
  return texture;
};

// Builds the stop and the bus, facing left. Nothing moves here: see busStop.js.
const buildModel = (renderer) => {
  const world = new Scene();
  const materials = makeMaterials();
  const surroundings = makeSurroundings(renderer);
  for (const material of Object.values(materials)) if (material.isMeshPhysicalMaterial) material.envMap = surroundings;

  const add = (parent, geometry, material, [x = 0, y = 0, z = 0] = [], { shadow = true, tilt = 0, turn = 0 } = {}) => {
    const mesh = new Mesh(geometry, typeof material === 'string' ? materials[material] : material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(tilt, turn, 0);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    parent.add(mesh);
    return mesh;
  };
  const group = (parent, x = 0, y = 0, z = 0) => {
    const result = new Group();
    result.position.set(x, y, z);
    parent.add(result);
    return result;
  };
  // A surface that text is drawn on.
  const screen = (width, height) => {
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const texture = new CanvasTexture(canvas);
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const material = new MeshBasicMaterial({ map: texture, transparent: true });
    // The colours go to the screen as they were drawn. Converting them makes light text too heavy.
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <colorspace_fragment>', '');
    };
    return { canvas, texture, context: canvas.getContext('2d'), material };
  };
  const PLAIN = { shadow: false };

  const sun = new DirectionalLight('#fff', 1.3 * Math.PI);
  sun.position.set(-5, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 30 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  world.add(sun);

  // The ground is only a shadow, so the page's own colour is the ground.
  const floor = add(world, new PlaneGeometry(80, 60), new ShadowMaterial({ opacity: 0.3 }), [], { tilt: FLAT });
  floor.castShadow = false;

  [-0.78, -0.26, 0.26, 0.78].forEach((offset, index) => {
    const points = [];
    for (let x = 34; x >= -24; x -= 1) {
      const length = Math.hypot(1, slope(x));
      points.push(new Vector3(x - (slope(x) / length) * offset, 0.06, ROAD + bend(x) + offset / length));
    }
    add(world, new TubeGeometry(new CatmullRomCurve3(points), 260, 0.085, 12), `road${index}`);
  });

  // The pavement and the shelter.
  const stop = group(world);
  add(stop, roundedBox(11.6, 2.9, 0.2, 0.7, 0.06), 'slab', [-0.3, 0.1, 0.35], { tilt: FLAT });
  add(stop, roundedBox(10.4, 0.1, 0.05, 0.05, 0.02), 'trim', [-0.3, 0.205, -0.82], { tilt: FLAT });
  const [left, right, back, height] = [-0.15, 4.75, 1.25, 2.95];
  const middle = (left + right) / 2;
  for (const x of [left, middle, right]) add(stop, cylinder(0.055, height), 'frame', [x, 0.2 + height / 2, back]);
  add(stop, roundedBox(right - left + 0.9, 2.5, 0.2, 0.42, 0.09), 'roof', [middle, height + 0.28, 0.5], { tilt: FLAT });
  add(stop, roundedBox(right - left - 0.1, 0.12, 0.03, 0.06, 0.01), 'glow', [middle, height + 0.165, 0.1], { ...PLAIN, tilt: -FLAT });
  add(stop, roundedBox(2.25, 2.15, 0.05, 0.16, 0.02), 'glass', [3.51, 1.5, back], PLAIN);
  add(stop, roundedBox(1.35, 2.15, 0.05, 0.16, 0.02), 'glass', [right, 1.5, 0.55], { ...PLAIN, turn: Math.PI / 2 });
  add(stop, roundedBox(1.85, 0.52, 0.11, 0.2, 0.05), 'seat', [3.45, 0.72, 0.55], { tilt: FLAT });
  for (const x of [2.8, 4.1]) add(stop, cylinder(0.045, 0.5, 14), 'frame', [x, 0.45, 0.55]);
  const lamp = new PointLight('#fff', 1.3 * Math.PI, 7, 1.6);
  lamp.position.set(2.3, 2.7, 0.3);
  stop.add(lamp);

  // A bag left on the bench: somebody is on their way.
  const bag = group(stop, 3.88, 0.78, 0.55);
  bag.rotation.y = -0.25;
  add(bag, roundedBox(0.6, 0.42, 0.2, 0.07, 0.03), 'bus', [0, 0.21]);
  add(bag, roundedBox(0.1, 0.09, 0.03, 0.02, 0.01), 'trim', [0, 0.27, 0.1]);
  add(bag, new TorusGeometry(0.1, 0.022, 10, 24, Math.PI), 'frame', [0, 0.39]);

  const board = screen(1200, 1000);
  add(stop, roundedBox(2.5, 2.14, 0.16, 0.2, 0.05), 'pane', [1.12, 1.56, back]);
  const boardFace = add(stop, new PlaneGeometry(2.34, 1.95), board.material, [1.12, 1.56, back + 0.083], PLAIN);

  // The stop sign, with the name of the next place under it.
  const sign = group(stop, -5.3, 0.2, -0.2);
  add(sign, cylinder(0.055, 3), 'frame', [0, 1.5]);
  const flag = group(sign, 0, 3);
  add(flag, cylinder(0.56, 0.12, 56), 'bus', [], { tilt: Math.PI / 2 });
  add(flag, new TorusGeometry(0.56, 0.055, 16, 64), 'trim');
  for (const side of [1, -1]) add(flag, roundedBox(0.64, 0.24, 0.05, 0.12, 0.02), 'trim', [0, 0, side * 0.075], PLAIN);
  const plate = screen(512, 176);
  add(sign, roundedBox(1.24, 0.45, 0.07, 0.12, 0.02), 'trim', [0, 2.08, 0.09]);
  add(sign, new PlaneGeometry(1.12, 0.385), plate.material, [0, 2.08, 0.128], PLAIN);

  // The bus.
  const bus = group(world);
  const body = group(bus);
  const [length, width, tall, centre] = [6.4, 2, 2.25, 1.56];
  const face = width / 2;
  add(body, roundedBox(length, width, tall, 0.5, 0.2), 'bus', [0, centre], { tilt: FLAT });
  add(body, roundedBox(length - 0.7, width - 0.5, 0.16, 0.35, 0.05), 'trim', [0.1, centre + tall / 2 + 0.03], { tilt: FLAT });
  add(body, roundedBox(length + 0.03, width + 0.03, 1.02, 0.515, 0.012), 'pane', [0, centre + 0.26], { tilt: FLAT });
  add(body, roundedBox(length - 1.9, 0.07, width + 0.05, 0.035, 0.02), 'trim', [0.85, centre - 0.5]);
  for (const side of [1, -1]) {
    add(body, roundedBox(0.4, 0.13, 0.05, 0.06, 0.02), 'glow', [-length / 2 - 0.015, centre - 0.66, side * 0.42], { ...PLAIN, turn: Math.PI / 2 });
    add(body, roundedBox(0.3, 0.12, 0.05, 0.06, 0.02), 'bus', [length / 2 + 0.015, centre - 0.66, side * 0.42], { ...PLAIN, turn: Math.PI / 2 });
  }

  const doorAt = -1.95;
  const inside = add(body, new PlaneGeometry(1.2, 1.76), 'glow', [doorAt, centre - 0.09, face + 0.022], PLAIN);
  add(body, roundedBox(1.4, 1.95, 0.03, 0.14, 0.01), 'trim', [doorAt, centre - 0.09, face + 0.004], PLAIN);
  const doors = [-1, 1].map((side) => {
    const door = group(body, doorAt + side * 0.3, centre - 0.09, face + 0.045);
    add(door, roundedBox(0.6, 1.78, 0.04, 0.05, 0.01), 'pane', [], PLAIN);
    add(door, roundedBox(0.035, 0.5, 0.03, 0.015, 0.01), 'trim', [-side * 0.2, -0.1, 0.03], PLAIN);
    return { door, slide: (open) => { door.position.x = doorAt + side * (0.3 + open * 0.52); } };
  });

  const side = screen(1024, 150);
  const front = screen(640, 150);
  const name = screen(900, 200);
  add(body, new PlaneGeometry(2.45, 0.359), side.material, [0.62, centre + 0.3, face + 0.024], PLAIN);
  add(body, new PlaneGeometry(1.05, 0.246), front.material, [-length / 2 - 0.024, centre + 0.5], { ...PLAIN, turn: FLAT });
  add(body, new PlaneGeometry(1.71, 0.38), name.material, [0.62, centre - 0.79, face + 0.012], PLAIN);

  const wheels = [-0.72, 2.15].flatMap((x) => [1, -1].map((edge) => {
    const wheel = group(bus, x, 0.5, edge * (face - 0.13));
    add(wheel, cylinder(0.4, 0.3, 36), 'tyre', [], { tilt: Math.PI / 2 }).receiveShadow = false;
    add(wheel, cylinder(0.21, 0.32, 28), 'trim', [], { ...PLAIN, tilt: Math.PI / 2 });
    for (let bolt = 0; bolt < 5; bolt += 1) {
      const angle = (bolt * 2 * Math.PI) / 5;
      add(wheel, cylinder(0.028, 0.34, 8), 'pane', [Math.cos(angle) * 0.12, Math.sin(angle) * 0.12], { ...PLAIN, tilt: Math.PI / 2 });
    }
    return wheel;
  }));

  return {
    world, materials, floor, sign, flag, bus, body, boardFace, doors, inside, wheels,
    screens: { board, plate, side, front, name },
  };
};

export default buildModel;
