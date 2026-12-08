import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = (id) => document.getElementById(id);

/* ---------- Язык интерфейса: русский / английский ---------- */
// Английский текст интерфейса и английские названия (data/en.csv) составил Claude — ждут проверки преподавателем.
const STR = {
  ru: {
    title: 'Тренажёр для студентов — анатомия 3D',
    brand: 'Тренажёр для студентов', brandSub: 'анатомия 3D: всё тело, латынь',
    tabAtlas: 'Атлас', tabQuiz: 'Тренажёр латыни', about: 'Об источниках',
    sheetAtlas: 'Слои и список', sheetQuiz: 'Настройки тренажёра',
    layersH: 'Модель и слои', model: 'Модель', male: 'Мужская', female: 'Женская',
    sexNote: 'Скелет и мышцы — мужские. Женские органы и молочные железы взяты из другого атласа и подогнаны по размеру: их положение схематично.',
    L_bones: 'Кости', L_muscles: 'Мышцы', L_repro: 'Половые органы', L_arteries: 'Сердце и артерии', L_veins: 'Вены', L_nerves: 'Нервы', L_organs: 'Внутренние органы', L_brain: 'Головной мозг', L_sense: 'Глаз и ухо', L_skin: 'Кожа',
    off: 'Нет', ghost: 'Прозрачные', on: 'Да',
    searchLabel: 'Поиск по названию', searchPh: 'Поиск: «бедренная» или «deltoideus»',
    orderLabel: 'Порядок названий в списке', firstLa: 'Сначала латынь', firstLoc: 'Сначала русский',
    quizWhat: 'Что тренируем', qName: 'Назови', qNameSub: 'структура подсвечена — выберите латинское название',
    qFind: 'Найди на модели', qFindSub: 'дано латинское название — нажмите на модели',
    quizRegions: 'Отделы', start: 'Начать', restart: 'Начать заново', rightOf: 'верно из',
    left: 'Осталось вопросов:', repeat: 'Ошибки повторяются в конце.',
    canvasAria: '3D-модель. Вращение — перетаскивание или стрелки, масштаб — колесо мыши или клавиши + и −.',
    loading: 'Загружаю модель скелета…', hidePanel: '◂ Скрыть панель', showPanel: '▸ Панель',
    undo: 'Отменить', showHidden: 'Показать скрытые',
    zoomIn: 'Приблизить (+)', zoomOut: 'Отдалить (−)', rotL: 'Повернуть влево (←)', rotR: 'Повернуть вправо (→)',
    home: 'Вся модель (Home)', viewBtn: 'Вид',
    vFront: 'Спереди', vBack: 'Сзади', vRight: 'Справа', vLeft: 'Слева', vTop: 'Сверху', vBottom: 'Снизу',
    clear: 'Снять выбор (Esc)', focus: 'Приблизить', isolate: 'Только это', isolateBack: 'Вернуть остальные', hide: 'Скрыть',
    hint: 'Подсказка', skip: 'Не знаю', next: 'Дальше', close: 'Закрыть',
    hintLine: 'Вращение — перетащить или ← → · масштаб — колесо или + − · двойной щелчок — приблизить · Esc — снять выбор · Ctrl+Z — отменить',
    layerAcc: { bones: 'кости', muscles: 'мышцы', repro: 'половые органы', arteries: 'сердце и артерии', veins: 'вены', nerves: 'нервы', organs: 'внутренние органы', brain: 'головной мозг', sense: 'глаз и ухо', skin: 'кожу' },
    loadingLayer: 'Загружаю {x}…', loadFail: 'Не удалось загрузить {x}',
    side: 'Сторона: {x}', r: 'правая', l: 'левая', pairedBone: 'Парная кость', paired: 'Парная', unpaired: 'Непарная',
    showRegion: 'Показывать отдел «{x}»', listRegion: 'Список отдела «{x}»', hideItem: 'Скрыть «{x}»', showItem: 'Показать «{x}»',
    pickRegion: 'Отметьте хотя бы один отдел.', noQ: 'В выбранных отделах нет вопросов для этого режима.',
    noun: { bone: 'кость', muscle: 'мышца', structure: 'структура', artery: 'артерия', vein: 'вена', nerve: 'нерв', organ: 'орган', region: 'область' },
    nameQ: 'Как называется {adj} {x}? Выберите латинское название.',
    findQ: 'Найдите на модели и нажмите:', correct: 'Верно:', rightIs: 'Правильно:', answer: 'Ответ:',
    wrongPick: 'Это <i>{la}</i> — {loc}. Правильный ответ подсвечен зелёным.',
    hintText: 'Подсказка: по-русски — «{x}».', done: 'Все вопросы пройдены.',
    result: 'Верных ответов: {r} из {t}. Вопросы с ошибками вы повторили в конце.',
    fileErr: 'Откройте сайт через «Запустить сайт.cmd»: из файла напрямую браузер модель не загрузит.',
    loadErr: 'Не удалось загрузить модель: {x}',
  },
  en: {
    title: 'Student Trainer — 3D anatomy',
    brand: 'Student Trainer', brandSub: '3D anatomy: the whole body, Latin',
    tabAtlas: 'Atlas', tabQuiz: 'Latin trainer', about: 'Sources',
    sheetAtlas: 'Layers and list', sheetQuiz: 'Trainer settings',
    layersH: 'Model and layers', model: 'Model', male: 'Male', female: 'Female',
    sexNote: 'The skeleton and muscles are male. Female organs and breasts come from another atlas and were fitted by size: their position is schematic.',
    L_bones: 'Bones', L_muscles: 'Muscles', L_repro: 'Genital organs', L_arteries: 'Heart and arteries', L_veins: 'Veins', L_nerves: 'Nerves', L_organs: 'Internal organs', L_brain: 'Brain', L_sense: 'Eye and ear', L_skin: 'Skin',
    off: 'Off', ghost: 'See-through', on: 'On',
    searchLabel: 'Search by name', searchPh: 'Search: “femur” or “deltoideus”',
    orderLabel: 'Name order in the list', firstLa: 'Latin first', firstLoc: 'English first',
    quizWhat: 'What to practise', qName: 'Name it', qNameSub: 'a structure is highlighted — choose its Latin name',
    qFind: 'Find on the model', qFindSub: 'a Latin name is given — tap it on the model',
    quizRegions: 'Regions', start: 'Start', restart: 'Start again', rightOf: 'correct of',
    left: 'Questions left:', repeat: 'Mistakes are repeated at the end.',
    canvasAria: '3D model. Rotate — drag or arrow keys, zoom — mouse wheel or the + and − keys.',
    loading: 'Loading the skeleton model…', hidePanel: '◂ Hide panel', showPanel: '▸ Panel',
    undo: 'Undo', showHidden: 'Show hidden',
    zoomIn: 'Zoom in (+)', zoomOut: 'Zoom out (−)', rotL: 'Rotate left (←)', rotR: 'Rotate right (→)',
    home: 'Whole model (Home)', viewBtn: 'View',
    vFront: 'Front', vBack: 'Back', vRight: 'Right side', vLeft: 'Left side', vTop: 'Top', vBottom: 'Bottom',
    clear: 'Clear selection (Esc)', focus: 'Zoom to it', isolate: 'Only this', isolateBack: 'Show the rest', hide: 'Hide',
    hint: 'Hint', skip: 'I don’t know', next: 'Next', close: 'Close',
    hintLine: 'Rotate — drag or ← → · zoom — wheel or + − · double-click — zoom to part · Esc — clear selection · Ctrl+Z — undo',
    layerAcc: { bones: 'bones', muscles: 'muscles', repro: 'genital organs', arteries: 'heart and arteries', veins: 'veins', nerves: 'nerves', organs: 'internal organs', brain: 'brain', sense: 'eye and ear', skin: 'skin' },
    loadingLayer: 'Loading {x}…', loadFail: 'Could not load {x}',
    side: 'Side: {x}', r: 'right', l: 'left', pairedBone: 'Paired bone', paired: 'Paired', unpaired: 'Unpaired',
    showRegion: 'Show region “{x}”', listRegion: 'List of region “{x}”', hideItem: 'Hide “{x}”', showItem: 'Show “{x}”',
    pickRegion: 'Tick at least one region.', noQ: 'The chosen regions have no questions for this mode.',
    noun: { bone: 'bone', muscle: 'muscle', structure: 'structure', artery: 'artery', vein: 'vein', nerve: 'nerve', organ: 'organ', region: 'region' },
    nameQ: 'What is the highlighted {x}? Choose the Latin name.',
    findQ: 'Find it on the model and tap:', correct: 'Correct:', rightIs: 'The answer:', answer: 'Answer:',
    wrongPick: 'That is <i>{la}</i> — {loc}. The right answer is shown in green.',
    hintText: 'Hint: in English — “{x}”.', done: 'All questions done.',
    result: 'Correct answers: {r} of {t}. Questions you missed were repeated at the end.',
    fileErr: 'Open the site with “Запустить сайт.cmd”: the browser cannot load the model straight from a file.',
    loadErr: 'Could not load the model: {x}',
  },
};
const LANGS = ['ru', 'en'];
const urlLang = new URLSearchParams(location.search).get('lang');
let lang = LANGS.includes(urlLang) ? urlLang : (LANGS.includes(localStorage.getItem('lang')) ? localStorage.getItem('lang') : 'ru');
const t = (k, vars = {}) => String(STR[lang][k] ?? STR.ru[k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');
const nm = (o) => o[lang] ?? o.ru;          // название на языке интерфейса (у части или отдела)
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function setT(el, k) { if (el.dataset.i18n === k && el.textContent === t(k)) return; el.dataset.i18n = k; el.textContent = t(k); }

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
  // Сосуды и нервы — привычные атласные цвета
  heart: new THREE.Color(0xA9473C),
  artery: new THREE.Color(0xC8372D),
  vein: new THREE.Color(0x3E68B0),
  nerve: new THREE.Color(0xE6C34A),
  markNerve: new THREE.Color(0x14A38F),  // выбор нерва: жёлтое на жёлтом не видно
  skin: new THREE.Color(0xE6BFA2),
  hair: new THREE.Color(0x4A3426),
  nail: new THREE.Color(0xF0D8CE),
  gyrus: new THREE.Color(0xE8CBC2),
  sulcus: new THREE.Color(0xC79C92),
  brainDeep: new THREE.Color(0xD9B48C),
  meninx: new THREE.Color(0xB7C2CF),
  eye: new THREE.Color(0xEDE7DC),
  hover: new THREE.Color(0x2F6F8F),
  mark: new THREE.Color(0xB8392B),       // выбор кости
  markMuscle: new THREE.Color(0xF2C14E), // выбор мышцы: красный на красной мышце не виден
  ok: new THREE.Color(0x2E7D4F),
};
// Слои модели: данные и 3D-файл. Мышцы и органы грузятся только когда нужны.
const LAYERS = {
  bones: { json: 'data/skeleton.json', glb: 'models/skeleton.glb' },
  muscles: { json: 'data/muscles.json', glb: 'models/muscles.glb' },
  repro: { json: 'data/repro.json', glb: 'models/repro.glb' },
  arteries: { json: 'data/arteries.json', glb: 'models/arteries.glb' },
  veins: { json: 'data/veins.json', glb: 'models/veins.glb' },
  nerves: { json: 'data/nerves.json', glb: 'models/nerves.glb' },
  organs: { json: 'data/organs.json', glb: 'models/organs.glb' },
  brain: { json: 'data/brain.json', glb: 'models/brain.glb' },
  sense: { json: 'data/sense.json', glb: 'models/sense.glb' },
  skin: { json: 'data/skin.json', glb: 'models/skin.glb' },
};
// Цвет внутренних органов — по системе (отделу).
const ORGAN_COLOR = { o_resp: 0xD9A0A0, o_digest: 0xC98A6C, o_urinary: 0xB0614E, o_endo: 0xCFA25A, o_lymph: 0x9A7DB2, o_nodes: 0x86AD5A };
// Слои, которые лежат внутри: при выборе их структуры кости и соседи становятся прозрачными,
// а в тренажёре кости — прозрачный ориентир, через который можно нажать.
const INNER = new Set(['repro', 'organs', 'brain', 'sense']);
// Внутренние кости: на модели их не нажать, в режиме «Найди» не спрашиваем.
const HIDDEN_INSIDE = new Set(['Malleus', 'Incus', 'Stapes', 'Sinus of frontal bone', 'Sinus of sphenoid bone']);
// Мышцы, у которых снаружи видно меньше этой доли поверхности, в «Найди» не спрашиваем (считает export_muscles.py).
const MIN_EXPOSURE_FIND = 0.03;
// Если выбрана мышца глубже этого порога, остальные мышцы становятся прозрачными.
const DEEP_EXPOSURE = 0.2;
const GHOST_OPACITY = 0.3;
// Направления камеры для кнопки «Вид». Правая сторона тела в модели — по −x, лицо — по +z.
const VIEW_DIR = {
  front: [0, 0.08, 1], back: [0, 0.08, -1], right: [-1, 0.08, 0], left: [1, 0.08, 0],
  top: [0, 1, 0.03], bottom: [0, -1, 0.03],
};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 860px)');

