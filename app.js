import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = (id) => document.getElementById(id);
const COLOR = {
  bone: new THREE.Color(0xE9DFC9),
  teeth: new THREE.Color(0xF6F2EA),
  cartilage: new THREE.Color(0xBCD4D8),
  muscle: new THREE.Color(0xB0544A),
  tendon: new THREE.Color(0xE2D6BF),
  // Слой «Половые органы» — по виду ткани (столбец kind в data/repro.csv)
  organ: new THREE.Color(0xC98577),
  fat: new THREE.Color(0xE8C9A6),
  gland: new THREE.Color(0xE0A090),
  duct: new THREE.Color(0xD9776A),
  nipple: new THREE.Color(0xA8614F),
  peritoneum: new THREE.Color(0xC4B2CC),
  ligament: new THREE.Color(0xD3AFA4),
  hover: new THREE.Color(0x2F6F8F),
  mark: new THREE.Color(0xB8392B),       // выбор кости
  markMuscle: new THREE.Color(0xF2C14E), // выбор мышцы: красный на красной мышце не виден
  ok: new THREE.Color(0x2E7D4F),
};
const SIDE_RU = { r: 'правая', l: 'левая' };
// Слои модели: данные и 3D-файл. Мышцы грузятся только когда нужны.
const LAYERS = {
  bones: { json: 'data/skeleton.json', glb: 'models/skeleton.glb', ru: 'кости' },
  muscles: { json: 'data/muscles.json', glb: 'models/muscles.glb', ru: 'мышцы' },
  repro: { json: 'data/repro.json', glb: 'models/repro.glb', ru: 'половые органы' },
};
const LAYER_TITLE = { bones: 'Кости', muscles: 'Мышцы', repro: 'Половые органы' };
// Внутренние кости: на модели их не нажать, в режиме «Найди» не спрашиваем.
const HIDDEN_INSIDE = new Set(['Malleus', 'Incus', 'Stapes', 'Sinus of frontal bone', 'Sinus of sphenoid bone']);
// Мышцы, у которых снаружи видно меньше этой доли поверхности, в «Найди» не спрашиваем (считает export_muscles.py).
const MIN_EXPOSURE_FIND = 0.03;
// Если выбрана мышца глубже этого порога, остальные мышцы становятся прозрачными.
const DEEP_EXPOSURE = 0.2;
const GHOST_OPACITY = 0.3;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  data: null,
  info: new Map(),          // ключ названия -> описание части (есть ещё до загрузки 3D)
  meshes: [],
  byKey: new Map(),
  layer: { bones: 'on', muscles: 'off', repro: 'off' },   // on | ghost | off
  sex: 'm',                 // m | f — какие половые органы показывать
  loading: {},              // слой -> Promise загрузки 3D
  mode: 'atlas',
  first: 'la',
  selected: new Set(),      // выбранные меши (атлас)
  hovered: null,
  hiddenRegions: new Set(),
  hiddenMeshes: new Set(),
  isolate: false,
  quiz: null,
};

/* ---------- 3D-сцена ---------- */
const canvas = $('view');
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 50);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.screenSpacePanning = true;

scene.add(new THREE.HemisphereLight(0xffffff, 0x7d8d96, 1.6));
const key = new THREE.DirectionalLight(0xfff6e8, 2.2);
const rim = new THREE.DirectionalLight(0xdbe8ff, 1.0);
rim.position.set(2, 1, -3);
scene.add(rim);
// Ключевой свет следует за камерой, чтобы модель всегда была освещена спереди.
scene.add(camera);
camera.add(key);
key.position.set(-0.6, 0.8, 0.4);

function resize() {
  const { clientWidth: w, clientHeight: h } = stage;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);

