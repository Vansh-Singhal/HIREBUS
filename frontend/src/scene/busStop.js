import {
  Color, ColorManagement, PCFShadowMap, PerspectiveCamera, Raycaster, SRGBColorSpace, WebGLRenderer,
} from 'three';
import LOOKS from './looks.js';
import buildModel, { roadAt } from './model.js';
import writeScreens from './screens.js';

// The 3D bus stop. Every bus that pulls in is one of the newest jobs. There is one scene for
// the whole app, and its canvas moves to whichever `.stage` is on screen.
//
// A stage says what to look at with `data-view`:
//   hero   the whole stop, with buses coming and going
//   end    the same, seen from further away and lower
//   door   the door of a waiting bus (signing in)
//   board  the departure board (posting a job, or signing up to hire)
// `data-half` marks a stage that fills half of the page.

ColorManagement.enabled = false;

// Seconds for each part of a visit.
const ARRIVE = 4;
const DOORS = 0.8;
const WAIT = 4.6;
const LEAVE = 3.6;
const PAUSE = 0.5;
const DEPART_AT = ARRIVE + DOORS * 2 + WAIT;
const VISIT = DEPART_AT + LEAVE + PAUSE;
const FIRST_VISIT = 1.15;
// Where the bus appears, stops and disappears.
const [FROM, STOP, TO] = [25, -1.5, -19];
const ROWS = 3;

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const smooth = (value) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

// Where the bus is, how far its doors are open and how far it leans, `clock` seconds into a visit.
const visitAt = (clock) => {
  if (clock < ARRIVE) {
    const left = 1 - clock / ARRIVE;
    const braking = (clock - ARRIVE + 0.7) / 0.7;
    return { x: STOP + (FROM - STOP) * left ** 3, open: 0, lean: braking > 0 ? Math.sin(braking * Math.PI) * 0.018 : 0 };
  }
  if (clock < DEPART_AT) {
    const since = clock - ARRIVE;
    const open = since < DOORS + WAIT ? smooth(since / DOORS) : 1 - smooth((since - DOORS - WAIT) / DOORS);
    return { x: STOP, open, lean: 0 };
  }
  const gone = Math.min(1, (clock - DEPART_AT) / LEAVE);
  return { x: STOP + (TO - STOP) * gone ** 3, open: 0, lean: gone < 0.25 ? -Math.sin(gone * 4 * Math.PI) * 0.014 : 0 };
};