const state = {
  data: null,
  info: new Map(),          // ключ названия -> описание части (есть ещё до загрузки 3D)
  meshes: [],
  byKey: new Map(),
  layer: { bones: 'on', muscles: 'off', repro: 'off', arteries: 'off', veins: 'off', nerves: 'off', organs: 'off', brain: 'off', sense: 'off', skin: 'off' },   // on | ghost | off
  sex: 'm',                 // m | f — какие половые органы показывать
  loading: {},              // слой -> Promise загрузки 3D
  mode: 'atlas',
  first: 'la',              // la | loc — что первым в списке
  selected: new Set(),      // выбранные меши (атлас)
  hovered: null,
  hiddenRegions: new Set(),
  hiddenMeshes: new Set(),
  isolate: false,
  history: [],              // для «Отменить»: что было скрыто до действия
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
controls.minDistance = 0.05;
controls.maxDistance = 12;
controls.zoomToCursor = true;   // колесо приближает к тому, что под курсором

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
function animateTo(toPos, toTarget, dur = 650) {
  if (reduceMotion) { camera.position.copy(toPos); controls.target.copy(toTarget); camAnim = null; return; }
  camAnim = { t0: performance.now(), dur, fromPos: camera.position.clone(), fromTarget: controls.target.clone(), toPos, toTarget };
}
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
  if (!animate) { camera.position.copy(toPos); controls.target.copy(toTarget); camAnim = null; return; }
  animateTo(toPos, toTarget);
}
function boxOf(meshes) {
  const box = new THREE.Box3();
  meshes.forEach((m) => box.expandByObject(m));
  return box;
}
function visibleMeshes() { return state.meshes.filter((m) => m.visible); }
const selectedVisible = () => [...state.selected].filter((m) => m.visible);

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