let camAnim = null;
// drop — на какую долю высоты экрана опустить модель (чтобы её не закрывала карточка сверху).
// viewDir — откуда смотреть (если не задано, камера сохраняет свой угол).
function frameBox(box, pad = 1.15, animate = true, drop = 0, viewDir = null) {
  if (box.isEmpty()) return;
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const fitH = sphere.radius / Math.sin(fov / 2);
  const fitW = fitH / Math.min(1, camera.aspect);
  const dist = Math.max(fitH, fitW) * pad;
  const dir = viewDir ? viewDir.clone().normalize() : camera.position.clone().sub(controls.target).normalize();
  const toPos = sphere.center.clone().add(dir.multiplyScalar(dist));
  const toTarget = sphere.center.clone();
  if (drop) {
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const shift = up.multiplyScalar(2 * dist * Math.tan(fov / 2) * drop);
    toPos.add(shift); toTarget.add(shift);
  }
  if (!animate || reduceMotion) {
    camera.position.copy(toPos); controls.target.copy(toTarget); camAnim = null; return;
  }
  camAnim = { t0: performance.now(), dur: 650,
    fromPos: camera.position.clone(), fromTarget: controls.target.clone(), toPos, toTarget };
}
function boxOf(meshes) {
  const box = new THREE.Box3();
  meshes.forEach((m) => box.expandByObject(m));
  return box;
}
function visibleMeshes() { return state.meshes.filter((m) => m.visible); }

function loop(now) {
  if (camAnim) {
    const k = Math.min(1, (now - camAnim.t0) / camAnim.dur);
    const e = 1 - Math.pow(1 - k, 3);
    camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, e);
    controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, e);
    if (k === 1) camAnim = null;
  }
  controls.update();
  if (canvas.width && canvas.height) renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

/* ---------- Загрузка ---------- */
const draco = new DRACOLoader().setDecoderPath('vendor/three/addons/libs/draco/gltf/');
const loader = new GLTFLoader().setDRACOLoader(draco);

async function load() {
  const all = await Promise.all(Object.values(LAYERS).map(async (l) => (await fetch(l.json)).json()));
  state.data = {
    regions: all.flatMap((d) => d.regions),
    order: all.flatMap((d) => d.order),
    parts: Object.assign({}, ...all.map((d) => d.parts)),
  };
  // Описание по ключу; у парных мышц «открытость» — лучшая из двух сторон.
  for (const p of Object.values(state.data.parts)) {
    const prev = state.info.get(p.key);
    if (!prev) state.info.set(p.key, { ...p });
    else if ((p.exposure ?? 1) > (prev.exposure ?? 1)) prev.exposure = p.exposure;
  }
  buildAtlasList();
  buildQuizRegions();
  await ensureLayer('bones');
  resize();
  camera.position.set(0, 1, 4);
  frameBox(boxOf(state.meshes), 1.05, false);
  controls.saveState();
  $('loading').hidden = true;
}

function ensureLayer(layer) {
  if (state.loading[layer]) return state.loading[layer];
  const pill = $('layerLoading');
  if (layer !== 'bones') { pill.textContent = `Загружаю ${LAYERS[layer].ru}…`; pill.hidden = false; }
  state.loading[layer] = loader.loadAsync(LAYERS[layer].glb).then((gltf) => {
    const parts = state.data.parts;
    const ids = Object.keys(parts).filter((id) => parts[id].layer === layer);
    const sanitized = new Map(ids.map((id) => [THREE.PropertyBinding.sanitizeNodeName(id), id]));
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      let n = o, id = null;
      while (n && !id) {
        const nm = n.userData?.name ?? n.name;
        id = parts[nm]?.layer === layer ? nm : sanitized.get(n.name) ?? null;
        n = n.parent;
      }
      if (!id) return;
      const part = parts[id];
      const base = baseColor(part);
      o.material = new THREE.MeshStandardMaterial({ color: base.clone(), roughness: layer === 'muscles' ? 0.6 : 0.72, metalness: 0,
        side: isSheet(part) ? THREE.DoubleSide : THREE.FrontSide });
      o.userData = { id, part, base };
      state.meshes.push(o);
      if (!state.byKey.has(part.key)) state.byKey.set(part.key, []);
      state.byKey.get(part.key).push(o);
    });
    scene.add(gltf.scene);
    pill.hidden = true;
    paint();
  }).catch((err) => {
    pill.textContent = `Не удалось загрузить ${LAYERS[layer].ru}: ${err.message}`;
    delete state.loading[layer];
    throw err;
  });
  return state.loading[layer];
}