// What browsers call drawing without a graphics card.
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const isSoftware = (gl) => {
  const names = gl.getExtension('WEBGL_debug_renderer_info');
  return SOFTWARE.test(gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
};

// Below this many frames a second, first draw fewer pixels, and then give up.
const SLOWEST = 14;
// Judged after this many frames, or this many milliseconds when they are very slow.
const JUDGE_AFTER = 24;
const JUDGE_WITHIN = 2500;

// Returns null where it can't run well. `onTooSlow` is called if that shows only later.
const createBusStop = (onTooSlow) => {
  let renderer;
  try {
    // Without a graphics card the whole page would be slow, so those computers get a picture. See
    // BusStop.jsx. Not every browser respects this option, so the name is checked as well.
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  } catch {
    return null;
  }
  const stopDrawing = () => {
    renderer.dispose();
    renderer.forceContextLoss();
  };
  if (isSoftware(renderer.getContext())) {
    stopDrawing();
    return null;
  }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');

  const { world, materials, floor, sign, flag, bus, body, boardFace, doors, inside, wheels, screens } = buildModel(renderer);
  const camera = new PerspectiveCamera(26, 1, 0.1, 120);

  // ---- What the screens say
  let jobs = [];
  let current = 0;
  let isHere = false;
  let flip = 1;
  // Words chosen by a page in place of the newest jobs.
  let words = null;
  let look = LOOKS.midnight;
  const jobAt = (row) => {
    if (words?.row) return row ? jobs[(current + row - 1) % jobs.length] : words.row;
    return jobs[(current + row) % jobs.length];
  };
  const write = () => writeScreens(screens, {
    rows: Array.from({ length: ROWS }, (_, row) => jobAt(row)).filter(Boolean),
    heading: words?.heading ?? (isHere ? 'Now boarding' : 'Arriving'),
    side: words?.side,
    plate: words?.plate,
    flip,
  }, look.screen);

  // ---- Colours, which glide when the palette changes
  let fade = 1;
  let before = {};
  let after = null;
  const paint = () => {
    for (const [name, colour] of Object.entries(after)) materials[name].color.lerpColors(before[name], colour, fade);
  };
  const setPalette = (name) => {
    look = LOOKS[name] ?? LOOKS.midnight;
    const { road, screen, shade, light, ...colours } = look;
    const next = Object.fromEntries([...Object.entries(colours), ...road.map((colour, index) => [`road${index}`, colour])]
      .map(([part, colour]) => [part, new Color(colour).convertSRGBToLinear()]));
    fade = after && !motion.matches ? 0 : 1;
    before = Object.fromEntries(Object.keys(next).map((part) => [part, after ? materials[part].color.clone() : next[part]]));
    after = next;
    for (const [part, material] of Object.entries(materials)) material.envMapIntensity = part === 'pane' ? 0.35 : light * 0.9;
    floor.material.opacity = shade;
    write();
    paint();
    drawOnce();
  };

  // ---- The bus
  let clock = FIRST_VISIT;
  // Where a page keeps the bus at the stop, how far its doors are open. Otherwise null.
  let held = null;
  let isOpening = false;
  const pose = () => {
    const { x, open, lean } = held === null ? visitAt(clock) : { x: STOP, open: smooth(held), lean: 0 };
    const { z, turn } = roadAt(x);
    bus.position.set(x, 0.13, z);
    bus.rotation.y = turn;
    bus.visible = x < FROM - 0.1 && x > TO + 0.1;
    // It idles a little, and kneels when the doors open.
    body.position.y = open ? open * -0.05 : Math.sin(performance.now() / 90) * 0.004;
    body.rotation.set(open * 0.018, 0, lean);
    for (const { slide } of doors) slide(open);
    for (const wheel of wheels) wheel.rotation.z = x / 0.4;
    inside.visible = open > 0.01;
    const here = held !== null || (clock >= ARRIVE && clock < DEPART_AT);
    if (here !== isHere) {
      isHere = here;
      write();
    }
  };

  // ---- The camera
  let host = null;
  const wanted = { distance: 20, x: 0, y: 1, z: 0, height: 0.2, turn: -0.4 };
  const seen = { ...wanted };
  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
  let scrolled = 0;

  const aim = () => {
    const { view = 'hero', half } = host.dataset;
    const { aspect } = camera;
    // The distance at which something this wide and tall fills the stage.
    const closeUp = (width, height) => Math.max(height, width / aspect) / 0.4617;
    if (view === 'door') return { x: -2.35, y: 1.62, z: -1.7, turn: -0.3, height: 0.06, distance: closeUp(3.7, 3.3) };
    if (view === 'board') return { x: 1.12, y: 1.6, z: 1.25, turn: -0.17, height: 0.04, distance: closeUp(3.05, 3) };
    if (view === 'step') return { x: -3.45, y: 1.5, z: -1.7, turn: 0, height: 0, distance: 1.7 };

    const portrait = aspect < 0.95;
    const isEnd = view === 'end';
    const whole = portrait
      ? { distance: Math.min(44, 10.5 / (2 * Math.tan(0.2269) * aspect)), x: -1.3, y: -1.65 * (0.46 / aspect), height: 0.3 }
      : { distance: Math.max(17.5, Math.min(26, 32.5 / aspect)), x: aspect > 1.2 ? -1.35 : -0.6, y: 0.35, height: 0.2 };
    if (half !== undefined) whole.y = portrait ? 1.3 : 0.9;
    if (isEnd) {
      whole.distance = Math.max(whole.distance, 24);
      whole.y = 1.5 + whole.distance * 0.095;
    }
    return { ...whole, z: 0, turn: -0.4 };
  };
  const resize = (jump = false) => {
    const { clientWidth, clientHeight } = host ?? {};
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    Object.assign(wanted, aim());
    if (jump) Object.assign(seen, wanted);
    sign.visible = !['door', 'step'].includes(host.dataset.view);
    drawOnce();
  };
  const setView = (view, stage = host) => {
    if (!stage) return;
    stage.dataset.view = view;
    if (stage === host) resize();
  };

  const draw = () => {
    pointer.easedX += (pointer.x - pointer.easedX) * 0.045;
    pointer.easedY += (pointer.y - pointer.easedY) * 0.045;
    const turn = seen.turn + pointer.easedX * 0.13 + scrolled * 0.35;
    const height = seen.height - pointer.easedY * 0.035 + scrolled * 0.3;
    camera.position.set(
      seen.x + Math.sin(turn) * seen.distance * Math.cos(height),
      seen.y + Math.sin(height) * seen.distance,
      seen.z + Math.cos(turn) * seen.distance * Math.cos(height),
    );
    camera.lookAt(seen.x, seen.y, seen.z);
    flag.rotation.y = motion.matches ? 0 : Math.sin(performance.now() / 1900) * 0.22 - 0.25;
    renderer.render(world, camera);
  };

  // ---- Running, only while a stage is on screen
  let isVisible = false;
  let frame = 0;
  let last = 0;
  const drawOnce = () => {
    if (!host || (frame && !motion.matches)) return;
    requestAnimationFrame(() => {
      if (!host) return;
      if (motion.matches) {
        // At rest: a bus at the stop with its doors open.
        clock = ARRIVE + DOORS + 1;
        Object.assign(seen, wanted);
      }
      pose();
      draw();
    });
  };
  // Judges the speed from many frames together, so one slow moment doesn't count.
  let judged = 0;
  let spent = 0;
  const isTooSlow = (now) => {
    judged += 1;
    // At most half a second for one frame, so waking from sleep doesn't look slow.
    spent += Math.max(0, Math.min(500, now - last));
    if (judged < JUDGE_AFTER && spent < JUDGE_WITHIN) return false;
    const rate = judged / (spent / 1000);
    judged = 0;
    spent = 0;
    if (rate >= SLOWEST) return false;
    if (renderer.getPixelRatio() <= 1) return true;
    renderer.setPixelRatio(1);
    resize(true);
    return false;
  };
  const tick = (now) => {
    if (!isVisible || !host || document.hidden || motion.matches) {
      frame = 0;
      return;
    }
    if (isTooSlow(now)) {
      frame = 0;
      onTooSlow();
      stopDrawing();
      return;
    }
    const passed = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (held === null) clock += passed;
    else if (isOpening) held = Math.min(1, held + passed * 1.5);
    const follow = 1 - Math.exp(-passed * (host.dataset.view === 'step' ? 4.5 : 3.2));
    for (const key of Object.keys(wanted)) seen[key] += (wanted[key] - seen[key]) * follow;
    if (clock > VISIT) {
      clock = 0;
      current = (current + 1) % Math.max(1, jobs.length);
      flip = 0;
    }
    if (flip < 1) {
      flip = Math.min(1, flip + passed * 1.3);
      write();
    }
    pose();
    if (fade < 1) {
      fade = Math.min(1, fade + passed * 1.6);
      paint();
    }
    const box = host.getBoundingClientRect();
    scrolled = host.dataset.view === 'hero' && host.dataset.half === undefined ? Math.max(0, Math.min(1, -box.top / box.height)) : 0;
    draw();
    frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (frame || !host || !isVisible || motion.matches || document.hidden) return;
    last = performance.now();
    judged = 0;
    spent = 0;
    frame = requestAnimationFrame(tick);
  };

  const moveTo = (stage) => {
    host = stage;
    host.append(canvas);
    host.classList.add('is-live');
    isVisible = true;
    resize(true);
    wake();
  };
  const stages = new Set();
  const watch = new IntersectionObserver((entries) => {
    const [next] = entries.filter(({ isIntersecting }) => isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    if (next) {
      if (host !== next.target) moveTo(next.target);
      isVisible = true;
      wake();
    } else if (entries.some(({ target }) => target === host)) isVisible = false;
  }, { threshold: [0, 0.02, 0.2] });
  const measure = new ResizeObserver(() => resize());

  window.addEventListener('pointermove', ({ pointerType, clientX, clientY }) => {
    if (pointerType === 'touch') return;
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = (clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  document.addEventListener('visibilitychange', wake);
  motion.addEventListener('change', () => {
    drawOnce();
    wake();
  });

  // ---- The bus and the board open the job they show
  let onOpen = () => {};
  const ray = new Raycaster();
  const jobUnder = ({ clientX, clientY }) => {
    if (!host || host.dataset.half !== undefined || !jobs.length) return null;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera({ x: ((clientX - box.left) / box.width) * 2 - 1, y: ((clientY - box.top) / box.height) * -2 + 1 }, camera);
    const [onBoard] = ray.intersectObject(boardFace);
    if (onBoard) {
      const y = (1 - onBoard.uv.y) * 1000 - 190;
      return y < 0 ? null : jobAt(Math.min(ROWS - 1, Math.floor(y / 262)));
    }
    return bus.visible && ray.intersectObject(body, true).length ? jobAt(0) : null;
  };
  canvas.addEventListener('pointermove', (event) => { canvas.style.cursor = jobUnder(event) ? 'pointer' : ''; });
  canvas.addEventListener('click', (event) => {
    const job = jobUnder(event);
    if (job) onOpen(job);
  });

  // The words are drawn again once their font is here.
  Promise.all(['500', '600'].map((weight) => document.fonts.load(`${weight} 40px "Funnel Display"`)))
    .then(() => {
      write();
      drawOnce();
    })
    .catch(() => {});

  const isStill = () => motion.matches || !host || !frame;

  return {
    setPalette,
    setView,
    // `{ _id, title, place, salary }` for each job.
    setJobs: (next, open) => {
      jobs = next;
      onOpen = open;
      current %= Math.max(1, jobs.length);
      write();
      drawOnce();
    },
    setWords: (next) => {
      words = next;
      write();
      drawOnce();
    },
    // Opens the doors and steps on board. Resolves when it is time to move on.
    openDoors: () => new Promise((resolve) => {
      if (isStill()) {
        resolve();
        return;
      }
      isOpening = true;
      setTimeout(setView, 420, 'step');
      setTimeout(resolve, 1250);
    }),
    // The bus drives off with what is on its side.
    depart: () => new Promise((resolve) => {
      if (isStill()) {
        resolve();
        return;
      }
      held = null;
      clock = DEPART_AT;
      setView('hero');
      setTimeout(resolve, 2300);
    }),
    // Shows the scene in `stage`. Returns a function that takes it out again.
    mount: (stage) => {
      const { view, half } = stage.dataset;
      if (!stages.size) {
        words = null;
        isOpening = false;
        const isHeld = half !== undefined || view === 'door' || view === 'board';
        if (isHeld) held = 0;
        else if (held !== null) {
          held = null;
          clock = FIRST_VISIT;
        }
        write();
        moveTo(stage);
      }
      stages.add(stage);
      watch.observe(stage);
      measure.observe(stage);
      return () => {
        stages.delete(stage);
        watch.unobserve(stage);
        measure.unobserve(stage);
        if (host !== stage) return;
        host = null;
        isVisible = false;
        canvas.remove();
      };
    },
  };
};

export default createBusStop;