/* ---------- Кнопки камеры ---------- */
function homeView() { frameBox(boxOf(visibleMeshes().length ? visibleMeshes() : state.meshes), state.quiz?.mode === 'find' ? 1.3 : 1.05); }
function zoom(f) {
  const off = camera.position.clone().sub(controls.target);
  const d = THREE.MathUtils.clamp(off.length() * f, controls.minDistance, controls.maxDistance);
  animateTo(controls.target.clone().add(off.setLength(d)), controls.target.clone(), 280);
}
function rotate(deg) {
  const off = camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(deg));
  animateTo(controls.target.clone().add(off), controls.target.clone(), 320);
}
function setView(name) {
  const sel = selectedVisible();
  const meshes = sel.length && state.mode === 'atlas' ? sel : visibleMeshes();
  frameBox(boxOf(meshes), sel.length && state.mode === 'atlas' ? 2.2 : 1.05, true, 0, new THREE.Vector3(...VIEW_DIR[name]));
}
$('zoomIn').addEventListener('click', () => zoom(0.75));
$('zoomOut').addEventListener('click', () => zoom(1 / 0.75));
$('rotL').addEventListener('click', () => rotate(-30));
$('rotR').addEventListener('click', () => rotate(30));
$('homeBtn').addEventListener('click', homeView);
$('viewBtn').addEventListener('click', () => toggleViewMenu());
function toggleViewMenu(open = $('viewMenu').hidden) {
  $('viewMenu').hidden = !open;
  $('viewBtn').setAttribute('aria-expanded', String(open));
}
$('viewMenu').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { setView(b.dataset.view); toggleViewMenu(false); }));
document.addEventListener('pointerdown', (e) => { if (!$('navPad').contains(e.target)) toggleViewMenu(false); });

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
  relabelLists();
  await ensureLayer('bones');
  resize();
  camera.position.set(0, 1, 4);
  frameBox(boxOf(state.meshes), 1.05, false);
  controls.saveState();
  $('loading').hidden = true;
  if (location.hash.slice(1) === 'quiz') setMode('quiz');
}
addEventListener('hashchange', () => { if (state.data) setMode(location.hash.slice(1) === 'quiz' ? 'quiz' : 'atlas'); });