const REPRO_COLOR = { o: 'organ', l: 'ligament', f: 'fat', g: 'gland', d: 'duct', n: 'nipple', p: 'peritoneum' };
// Брюшинные листки (широкая связка, брыжейка яичника) всегда полупрозрачны: иначе закрывают матку и яичники.
const SHEET_OPACITY = 0.35;
const isSheet = (part) => part.kind === 'p';
function baseColor(part) {
  if (part.layer === 'muscles') return part.kind === 't' ? COLOR.tendon : COLOR.muscle;
  if (part.layer === 'repro') return COLOR[REPRO_COLOR[part.kind] ?? 'organ'];
  if (part.region === 'teeth') return COLOR.teeth;
  if (part.region === 'cartilage' || /cartilage/i.test(part.key)) return COLOR.cartilage;
  return COLOR.bone;
}
const hlColor = (part) => (part.layer === 'bones' ? COLOR.mark : COLOR.markMuscle);
const partOf = (k) => state.info.get(k);
const sexOk = (p) => !p.sex || p.sex === state.sex;
function noun(part) {
  if (part.layer === 'bones') return 'кость';
  return part.layer === 'muscles' && part.kind !== 't' ? 'мышца' : 'структура';
}

/* ---------- Раскраска и видимость ---------- */
// Что сделать прозрачным, чтобы выбранную структуру было видно:
// выбран орган — прозрачны мышцы; выбрана мышца — прозрачны органы;
// выбрана глубокая структура — прозрачны и соседи по её слою.
function ghostRule() {
  if (state.mode !== 'atlas') return null;
  for (const m of state.selected) {
    const p = m.userData.part;
    if (p.layer === 'bones') continue;
    // Части органов из HuBMAP частично перекрывают друг друга (дно и тело матки) — для органов всегда «глубоко».
    return { layer: p.layer, deep: p.layer === 'repro' || (partOf(p.key).exposure ?? 1) < DEEP_EXPOSURE };
  }
  return null;
}
function paint() {
  const q = state.quiz;
  const ghost = ghostRule();
  for (const m of state.meshes) {
    const { part, base } = m.userData;
    const mat = m.material;
    const hl = hlColor(part);
    let color = base, emissive = 0, emColor = COLOR.hover, opacity = 1, lerpHl = false;

    if (!sexOk(part)) { m.visible = false; continue; }
    if (state.mode === 'quiz' && q) {
      const inQuiz = q.regions.has(part.region);
      // Когда спрашиваем мышцы или органы, кости остаются для ориентира, но их не выбрать.
      m.visible = inQuiz || (q.hasSoft && part.layer === 'bones');
      m.userData.pickable = inQuiz;
      if (!inQuiz) { if (q.mode === 'name' && q.current) opacity = 0.28; }
      else if (q.reveal?.has(m)) { color = COLOR.ok; emissive = 0.2; emColor = COLOR.ok; }
      else if (q.wrongPick === m) { color = hl; emissive = 0.25; emColor = hl; }
      else if (q.mode === 'name' && q.current && part.key === q.current) { color = hl; emissive = 0.25; emColor = hl; }
      else if (q.mode === 'name' && q.current) { opacity = 0.28; }
      if (q.mode === 'find' && m === state.hovered && !q.answered) { emissive = 0.3; }
      if (isSheet(part) && part.key !== q.current) opacity = Math.min(opacity, SHEET_OPACITY);
    } else {
      const layerMode = state.layer[part.layer];
      m.userData.pickable = true;
      m.visible = layerMode !== 'off' && !state.hiddenRegions.has(part.region) && !state.hiddenMeshes.has(m)
        && (!state.isolate || state.selected.has(m));
      const sel = state.selected.has(m);
      if (!sel && layerMode === 'ghost') opacity = GHOST_OPACITY;
      if (!sel && isSheet(part)) opacity = Math.min(opacity, SHEET_OPACITY);
      // Чужой слой (мышцы над органом) — почти невидим, свой слой — полупрозрачен, кости — для ориентира.
      if (!sel && ghost && part.layer !== 'bones' && part.layer !== ghost.layer) opacity = Math.min(opacity, 0.1);
      if (!sel && ghost?.deep && part.layer === ghost.layer) opacity = Math.min(opacity, 0.22);
      if (!sel && ghost?.deep && part.layer === 'bones') opacity = Math.min(opacity, 0.3);
      if (sel) { lerpHl = true; emissive = 0.18; emColor = hl; }
      else if (m === state.hovered) { emissive = 0.35; }
    }
    if (lerpHl) mat.color.lerpColors(base, hl, part.layer === 'muscles' ? 0.85 : 0.6);
    else mat.color.copy(color);
    mat.emissive.copy(emColor).multiplyScalar(emissive);
    if (mat.transparent !== opacity < 1) { mat.transparent = opacity < 1; mat.needsUpdate = true; }
    mat.opacity = opacity;
    mat.depthWrite = opacity === 1;
  }
  $('isolateBtn').disabled = $('hideBtn').disabled = state.selected.size === 0;
  $('isolateBtn').textContent = state.isolate ? 'Вернуть остальные' : 'Только выбранная';
}

/* ---------- Выбор мышью ---------- */
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const targets = visibleMeshes().filter((m) => !m.material.transparent && m.userData.pickable !== false);
  return ray.intersectObjects(targets, false)[0]?.object ?? null;
}

let down = null, hoverQueued = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
  down = null;
  const m = pick(e);
  if (state.mode === 'atlas') {
    if (m) selectMeshes([m]); else clearSelection();
  } else if (state.quiz?.mode === 'find' && !state.quiz.answered && m) {
    answerFind(m);
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (e.buttons) return;
  hoverQueued = e;
  requestAnimationFrame(() => {
    if (!hoverQueued) return;
    const ev = hoverQueued; hoverQueued = null;
    const m = pick(ev);
    if (m !== state.hovered) { state.hovered = m; paint(); }
    const label = $('hoverLabel');
    const show = m && state.mode === 'atlas';
    label.hidden = !show;
    canvas.style.cursor = m ? 'pointer' : '';
    if (show) {
      const r = stage.getBoundingClientRect();
      label.style.left = `${ev.clientX - r.left}px`;
      label.style.top = `${ev.clientY - r.top}px`;
      label.textContent = m.userData.part.la;
    }
  });
});
canvas.addEventListener('pointerleave', () => {
  state.hovered = null; $('hoverLabel').hidden = true; paint();
});