function ensureLayer(layer) {
  if (state.loading[layer]) return state.loading[layer];
  const pill = $('layerLoading');
  const acc = () => STR[lang].layerAcc[layer];
  if (layer !== 'bones') { pill.textContent = t('loadingLayer', { x: acc() }); pill.hidden = false; }
  state.loading[layer] = loader.loadAsync(LAYERS[layer].glb).then((gltf) => {
    const parts = state.data.parts;
    const ids = Object.keys(parts).filter((id) => parts[id].layer === layer);
    const sanitized = new Map(ids.map((id) => [THREE.PropertyBinding.sanitizeNodeName(id), id]));
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      let n = o, id = null;
      while (n && !id) {
        const nm0 = n.userData?.name ?? n.name;
        id = parts[nm0]?.layer === layer ? nm0 : sanitized.get(n.name) ?? null;
        n = n.parent;
      }
      if (!id) return;
      const part = parts[id];
      const base = baseColor(part);
      o.material = new THREE.MeshStandardMaterial({ color: base.clone(), roughness: layer === 'bones' ? 0.72 : 0.6, metalness: 0,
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
    pill.textContent = `${t('loadFail', { x: acc() })}: ${err.message}`;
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
  if (part.layer === 'arteries') return part.kind === 'h' ? COLOR.heart : COLOR.artery;
  if (part.layer === 'veins') return COLOR.vein;
  if (part.layer === 'nerves') return COLOR.nerve;
  if (part.layer === 'organs') return (COLOR[`org_${part.region}`] ??= new THREE.Color(ORGAN_COLOR[part.region] ?? 0xC98577));
  if (part.layer === 'brain') return { s: COLOR.sulcus, c: COLOR.brainDeep, p: COLOR.meninx }[part.kind] ?? COLOR.gyrus;
  if (part.layer === 'sense') return COLOR.eye;
  if (part.layer === 'skin') return { h: COLOR.hair, n: COLOR.nail }[part.kind] ?? COLOR.skin;
  if (part.region === 'teeth') return COLOR.teeth;
  if (part.region === 'cartilage' || /cartilage/i.test(part.key)) return COLOR.cartilage;
  return COLOR.bone;
}
const hlColor = (part) => (part.layer === 'bones' ? COLOR.mark : part.layer === 'nerves' ? COLOR.markNerve : COLOR.markMuscle);
const partOf = (k) => state.info.get(k);
const sexOk = (p) => !p.sex || p.sex === state.sex;
function noun(part) {
  if (part.layer === 'bones') return STR[lang].noun.bone;
  if (part.layer === 'nerves') return STR[lang].noun.nerve;
  if (part.layer === 'veins') return STR[lang].noun.vein;
  if (part.layer === 'arteries') return part.kind === 'h' ? STR[lang].noun.structure : STR[lang].noun.artery;
  if (part.layer === 'organs' && part.kind === 'o' && part.region !== 'o_nodes') return STR[lang].noun.organ;
  if (part.layer === 'skin' && part.kind === 'r') return STR[lang].noun.region;
  return part.layer === 'muscles' && part.kind !== 't' ? STR[lang].noun.muscle : STR[lang].noun.structure;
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
    // Части органов из HuBMAP частично перекрывают друг друга — для органов всегда «глубоко».
    return { layer: p.layer, deep: INNER.has(p.layer) || (partOf(p.key).exposure ?? 1) < DEEP_EXPOSURE };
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
      if (!inQuiz && q.inner) opacity = 0.22;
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
    if (lerpHl) mat.color.lerpColors(base, hl, part.layer === 'bones' ? 0.6 : 0.85);
    else mat.color.copy(color);
    mat.emissive.copy(emColor).multiplyScalar(emissive);
    if (mat.transparent !== opacity < 1) { mat.transparent = opacity < 1; mat.needsUpdate = true; }
    mat.opacity = opacity;
    mat.depthWrite = opacity === 1;
  }
  setT($('isolateBtn'), state.isolate ? 'isolateBack' : 'isolate');
}

/* ---------- Выбор мышью и пальцем ---------- */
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
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; camAnim = null; });
// Один щелчок (касание) — выбрать часть. Двойной — выбрать, приблизить и вращать вокруг неё;
// двойной по пустому месту — вся модель. Двойное касание считаем сами: на телефонах dblclick ненадёжен.
let lastTap = null;
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
  down = null;
  const m = pick(e);
  const now = performance.now();
  const dbl = lastTap && now - lastTap.t < 450 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30;
  lastTap = dbl ? null : { t: now, x: e.clientX, y: e.clientY };
  if (state.mode === 'atlas') {
    if (m) { if (!state.selected.has(m) || state.selected.size !== 1) selectMeshes([m]); if (dbl) focusSelection(); }
    else if (dbl) homeView();
    else clearSelection();
  } else if (state.quiz?.mode === 'find' && !state.quiz.answered && m) {
    answerFind(m);
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (e.buttons || e.pointerType === 'touch') return;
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

/* ---------- Клавиатура ---------- */
window.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select') || $('about').open) return;
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); undo(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const act = {
    ArrowLeft: () => rotate(-20), ArrowRight: () => rotate(20),
    '+': () => zoom(0.8), '=': () => zoom(0.8), '-': () => zoom(1.25), Home: homeView,
    Escape: () => { if (!$('viewMenu').hidden) toggleViewMenu(false); else if (state.mode === 'atlas') clearSelection(); },
  }[e.key];
  if (!act) return;
  if (e.key.startsWith('Arrow') && e.target.closest('button, .regions')) return;   // стрелки в списке не перехватываем
  e.preventDefault(); act();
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
  if (mode !== 'off') { await ensureLayer(layer); syncHiddenUI(); }
}

/* ---------- Скрытые части и «Отменить» ---------- */
function remember() {
  state.history.push({ hm: new Set(state.hiddenMeshes), hr: new Set(state.hiddenRegions), iso: state.isolate });
  if (state.history.length > 60) state.history.shift();
}
function undo() {
  const s = state.history.pop();
  if (!s || state.mode !== 'atlas') { syncHiddenUI(); return; }
  state.hiddenMeshes = s.hm; state.hiddenRegions = s.hr; state.isolate = s.iso && state.selected.size > 0;
  document.querySelectorAll('.region').forEach((sec) => { sec.querySelector('input').checked = !state.hiddenRegions.has(sec.dataset.region); });
  paint(); syncHiddenUI();
}
const keyHidden = (k) => { const ms = state.byKey.get(k); return !!ms?.length && ms.every((m) => state.hiddenMeshes.has(m)); };
function syncHiddenUI() {
  const keys = new Set([...state.hiddenMeshes].map((m) => m.userData.part.key));
  const n = keys.size + state.hiddenRegions.size;
  $('hiddenCount').textContent = n ? `(${n})` : '';
  $('showAllBtn').disabled = !n && !state.isolate;
  $('undoBtn').disabled = !state.history.length;
  document.querySelectorAll('.bones li').forEach((li) => {
    const hid = keys.has(li.dataset.key) && keyHidden(li.dataset.key);
    li.classList.toggle('is-hidden', hid);
    const eye = li.querySelector('.eye');
    const name = nm(partOf(li.dataset.key));
    eye.setAttribute('aria-pressed', String(hid));
    eye.setAttribute('aria-label', t(hid ? 'showItem' : 'hideItem', { x: name }));
    eye.title = eye.getAttribute('aria-label');
  });
}
async function toggleKeyHidden(k) {
  const p = partOf(k);
  if (state.layer[p.layer] === 'off') await setLayer(p.layer, 'on');
  await ensureLayer(p.layer);
  const ms = state.byKey.get(k) ?? [];
  const wasHidden = keyHidden(k);
  remember();
  ms.forEach((m) => (wasHidden ? state.hiddenMeshes.delete(m) : state.hiddenMeshes.add(m)));
  if (!wasHidden) {
    const keep = [...state.selected].filter((m) => !ms.includes(m));
    if (keep.length !== state.selected.size) { if (keep.length) selectMeshes(keep); else clearSelection(); }
  }
  paint(); syncHiddenUI();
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
  syncHiddenUI();
  if (focus && meshes.length) focusSelection();
}
function focusSelection() {
  const meshes = selectedVisible();
  // На телефоне бирка закрывает низ экрана — поднимаем структуру выше.
  if (meshes.length) frameBox(boxOf(meshes), 2.4, true, phone.matches ? -0.12 : 0, bestView(meshes));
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
  if (phone.matches) setSheet(false);   // на телефоне убираем список, чтобы было видно модель
}
function clearSelection() {
  state.selected.clear(); state.isolate = false;
  paint(); $('tag').hidden = true; markList(null); syncHiddenUI();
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
  if (meshes.length === 1 && part.side) side = t('side', { x: t(part.side) });
  else if (part.layer === 'bones') side = all.length > 1 ? t('pairedBone') : t('unpaired');
  else side = all.length > 1 ? t('paired') : t('unpaired');
  $('tagLa').textContent = part.la;
  $('tagRu').textContent = nm(part);
  $('tagMeta').innerHTML = `${side} · ${esc(nm(reg))} <i>(${esc(reg.la)})</i>`;
  tag.classList.toggle('is-muscle', part.layer === 'muscles');
  if (tag.hidden) { tag.hidden = false; tag.style.animation = 'none'; void tag.offsetWidth; tag.style.animation = ''; }
}

function buildAtlasList() {
  const wrap = $('regionList');
  wrap.innerHTML = '';
  for (const layer of Object.keys(LAYERS)) {
    const group = document.createElement('div');
    group.className = 'layer-group';
    group.dataset.layer = layer;
    group.hidden = state.layer[layer] === 'off';
    group.innerHTML = `<h3 class="layer-h" data-i18n="L_${layer}">${t(`L_${layer}`)}</h3>`;
    for (const reg of state.data.regions.filter((r) => r.layer === layer)) {
      const keys = keysOfRegion(reg.key);
      const sec = document.createElement('section');
      sec.className = 'region';
      sec.dataset.region = reg.key;
      if (reg.sex) { sec.dataset.sex = reg.sex; sec.classList.toggle('other-sex', reg.sex !== state.sex); }
      sec.innerHTML = `
        <div class="region-head">
          <input type="checkbox" checked>
          <button class="region-title" aria-expanded="false"><span class="rt-loc"></span><i>${esc(reg.la)}</i></button>
          <span class="region-count">${keys.length}</span>
          <button class="region-toggle" aria-hidden="true" tabindex="-1">▾</button>
        </div>
        <ul class="bones" hidden></ul>`;
      const ul = sec.querySelector('ul');
      for (const k of keys) {
        const p = partOf(k);
        const li = document.createElement('li');
        li.dataset.key = k;
        li.dataset.search = `${p.ru} ${p.la} ${p.en ?? ''}`.toLowerCase();
        li.innerHTML = `<button class="item"><span class="b-first"></span><span class="b-second"></span></button><button class="eye" aria-pressed="false"></button>`;
        li.querySelector('.item').addEventListener('click', () => selectKey(k));
        li.querySelector('.eye').addEventListener('click', () => toggleKeyHidden(k));
        ul.append(li);
      }
      sec.querySelector('input').addEventListener('change', (e) => { remember(); toggleRegion(reg.key, e.target.checked); syncHiddenUI(); });
      const open = () => {
        const o = ul.hidden;
        ul.hidden = !o;
        sec.querySelector('.region-title').setAttribute('aria-expanded', String(o));
        sec.querySelector('.region-toggle').textContent = o ? '▴' : '▾';
      };
      sec.querySelector('.region-title').addEventListener('click', open);
      sec.querySelector('.region-toggle').addEventListener('click', open);
      group.append(sec);
    }
    wrap.append(group);
  }
  relabelLists();
}
function toggleRegion(regKey, on) {
  if (on) state.hiddenRegions.delete(regKey); else state.hiddenRegions.add(regKey);
  const cb = document.querySelector(`.region[data-region="${regKey}"] input`);
  if (cb) cb.checked = on;
  paint();
}
function markList(keyName) {
  document.querySelectorAll('.bones .item[aria-current]').forEach((b) => b.removeAttribute('aria-current'));
  if (!keyName) return;
  const li = document.querySelector(`.bones li[data-key="${CSS.escape(keyName)}"]`);
  if (!li) return;
  const ul = li.parentElement;
  if (ul.hidden) ul.parentElement.querySelector('.region-title').click();
  li.querySelector('.item').setAttribute('aria-current', 'true');
  li.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
}
function setFirst(first) {
  state.first = first;
  $('regionList').className = `regions first-${first}`;
  document.querySelectorAll('.lang-switch .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.first === first)));
  document.querySelectorAll('.bones li').forEach((li) => {
    const p = partOf(li.dataset.key);
    li.querySelector('.b-first').textContent = first === 'la' ? p.la : nm(p);
    li.querySelector('.b-second').textContent = first === 'la' ? nm(p) : p.la;
  });
}
document.querySelectorAll('.lang-switch .chip').forEach((c) => c.addEventListener('click', () => setFirst(c.dataset.first)));
// Названия отделов и частей на языке интерфейса (вызывается при смене языка).
function relabelLists() {
  document.querySelectorAll('.region').forEach((sec) => {
    const reg = regionOf(sec.dataset.region);
    sec.querySelector('.rt-loc').textContent = nm(reg);
    sec.querySelector('input').setAttribute('aria-label', t('showRegion', { x: nm(reg) }));
  });
  document.querySelectorAll('#quizRegions label').forEach((lab) => {
    lab.querySelector('span').textContent = nm(regionOf(lab.querySelector('input').value));
  });
  document.querySelectorAll('.layer-h, .quiz-layer-h').forEach((h) => { h.textContent = t(h.dataset.i18n); });
  setFirst(state.first);
  syncHiddenUI();
}

$('search').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('.region').forEach((sec) => {
    let hits = 0;
    sec.querySelectorAll('li').forEach((li) => {
      const hit = !q || li.dataset.search.includes(q);
      li.hidden = !hit; hits += hit;
    });
    const ul = sec.querySelector('ul');
    const tb = sec.querySelector('.region-title');
    if (q) { ul.hidden = hits === 0; sec.hidden = hits === 0; tb.setAttribute('aria-expanded', String(hits > 0)); }
    else { sec.hidden = false; ul.hidden = true; sec.querySelector('.region-toggle').textContent = '▾'; tb.setAttribute('aria-expanded', 'false'); }
  });
});