/* ---------- Слои ---------- */
document.querySelectorAll('.layer-row').forEach((row) => {
  row.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setLayer(row.dataset.layer, b.dataset.mode)));
});
async function setLayer(layer, mode) {
  state.layer[layer] = mode;
  document.querySelectorAll(`.layer-row[data-layer="${layer}"] button`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  document.querySelectorAll(`.layer-group[data-layer="${layer}"]`).forEach((g) => { g.hidden = mode === 'off'; });
  if (mode === 'off') {
    const keep = [...state.selected].filter((m) => m.userData.part.layer !== layer);
    if (keep.length !== state.selected.size) {
      if (keep.length) selectMeshes(keep); else clearSelection();
    }
  }
  paint();
  if (mode !== 'off') await ensureLayer(layer);
}

/* ---------- Атлас ---------- */
function selectMeshes(meshes, focus = false) {
  state.selected = new Set(meshes);
  if (state.isolate && !meshes.length) state.isolate = false;
  meshes.forEach((m) => state.hiddenMeshes.delete(m));
  const part = meshes[0]?.userData.part;
  if (part && state.hiddenRegions.has(part.region)) toggleRegion(part.region, true);
  paint();
  showTag(meshes);
  markList(part?.key);
  if (focus && meshes.length) frameBox(boxOf(meshes), 2.4, true, 0, bestView(meshes));
}
// Сторона, с которой мышцу лучше видно (посчитано при выгрузке). Для полностью скрытых —
// со стороны, где мышца лежит относительно оси тела. Немного сверху, чтобы вид был естественнее.
let bodyCenter = null;
function bestView(meshes) {
  if (meshes[0].userData.part.layer === 'bones') return null;
  const v = new THREE.Vector3();
  meshes.forEach((m) => { const d = m.userData.part.view; if (d) v.add(new THREE.Vector3(...d)); });
  v.y = 0;
  if (v.length() < 0.2) {
    bodyCenter ??= boxOf(state.meshes.filter((m) => m.userData.part.layer === 'bones')).getCenter(new THREE.Vector3());
    const c = boxOf(meshes).getCenter(new THREE.Vector3());
    v.set(c.x - bodyCenter.x, 0, c.z - bodyCenter.z);
    if (meshes.length > 1) v.x = 0;   // пара мышц: смотрим спереди или сзади, а не сбоку
    if (v.length() < 1e-4) return null;
  }
  v.normalize();
  v.y = 0.25;
  return v;
}
async function selectKey(k) {
  const p = partOf(k);
  if (state.layer[p.layer] !== 'on') await setLayer(p.layer, 'on');
  else await ensureLayer(p.layer);
  selectMeshes(state.byKey.get(k) ?? [], true);
}
function clearSelection() {
  state.selected.clear(); state.isolate = false;
  paint(); $('tag').hidden = true; markList(null);
}
function regionOf(keyName) { return state.data.regions.find((r) => r.key === keyName); }
const keysOfRegion = (regKey) => state.data.order.filter((k) => partOf(k).region === regKey);

function showTag(meshes) {
  const tag = $('tag');
  if (!meshes.length) { tag.hidden = true; return; }
  const part = meshes[0].userData.part;
  const all = state.byKey.get(part.key);
  const reg = regionOf(part.region);
  let side;
  if (meshes.length === 1 && part.side) side = `Сторона: ${SIDE_RU[part.side]}`;
  else if (part.layer === 'bones') side = all.length > 1 ? 'Парная кость' : 'Непарная';
  else side = all.length > 1 ? 'Парная' : 'Непарная';
  $('tagLa').textContent = part.la;
  $('tagRu').textContent = part.ru;
  $('tagMeta').innerHTML = `${side} · ${reg.ru} <i>(${reg.la})</i>`;
  tag.classList.toggle('is-muscle', part.layer === 'muscles');
  tag.hidden = false;
  tag.style.animation = 'none'; void tag.offsetWidth; tag.style.animation = '';
}

function buildAtlasList() {
  const wrap = $('regionList');
  wrap.innerHTML = '';
  for (const layer of Object.keys(LAYERS)) {
    const group = document.createElement('div');
    group.className = 'layer-group';
    group.dataset.layer = layer;
    group.hidden = state.layer[layer] === 'off';
    group.innerHTML = `<h3 class="layer-h">${LAYER_TITLE[layer]}</h3>`;
    for (const reg of state.data.regions.filter((r) => r.layer === layer)) {
      const keys = keysOfRegion(reg.key);
      const sec = document.createElement('section');
      sec.className = 'region';
      sec.dataset.region = reg.key;
      if (reg.sex) { sec.dataset.sex = reg.sex; sec.classList.toggle('other-sex', reg.sex !== state.sex); }
      sec.innerHTML = `
        <div class="region-head">
          <input type="checkbox" checked aria-label="Показывать отдел «${reg.ru}»">
          <span class="region-title">${reg.ru}<i>${reg.la}</i></span>
          <span class="region-count">${keys.length}</span>
          <button class="region-toggle" aria-expanded="false" aria-label="Список отдела «${reg.ru}»">▾</button>
        </div>
        <ul class="bones" hidden></ul>`;
      const ul = sec.querySelector('ul');
      for (const k of keys) {
        const p = partOf(k);
        const li = document.createElement('li');
        li.dataset.key = k;
        li.dataset.search = `${p.ru} ${p.la}`.toLowerCase();
        li.innerHTML = `<button><span class="b-first"></span><span class="b-second"></span></button>`;
        li.querySelector('button').addEventListener('click', () => selectKey(k));
        ul.append(li);
      }
      sec.querySelector('input').addEventListener('change', (e) => toggleRegion(reg.key, e.target.checked));
      const tbtn = sec.querySelector('.region-toggle');
      tbtn.addEventListener('click', () => {
        const open = ul.hidden;
        ul.hidden = !open; tbtn.setAttribute('aria-expanded', String(open)); tbtn.textContent = open ? '▴' : '▾';
      });
      group.append(sec);
    }
    wrap.append(group);
  }
  setFirst(state.first);
}
function toggleRegion(regKey, on) {
  if (on) state.hiddenRegions.delete(regKey); else state.hiddenRegions.add(regKey);
  const cb = document.querySelector(`.region[data-region="${regKey}"] input`);
  if (cb) cb.checked = on;
  paint();
}
function markList(keyName) {
  document.querySelectorAll('.bones button[aria-current]').forEach((b) => b.removeAttribute('aria-current'));
  if (!keyName) return;
  const li = document.querySelector(`.bones li[data-key="${CSS.escape(keyName)}"]`);
  if (!li) return;
  const ul = li.parentElement;
  if (ul.hidden) ul.parentElement.querySelector('.region-toggle').click();
  li.querySelector('button').setAttribute('aria-current', 'true');
  li.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
}
function setFirst(lang) {
  state.first = lang;
  $('regionList').className = `regions first-${lang}`;
  document.querySelectorAll('.lang-switch .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.first === lang)));
  document.querySelectorAll('.bones li').forEach((li) => {
    const p = partOf(li.dataset.key);
    li.querySelector('.b-first').textContent = lang === 'la' ? p.la : p.ru;
    li.querySelector('.b-second').textContent = lang === 'la' ? p.ru : p.la;
  });
}
document.querySelectorAll('.lang-switch .chip').forEach((c) => c.addEventListener('click', () => setFirst(c.dataset.first)));

$('search').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('.region').forEach((sec) => {
    let hits = 0;
    sec.querySelectorAll('li').forEach((li) => {
      const hit = !q || li.dataset.search.includes(q);
      li.hidden = !hit; hits += hit;
    });
    const ul = sec.querySelector('ul');
    const btn = sec.querySelector('.region-toggle');
    if (q) { ul.hidden = hits === 0; sec.hidden = hits === 0; }
    else { sec.hidden = false; ul.hidden = true; btn.textContent = '▾'; btn.setAttribute('aria-expanded', 'false'); }
  });
});