$('tagClose').addEventListener('click', clearSelection);
$('focusBtn').addEventListener('click', focusSelection);
$('hideBtn').addEventListener('click', () => {
  remember();
  state.selected.forEach((m) => state.hiddenMeshes.add(m));
  state.isolate = false; clearSelection();
});
$('isolateBtn').addEventListener('click', () => {
  remember();
  state.isolate = !state.isolate; paint(); syncHiddenUI();
  if (state.isolate) frameBox(boxOf([...state.selected]), 1.6);
});
$('showAllBtn').addEventListener('click', () => {
  remember();
  state.hiddenMeshes.clear(); state.isolate = false;
  state.data.regions.forEach((r) => toggleRegion(r.key, true));
  paint(); syncHiddenUI();
});
$('undoBtn').addEventListener('click', undo);

/* ---------- Панель: скрыть на компьютере, выдвижная шторка на телефоне ---------- */
function setSheet(open) {
  $('layout').classList.toggle('sheet-open', open);
  document.querySelectorAll('[data-sheet]').forEach((b) => b.setAttribute('aria-expanded', String(open)));
}
document.querySelectorAll('[data-sheet]').forEach((b) => b.addEventListener('click', () => setSheet(!$('layout').classList.contains('sheet-open'))));
$('panelToggle').addEventListener('click', () => {
  const off = $('layout').classList.toggle('panel-off');
  $('panelToggle').setAttribute('aria-expanded', String(!off));
  setT($('panelToggle'), off ? 'showPanel' : 'hidePanel');
});