$('resetView').addEventListener('click', () => frameBox(boxOf(visibleMeshes().length ? visibleMeshes() : state.meshes), 1.05));
$('hideBtn').addEventListener('click', () => {
  state.selected.forEach((m) => state.hiddenMeshes.add(m));
  state.isolate = false; clearSelection();
});
$('isolateBtn').addEventListener('click', () => {
  state.isolate = !state.isolate; paint();
  if (state.isolate) frameBox(boxOf([...state.selected]), 1.6);
});
$('showAllBtn').addEventListener('click', () => {
  state.hiddenMeshes.clear(); state.isolate = false;
  state.data.regions.forEach((r) => toggleRegion(r.key, true));
  paint();
});

/* ---------- Вкладки ---------- */
document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => setMode(t.dataset.mode)));
function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.mode === mode)));
  $('atlasPanel').hidden = mode !== 'atlas';
  $('quizPanel').hidden = mode !== 'quiz';
  $('viewTools').hidden = mode !== 'atlas';
  $('tag').hidden = true;
  $('hoverLabel').hidden = true;
  if (mode === 'atlas') {
    state.quiz = null; $('quizCard').hidden = true; $('score').hidden = true;
    state.selected.clear(); markList(null);
  }
  paint();
  frameBox(boxOf(visibleMeshes()), 1.05);
}

/* ---------- Тренажёр ---------- */
function buildQuizRegions() {
  const wrap = $('quizRegions');
  wrap.innerHTML = '';
  for (const layer of Object.keys(LAYERS)) {
    const h = document.createElement('p');
    h.className = 'quiz-layer-h';
    h.textContent = LAYER_TITLE[layer];
    wrap.append(h);
    for (const reg of state.data.regions.filter((r) => r.layer === layer)) {
      const n = keysOfRegion(reg.key).length;
      const lab = document.createElement('label');
      if (reg.sex) { lab.dataset.sex = reg.sex; lab.classList.toggle('other-sex', reg.sex !== state.sex); }
      lab.innerHTML = `<input type="checkbox" value="${reg.key}" ${['skull', 'upper', 'lower'].includes(reg.key) ? 'checked' : ''}>
        <span>${reg.ru}</span><small>${n}</small>`;
      wrap.append(lab);
    }
  }
}

/* ---------- Мужская / женская модель ---------- */
document.querySelectorAll('.sex-switch button').forEach((b) => b.addEventListener('click', () => setSex(b.dataset.sex)));
async function setSex(sex) {
  state.sex = sex;
  document.querySelectorAll('.sex-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sex === sex)));
  document.querySelectorAll('[data-sex]').forEach((el) => {
    if (el.closest('.sex-switch')) return;
    const other = el.dataset.sex !== sex;
    el.classList.toggle('other-sex', other);
    if (other && el.matches('label')) el.querySelector('input').checked = false;
  });
  $('sexNote').hidden = sex !== 'f';
  // Другой пол — показываем его органы; выбор органов другого пола снимаем.
  const keep = [...state.selected].filter((m) => sexOk(m.userData.part));
  if (keep.length !== state.selected.size) { if (keep.length) selectMeshes(keep); else clearSelection(); }
  if (state.layer.repro === 'off') await setLayer('repro', 'on');
  else paint();
}
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const canFind = (k) => {
  const p = partOf(k);
  return !HIDDEN_INSIDE.has(k) && !isSheet(p) && (p.exposure ?? 1) >= MIN_EXPOSURE_FIND;
};

$('quizStart').addEventListener('click', startQuiz);
async function startQuiz() {
  const regions = new Set([...document.querySelectorAll('#quizRegions input:checked')].map((i) => i.value));
  if (!regions.size) { alertLine('Отметьте хотя бы один отдел.'); return; }
  const mode = document.querySelector('input[name="qmode"]:checked').value;
  let keys = state.data.order.filter((k) => regions.has(partOf(k).region) && sexOk(partOf(k)));
  if (mode === 'find') keys = keys.filter(canFind);
  if (!keys.length) { alertLine('В выбранных отделах нет вопросов для этого режима.'); return; }
  const layers = new Set(keys.map((k) => partOf(k).layer));
  const hasSoft = [...layers].some((l) => l !== 'bones');
  for (const l of layers) {
    if (!state.loading[l]) alertLine(`Загружаю ${LAYERS[l].ru}…`);
    try { await ensureLayer(l); } catch { alertLine(`Не удалось загрузить ${LAYERS[l].ru}.`); return; }
  }
  state.quiz = { mode, regions, hasSoft, queue: shuffle(keys), right: 0, total: 0, current: null, answered: false, missed: new Set() };
  $('quizStart').textContent = 'Начать заново';
  $('score').hidden = false;
  paint();
  frameQuizAll();
  nextQuestion();
}
function frameQuizAll() {
  const find = state.quiz?.mode === 'find';
  frameBox(boxOf(visibleMeshes()), find ? 1.3 : 1.05, true, find ? 0.09 : 0);
}
function alertLine(text) {
  const card = $('quizCard');
  card.hidden = false;
  $('quizQ').textContent = text; $('quizTarget').textContent = ''; $('quizOptions').innerHTML = '';
  $('quizFeedback').textContent = '';
  ['quizHint', 'quizSkip', 'quizNext'].forEach((id) => { $(id).hidden = true; });
}
function updateScore() {
  const q = state.quiz;
  $('scoreRight').textContent = q.right;
  $('scoreTotal').textContent = q.total;
  $('scoreLeft').textContent = q.queue.length + (q.current && !q.answered ? 1 : 0);
}
function nextQuestion() {
  const q = state.quiz;
  q.reveal = null; q.wrongPick = null; q.answered = false;
  if (!q.queue.length) { finishQuiz(); return; }
  q.current = q.queue.shift();
  const p = partOf(q.current);
  $('quizCard').hidden = false;
  $('quizFeedback').textContent = ''; $('quizFeedback').className = 'quiz-feedback';
  $('quizHint').hidden = false; $('quizSkip').hidden = false; $('quizNext').hidden = true;
  $('quizHint').disabled = false;

  $('quizCard').classList.toggle('at-top', q.mode === 'find');
  if (q.mode === 'name') {
    $('quizQ').textContent = `Как называется выделенная ${noun(p)}? Выберите латинское название.`;
    $('quizTarget').textContent = '';
    const options = shuffle([q.current, ...pickDistractors(q.current, 3)]);
    const box = $('quizOptions');
    box.innerHTML = '';
    for (const k of options) {
      const b = document.createElement('button');
      b.textContent = partOf(k).la; b.dataset.key = k;
      b.addEventListener('click', () => answerName(k, b));
      box.append(b);
    }
    paint();
    // У парной структуры приближаем одну сторону (правую), подсвечены обе.
    const meshes = state.byKey.get(q.current);
    const one = [meshes.find((m) => m.userData.part.side === 'r') ?? meshes[0]];
    frameBox(boxOf(one), 3.2, true, 0, bestView(one));
    box.querySelector('button').focus({ preventScroll: true });
  } else {
    $('quizQ').textContent = 'Найдите на модели и нажмите:';
    $('quizTarget').textContent = p.la;
    $('quizOptions').innerHTML = '';
    paint();
  }
  updateScore();
}
function pickDistractors(k, n) {
  const p = partOf(k);
  const pool = state.data.order.filter((x) => x !== k && partOf(x).la !== p.la && partOf(x).layer === p.layer && sexOk(partOf(x)));
  const same = shuffle(pool.filter((x) => partOf(x).region === p.region));
  const other = shuffle(pool.filter((x) => partOf(x).region !== p.region));
  return [...same, ...other].slice(0, n);
}
function settle(correct) {
  const q = state.quiz;
  q.answered = true; q.total++;
  if (correct) q.right++;
  else if (!q.missed.has(q.current) || q.queue.at(-1) !== q.current) { q.missed.add(q.current); q.queue.push(q.current); }
  $('quizHint').hidden = true; $('quizSkip').hidden = true; $('quizNext').hidden = false;
  $('quizNext').focus({ preventScroll: true });
  updateScore();
}
function feedback(ok, k, prefix) {
  const p = partOf(k);
  const f = $('quizFeedback');
  f.className = `quiz-feedback ${ok ? 'ok' : 'bad'}`;
  f.innerHTML = `${prefix} <i>${p.la}</i> — ${p.ru}.`;
}
function answerName(k, btn) {
  const q = state.quiz;
  if (q.answered) return;
  const ok = k === q.current;
  document.querySelectorAll('#quizOptions button').forEach((b) => {
    b.disabled = true;
    if (b.dataset.key === q.current) b.classList.add('right');
  });
  if (!ok) btn.classList.add('wrong');
  feedback(ok, q.current, ok ? 'Верно:' : 'Правильно:');
  settle(ok);
}
function answerFind(m) {
  const q = state.quiz;
  const ok = m.userData.part.key === q.current;
  q.reveal = new Set(state.byKey.get(q.current));
  if (!ok) {
    q.wrongPick = m;
    const picked = m.userData.part;
    $('quizFeedback').className = 'quiz-feedback bad';
    $('quizFeedback').innerHTML = `Это <i>${picked.la}</i> — ${picked.ru}. Правильный ответ подсвечен зелёным.`;
    frameBox(boxOf([...q.reveal, m]), 1.8);
  } else {
    feedback(true, q.current, 'Верно:');
  }
  paint();
  settle(ok);
}
$('quizNext').addEventListener('click', () => {
  if (state.quiz.mode === 'find') frameQuizAll();
  nextQuestion();
});
$('quizSkip').addEventListener('click', () => {
  const q = state.quiz;
  if (q.mode === 'name') {
    document.querySelectorAll('#quizOptions button').forEach((b) => {
      b.disabled = true; if (b.dataset.key === q.current) b.classList.add('right');
    });
  } else {
    q.reveal = new Set(state.byKey.get(q.current));
    paint();
    frameBox(boxOf([...q.reveal]), 2.6);
  }
  feedback(false, q.current, 'Ответ:');
  settle(false);
});
$('quizHint').addEventListener('click', () => {
  const p = partOf(state.quiz.current);
  const f = $('quizFeedback');
  f.className = 'quiz-feedback';
  f.textContent = `Подсказка: по-русски — «${p.ru}».`;
  $('quizHint').disabled = true;
});
function finishQuiz() {
  const q = state.quiz;
  q.current = null;
  paint();
  frameBox(boxOf(visibleMeshes()), 1.05);
  $('quizQ').textContent = 'Все вопросы пройдены.';
  $('quizTarget').textContent = '';
  $('quizOptions').innerHTML = '';
  const f = $('quizFeedback');
  f.className = 'quiz-feedback ok';
  f.textContent = `Верных ответов: ${q.right} из ${q.total}. Вопросы с ошибками вы повторили в конце.`;
  $('quizHint').hidden = true; $('quizSkip').hidden = true; $('quizNext').hidden = true;
  updateScore();
}

/* ---------- Прочее ---------- */
$('aboutBtn').addEventListener('click', () => $('about').showModal());
window.__anatomy = state; state.camera = camera; state.setLayer = setLayer; state.setSex = setSex; // для отладки и тестов

load().catch((err) => {
  console.error(err);
  $('loading').textContent = location.protocol === 'file:'
    ? 'Откройте сайт через «Запустить сайт.cmd»: из файла напрямую браузер модель не загрузит.'
    : `Не удалось загрузить модель: ${err.message}`;
});
requestAnimationFrame(loop);