/* ---------- Вкладки ---------- */
document.querySelectorAll('.tab').forEach((tb) => tb.addEventListener('click', () => setMode(tb.dataset.mode)));
function setMode(mode) {
  state.mode = mode;
  // режим в адресе (#atlas / #quiz): на него ведут ссылки с начальной страницы IHSM
  if (location.hash.slice(1) !== mode) history.replaceState(null, '', `#${mode}`);
  document.querySelectorAll('.tab').forEach((tb) => tb.setAttribute('aria-selected', String(tb.dataset.mode === mode)));
  $('atlasPanel').hidden = mode !== 'atlas';
  $('quizPanel').hidden = mode !== 'quiz';
  $('viewTools').hidden = mode !== 'atlas';
  $('tag').hidden = true;
  $('hoverLabel').hidden = true;
  if (mode === 'atlas') {
    state.quiz = null; $('quizCard').hidden = true; $('score').hidden = true;
    setT($('quizStart'), 'start');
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
    h.dataset.i18n = `L_${layer}`;
    wrap.append(h);
    for (const reg of state.data.regions.filter((r) => r.layer === layer)) {
      const n = keysOfRegion(reg.key).length;
      const lab = document.createElement('label');
      if (reg.sex) { lab.dataset.sex = reg.sex; lab.classList.toggle('other-sex', reg.sex !== state.sex); }
      lab.innerHTML = `<input type="checkbox" value="${reg.key}" ${['skull', 'upper', 'lower'].includes(reg.key) ? 'checked' : ''}>
        <span></span><small>${n}</small>`;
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
  if (!regions.size) { alertLine(t('pickRegion')); return; }
  const mode = document.querySelector('input[name="qmode"]:checked').value;
  let keys = state.data.order.filter((k) => regions.has(partOf(k).region) && sexOk(partOf(k)));
  if (mode === 'find') keys = keys.filter(canFind);
  if (!keys.length) { alertLine(t('noQ')); return; }
  const layers = new Set(keys.map((k) => partOf(k).layer));
  const hasSoft = [...layers].some((l) => l !== 'bones');
  const inner = [...layers].some((l) => INNER.has(l));
  for (const l of layers) {
    if (!state.loading[l]) alertLine(t('loadingLayer', { x: STR[lang].layerAcc[l] }));
    try { await ensureLayer(l); } catch { alertLine(t('loadFail', { x: STR[lang].layerAcc[l] })); return; }
  }
  state.quiz = { mode, regions, hasSoft, inner, queue: shuffle(keys), right: 0, total: 0, current: null, answered: false, missed: new Set() };
  setT($('quizStart'), 'restart');
  $('score').hidden = false;
  if (phone.matches) setSheet(false);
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
function questionText() {
  const q = state.quiz;
  if (!q?.current) return;
  const x = noun(partOf(q.current));
  $('quizQ').textContent = q.mode === 'name' ? t('nameQ', { x, adj: x === 'нерв' || x === 'орган' ? 'выделенный' : 'выделенная' }) : t('findQ');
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
  questionText();
  if (q.mode === 'name') {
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
    frameBox(boxOf(one), 3.2, true, phone.matches ? -0.24 : 0, bestView(one));   // на телефоне карточка вопроса внизу
    box.querySelector('button').focus({ preventScroll: true });
  } else {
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
function feedback(ok, k, prefixKey) {
  const p = partOf(k);
  const f = $('quizFeedback');
  f.className = `quiz-feedback ${ok ? 'ok' : 'bad'}`;
  f.innerHTML = `${t(prefixKey)} <i>${esc(p.la)}</i> — ${esc(nm(p))}.`;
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
  feedback(ok, q.current, ok ? 'correct' : 'rightIs');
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
    $('quizFeedback').innerHTML = t('wrongPick', { la: esc(picked.la), loc: esc(nm(picked)) });
    frameBox(boxOf([...q.reveal, m]), 1.8);
  } else {
    feedback(true, q.current, 'correct');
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
  feedback(false, q.current, 'answer');
  settle(false);
});
$('quizHint').addEventListener('click', () => {
  const p = partOf(state.quiz.current);
  const f = $('quizFeedback');
  f.className = 'quiz-feedback';
  f.textContent = t('hintText', { x: nm(p) });
  $('quizHint').disabled = true;
});
function finishQuiz() {
  const q = state.quiz;
  q.current = null;
  paint();
  frameBox(boxOf(visibleMeshes()), 1.05);
  $('quizQ').textContent = t('done');
  $('quizTarget').textContent = '';
  $('quizOptions').innerHTML = '';
  const f = $('quizFeedback');
  f.className = 'quiz-feedback ok';
  f.textContent = t('result', { r: q.right, t: q.total });
  $('quizHint').hidden = true; $('quizSkip').hidden = true; $('quizNext').hidden = true;
  updateScore();
}

/* ---------- Смена языка ---------- */
function applyLang(next) {
  lang = next;
  localStorage.setItem('lang', lang);
  document.documentElement.lang = lang;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
  document.querySelectorAll('.lang-ui button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.querySelectorAll('#about > div[lang]').forEach((d) => { d.hidden = d.lang !== lang; });
  if (state.data) {
    relabelLists();
    if (state.selected.size && !$('tag').hidden) showTag([...state.selected]);
    if (state.quiz?.current) questionText();
  }
  $('search').dispatchEvent(new Event('input'));
}
document.querySelectorAll('.lang-ui button').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.lang)));

/* ---------- Прочее ---------- */
$('aboutBtn').addEventListener('click', () => $('about').showModal());
window.__anatomy = state; state.camera = camera; state.setLayer = setLayer; state.setSex = setSex; state.setLang = applyLang; state.pickAt = (x, y) => pick({ clientX: x, clientY: y })?.userData.id ?? null; // для отладки и тестов

applyLang(lang);
load().catch((err) => {
  console.error(err);
  $('loading').textContent = location.protocol === 'file:' ? t('fileErr') : t('loadErr', { x: err.message });
});
requestAnimationFrame(loop);
