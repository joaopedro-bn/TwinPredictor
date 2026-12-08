import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { ComponentId, Condition, VariableKey } from '../types';

/**
 * Modelo 3D simplificado inspirado no Atlas Copco ZP 55 (estrutura aberta).
 * Unidades em metros. Eixo X = comprimento (3,62 m), Z = largura (2,11 m), Y = altura (2,19 m).
 * Lado +Z: linha do compressor (cárter, cilindros). Lado −Z: motor e transmissão.
 */

const COLORS = {
  skid: 0x1f2328,
  frame: 0x3d444c,
  body: 0x5d6873,
  bodyDark: 0x4a535d,
  cooler: 0x5a636d,
  motor: 0x2b93b5,
  steel: 0xc3c9cf,
  black: 0x16191c,
  accent: 0x1e6fa8,
  warn: 0xd38b0b,
  crit: 0xd2342c,
};

const Z0 = 0.38; // linha do compressor

export const SENSOR_ANCHORS: Record<VariableKey, THREE.Vector3> = {
  temperature: new THREE.Vector3(1.36, 0.55, Z0 + 0.24),
  pressure: new THREE.Vector3(1.22, 1.38, Z0),
  flow: new THREE.Vector3(1.96, 0.98, -0.2),
  vibration: new THREE.Vector3(0.1, 0.82, Z0 + 0.34),
  current: new THREE.Vector3(-0.92, 1.02, -0.55),
  power: new THREE.Vector3(1.74, 1.52, -0.58),
};

export interface SceneState {
  alertComponent: ComponentId | null;
  level: Condition;
  selected: ComponentId | null;
  vibration: number;
  running: boolean;
  panel: { pressure: string; status: string };
}

interface Callbacks {
  onHover?: (id: ComponentId | null) => void;
  onSelect?: (id: ComponentId | null) => void;
}

/* ----------------------------- texturas ----------------------------- */

function gridTexture(cells: number, line: number, color: string, diagonal = false): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, size, size);
  g.strokeStyle = color;
  g.lineWidth = line;
  const step = size / cells;
  g.beginPath();
  if (diagonal) {
    for (let i = -cells; i <= cells * 2; i++) {
      g.moveTo(i * step, 0);
      g.lineTo(i * step + size, size);
      g.moveTo(i * step, size);
      g.lineTo(i * step + size, 0);
    }
  } else {
    for (let i = 0; i <= cells; i++) {
      g.moveTo(i * step, 0);
      g.lineTo(i * step, size);
      g.moveTo(0, i * step);
      g.lineTo(size, i * step);
    }
  }
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function barTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#4a525b';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#2a2f35';
  for (let i = 0; i < 16; i++) g.fillRect(0, i * 16 + 4, 256, 9);
  g.fillStyle = '#5d6670';
  g.fillRect(0, 0, 256, 3);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------ helpers ----------------------------- */

function convexHull(points: THREE.Vector2[]): THREE.Vector2[] {
  const p = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const cross = (o: THREE.Vector2, a: THREE.Vector2, b: THREE.Vector2) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: THREE.Vector2[] = [];
  for (const pt of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pt) <= 0) lower.pop();
    lower.push(pt);
  }
  const upper: THREE.Vector2[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const pt = p[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pt) <= 0) upper.pop();
    upper.push(pt);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

/** Caminho de tubo com curvas arredondadas nos vértices. */
function pipePath(points: THREE.Vector3[], bend = 0.12): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  let cursor = points[0].clone();
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (i === points.length - 1) {
      path.add(new THREE.LineCurve3(cursor, p.clone()));
      break;
    }
    const prevDir = p.clone().sub(points[i - 1]).normalize();
    const nextDir = points[i + 1].clone().sub(p).normalize();
    const lenIn = p.distanceTo(points[i - 1]);
    const lenOut = p.distanceTo(points[i + 1]);
    const r = Math.min(bend, lenIn / 2, lenOut / 2);
    const a = p.clone().addScaledVector(prevDir, -r);
    const b = p.clone().addScaledVector(nextDir, r);
    if (cursor.distanceTo(a) > 1e-4) path.add(new THREE.LineCurve3(cursor, a));
    path.add(new THREE.QuadraticBezierCurve3(a, p.clone(), b));
    cursor = b;
  }
  return path;
}

/* ============================== cena =============================== */

export class CompressorScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private machine = new THREE.Group();
  private clock = new THREE.Clock();
  private raf = 0;
  private resizeObserver: ResizeObserver;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pickables: THREE.Object3D[] = [];
  private componentMaterials = new Map<ComponentId, THREE.MeshStandardMaterial[]>();
  private componentGroups = new Map<ComponentId, THREE.Group>();
  private rotors: { obj: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }[] = [];
  private labels = new Map<VariableKey, HTMLElement>();
  private hovered: ComponentId | null = null;
  private downAt: { x: number; y: number } | null = null;
  private targetGoal: THREE.Vector3 | null = null;
  private state: SceneState = {
    alertComponent: null,
    level: 'normal',
    selected: null,
    vibration: 3.2,
    running: true,
    panel: { pressure: '40,0', status: 'NORMAL' },
  };
  private panelCanvas = document.createElement('canvas');
  private panelTexture: THREE.CanvasTexture;
  private disposables: { dispose: () => void }[] = [];
  private homeCamera = new THREE.Vector3(4.25, 2.65, 4.65);
  private homeTarget = new THREE.Vector3(0.05, 0.98, 0);
  private container: HTMLElement;
  private callbacks: Callbacks;

  constructor(container: HTMLElement, callbacks: Callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 500;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);
    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.touchAction = 'none';

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    this.camera.position.copy(this.homeCamera);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(this.homeTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 11;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.5;
    this.controls.addEventListener('start', () => {
      this.controls.autoRotate = false;
      this.targetGoal = null;
    });

    // Iluminação
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = env;
    this.scene.environmentIntensity = 0.55;
    this.disposables.push(env, pmrem);

    const hemi = new THREE.HemisphereLight(0xffffff, 0xb9c0c8, 0.9);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 1.7);
    key.position.set(4, 7, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -3.5;
    key.shadow.camera.right = 3.5;
    key.shadow.camera.top = 3.5;
    key.shadow.camera.bottom = -3.5;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 20;
    key.shadow.bias = -0.0004;
    key.shadow.radius = 4;
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xdfe8f0, 0.5);
    fill.position.set(-5, 3, -4);
    this.scene.add(fill);

    // Piso (apenas sombra)
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(9, 64),
      new THREE.ShadowMaterial({ color: 0x1a2430, opacity: 0.16 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Tela do controlador
    this.panelCanvas.width = 320;
    this.panelCanvas.height = 200;
    this.panelTexture = new THREE.CanvasTexture(this.panelCanvas);
    this.panelTexture.colorSpace = THREE.SRGBColorSpace;
    this.drawPanel();

    this.buildModel();
    this.scene.add(this.machine);

    // Eventos
    const el = this.renderer.domElement;
    el.addEventListener('pointermove', this.onPointerMove);
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('pointerleave', this.onPointerLeave);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);

    this.animate();
  }

  /* ----------------------------- API ------------------------------ */

  setState(next: Partial<SceneState>) {
    const prevPanel = this.state.panel;
    this.state = { ...this.state, ...next };
    if (next.panel && (next.panel.pressure !== prevPanel.pressure || next.panel.status !== prevPanel.status)) {
      this.drawPanel();
    }
  }

  setLabel(key: VariableKey, el: HTMLElement | null) {
    if (el) this.labels.set(key, el);
    else this.labels.delete(key);
  }

  resetView() {
    this.targetGoal = null;
    this.controls.target.copy(this.homeTarget);
    this.camera.position.copy(this.homeCamera);
    this.controls.update();
  }

  setAutoRotate(on: boolean) {
    this.controls.autoRotate = on;
  }

  get autoRotate() {
    return this.controls.autoRotate;
  }

  focus(id: ComponentId | null) {
    if (!id) {
      this.targetGoal = this.homeTarget.clone();
      return;
    }
    const g = this.componentGroups.get(id);
    if (!g) return;
    const box = new THREE.Box3().setFromObject(g);
    const c = box.getCenter(new THREE.Vector3());
    // mantém o alvo próximo ao centro para não "perder" a máquina
    this.targetGoal = c.lerp(this.homeTarget, 0.35);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointermove', this.onPointerMove);
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('pointerup', this.onPointerUp);
    el.removeEventListener('pointerleave', this.onPointerLeave);
    this.controls.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else if (mat) mat.dispose();
    });
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    el.remove();
  }

  /* --------------------------- materiais -------------------------- */

  private mat(component: ComponentId, params: THREE.MeshStandardMaterialParameters) {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.35, ...params });
    const list = this.componentMaterials.get(component) ?? [];
    list.push(m);
    this.componentMaterials.set(component, list);
    return m;
  }

  private group(id: ComponentId): THREE.Group {
    let g = this.componentGroups.get(id);
    if (!g) {
      g = new THREE.Group();
      g.name = id;
      this.componentGroups.set(id, g);
      this.machine.add(g);
    }
    return g;
  }

  private add(id: ComponentId, mesh: THREE.Mesh, pickable = true) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.component = id;
    this.group(id).add(mesh);
    if (pickable) this.pickables.push(mesh);
    return mesh;
  }

  /* ----------------------------- modelo --------------------------- */

  private buildModel() {
    const rbox = (w: number, h: number, d: number, r = 0.015) => new RoundedBoxGeometry(w, h, d, 2, r);
    const cylX = (r: number, len: number, seg = 32) => {
      const g = new THREE.CylinderGeometry(r, r, len, seg);
      g.rotateZ(Math.PI / 2);
      return g;
    };
    const cylZ = (r: number, len: number, seg = 32) => {
      const g = new THREE.CylinderGeometry(r, r, len, seg);
      g.rotateX(Math.PI / 2);
      return g;
    };
    const place = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => {
      o.position.set(x, y, z);
      return o;
    };

    /* Base (skid) */
    {
      const skidMat = this.mat('frame', { color: COLORS.skid, roughness: 0.7, metalness: 0.2 });
      const frameMat = this.mat('frame', { color: COLORS.frame, roughness: 0.6 });
      const darkMat = this.mat('frame', { color: 0x0d0f11, roughness: 0.9, metalness: 0 });
      this.add('frame', place(new THREE.Mesh(rbox(3.62, 0.16, 2.11, 0.02), skidMat), 0, 0.08, 0));
      // bolsões para empilhadeira
      for (const x of [-0.9, 0.9]) {
        for (const z of [1.056, -1.056]) {
          this.add('frame', place(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.01), darkMat), x, 0.06, z), false);
        }
      }
      // pés antivibração
      for (const [x, z] of [[-0.6, Z0 - 0.3], [0.8, Z0 - 0.3], [-0.6, Z0 + 0.3], [0.8, Z0 + 0.3], [-1.1, -0.35], [-0.6, -0.8]]) {
        this.add('frame', place(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.06, 16), frameMat), x, 0.19, z), false);
      }
      // colunas da estrutura do cooler
      const postGeo = rbox(0.08, 1.62, 0.08, 0.01);
      for (const x of [-1.62, 0, 1.62]) {
        for (const z of [-0.88, 0.88]) {
          this.add('frame', place(new THREE.Mesh(postGeo, frameMat), x, 0.97, z));
        }
      }
      // longarinas superiores
      for (const z of [-0.88, 0.88]) {
        this.add('frame', place(new THREE.Mesh(rbox(3.32, 0.08, 0.08, 0.01), frameMat), 0, 1.74, z), false);
      }
    }

    /* Cárter e cruzetas */
    {
      const m = this.mat('crankcase', { color: COLORS.body, roughness: 0.5 });
      const md = this.mat('crankcase', { color: COLORS.bodyDark, roughness: 0.6 });
      this.add('crankcase', place(new THREE.Mesh(rbox(1.35, 0.2, 0.78, 0.02), md), 0.1, 0.27, Z0));
      this.add('crankcase', place(new THREE.Mesh(rbox(0.72, 0.62, 0.64, 0.04), m), 0.1, 0.66, Z0));
      const cover = new THREE.Mesh(cylZ(0.17, 0.04, 40), md);
      this.add('crankcase', place(cover, 0.1, 0.68, Z0 + 0.33));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const bolt = new THREE.Mesh(cylZ(0.012, 0.03, 8), md);
        this.add('crankcase', place(bolt, 0.1 + Math.cos(a) * 0.145, 0.68 + Math.sin(a) * 0.145, Z0 + 0.36), false);
      }
      // peças de distância (cruzetas)
      for (const x of [-0.53, 0.73]) {
        this.add('crankcase', place(new THREE.Mesh(rbox(0.54, 0.42, 0.46, 0.03), m), x, 0.64, Z0));
        this.add('crankcase', place(new THREE.Mesh(rbox(0.3, 0.2, 0.02, 0.005), md), x, 0.64, Z0 + 0.235), false);
      }
      // eixo até o volante
      this.add('crankcase', place(new THREE.Mesh(cylZ(0.05, 0.4), this.mat('crankcase', { color: COLORS.steel, metalness: 0.8, roughness: 0.3 })), 0.1, 0.66, -0.05), false);
    }

    /* Cilindros */
    const buildCylinder = (id: 'stage1' | 'stage2', x: number, r: number, len: number, dir: 1 | -1) => {
      const m = this.mat(id, { color: COLORS.body, roughness: 0.45 });
      const md = this.mat(id, { color: COLORS.bodyDark, roughness: 0.55 });
      const capSilver = this.mat(id, { color: COLORS.steel, metalness: 0.8, roughness: 0.3 });
      const body = new THREE.Mesh(cylX(r, len, 8), m);
      body.rotation.x = Math.PI / 8;
      this.add(id, place(body, x, 0.64, Z0));
      this.add(id, place(new THREE.Mesh(cylX(r * 0.88, 0.08, 32), md), x + dir * (len / 2 + 0.04), 0.64, Z0));
      // tampas radiais das válvulas a 45° (sucção/descarga, típicas do ZP 55)
      const capGeo = new THREE.CylinderGeometry(r * 0.25, r * 0.25, 0.09, 20);
      const flangeGeo = new THREE.CylinderGeometry(r * 0.29, r * 0.29, 0.02, 20);
      for (const dx of [-len * 0.22, len * 0.22]) {
        for (const deg of [45, 135, 225, 315]) {
          const rad = (deg * Math.PI) / 180;
          const cy = 0.64 + Math.cos(rad) * (r + 0.015);
          const cz = Z0 + Math.sin(rad) * (r + 0.015);
          const cap = new THREE.Mesh(capGeo, md);
          cap.rotation.x = rad;
          this.add(id, place(cap, x + dx, cy, cz), true);
          const lid = new THREE.Mesh(flangeGeo, capSilver);
          lid.rotation.x = rad;
          this.add(id, place(lid, x + dx, 0.64 + Math.cos(rad) * (r + 0.055), Z0 + Math.sin(rad) * (r + 0.055)), false);
        }
      }
      // coletor curvo inferior sob o cilindro
      const elbow = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.34, r * 0.26, 0.2, 20), capSilver);
      this.add(id, place(elbow, x + dir * 0.04, 0.64 - r - 0.07, Z0), false);
    };
    buildCylinder('stage1', -1.07, 0.3, 0.44, -1);
    buildCylinder('stage2', 1.22, 0.22, 0.4, 1);

    /* Filtro e silenciador de admissão (item 7 do ZP 55) */
    {
      const m = this.mat('intake', { color: COLORS.bodyDark, roughness: 0.5 });
      const steel = this.mat('intake', { color: COLORS.steel, metalness: 0.85, roughness: 0.3 });
      this.add('intake', place(new THREE.Mesh(cylX(0.14, 0.52, 28), m), -0.62, 1.44, -0.36));
      this.add('intake', place(new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 12), m), -0.36, 1.44, -0.36), false);
      this.add('intake', place(new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 12), m), -0.88, 1.44, -0.36), false);
      // bocal de aspiração com tela
      this.add('intake', place(new THREE.Mesh(cylX(0.06, 0.18, 20), steel), -0.22, 1.44, -0.36), false);
      // duto curvo do filtro para a admissão do 1º estágio
      const ductPath = pipePath([
        new THREE.Vector3(-0.88, 1.44, -0.36),
        new THREE.Vector3(-1.07, 1.44, -0.36),
        new THREE.Vector3(-1.07, 1.04, -0.36),
        new THREE.Vector3(-1.07, 1.04, Z0 - 0.18),
        new THREE.Vector3(-1.07, 0.9, Z0 - 0.18),
      ], 0.1);
      this.add('intake', new THREE.Mesh(new THREE.TubeGeometry(ductPath, 36, 0.042, 14, false), m));
    }

    /* Vasos de pulsação */
    {
      const m = this.mat('dampers', { color: COLORS.body, roughness: 0.4 });
      const md = this.mat('dampers', { color: COLORS.bodyDark, roughness: 0.5 });
      const vessel = (x: number, r: number, h: number, baseY: number) => {
        this.add('dampers', place(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16), md), x, baseY + 0.04, Z0), false);
        this.add('dampers', place(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), m), x, baseY + 0.08 + h / 2, Z0));
        const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m);
        this.add('dampers', place(dome, x, baseY + 0.08 + h, Z0));
        const bottom = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m);
        this.add('dampers', place(bottom, x, baseY + 0.08, Z0), false);
        this.add('dampers', place(new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 40), md), x, baseY + 0.08 + h * 0.5, Z0), false).rotation.x = Math.PI / 2;
      };
      vessel(-1.07, 0.19, 0.3, 0.92);
      vessel(1.22, 0.15, 0.24, 0.84);
    }

    /* Motor (eixo ao longo de Z) */
    {
      const m = this.mat('motor', { color: COLORS.motor, roughness: 0.42, metalness: 0.25 });
      const md = this.mat('motor', { color: 0x237b98, roughness: 0.5, metalness: 0.25 });
      const mx = -0.85, my = 0.6, mz = -0.55;
      this.add('motor', place(new THREE.Mesh(cylZ(0.26, 0.62, 40), m), mx, my, mz));
      // aletas axiais
      const finGeo = new THREE.BoxGeometry(0.012, 0.05, 0.56);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        if (a > Math.PI * 1.3 && a < Math.PI * 1.7) continue; // espaço dos pés
        const fin = new THREE.Mesh(finGeo, m);
        fin.position.set(mx + Math.cos(a) * 0.28, my + Math.sin(a) * 0.28, mz);
        fin.rotation.z = a - Math.PI / 2;
        this.add('motor', fin, false);
      }
      // tampa do ventilador
      this.add('motor', place(new THREE.Mesh(cylZ(0.27, 0.16, 40), md), mx, my, mz - 0.39));
      const grilleTex = gridTexture(10, 6, '#16343f');
      this.disposables.push(grilleTex);
      const grille = new THREE.Mesh(new THREE.CircleGeometry(0.24, 40), this.mat('motor', { color: 0x1d6077, map: grilleTex, roughness: 0.7 }));
      grille.rotation.y = Math.PI;
      this.add('motor', place(grille, mx, my, mz - 0.472), false);
      // tampa traseira, caixa de ligação e pés
      this.add('motor', place(new THREE.Mesh(cylZ(0.24, 0.05, 40), md), mx, my, mz + 0.335));
      this.add('motor', place(new THREE.Mesh(rbox(0.2, 0.14, 0.24, 0.02), m), mx, my + 0.33, mz + 0.05));
      this.add('motor', place(new THREE.Mesh(rbox(0.52, 0.06, 0.5, 0.01), md), mx, 0.25, mz));
      this.add('motor', place(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.4), md), mx, 0.34, mz), false);
      // eixo
      this.add('motor', place(new THREE.Mesh(cylZ(0.035, 0.3), this.mat('motor', { color: COLORS.steel, metalness: 0.85, roughness: 0.3 })), mx, my, -0.1), false);
      // motobomba auxiliar de lubrificação do cárter (visível na frente do skid no ZP 55)
      this.add('motor', place(new THREE.Mesh(cylX(0.09, 0.26, 24), m), 0.05, 0.28, -0.7), false);
      this.add('motor', place(new THREE.Mesh(cylX(0.07, 0.12, 20), md), 0.22, 0.28, -0.7), false);
    }

    /* Transmissão: polias, volante e proteção em grade */
    {
      const steel = this.mat('belt', { color: 0x7d858d, metalness: 0.75, roughness: 0.35 });
      const dark = this.mat('belt', { color: COLORS.black, roughness: 0.8, metalness: 0.1 });
      const zBelt = -0.15;
      const c1 = new THREE.Vector2(-0.85, 0.6);
      const c2 = new THREE.Vector2(0.1, 0.66);

      // polia do motor
      const pulley = new THREE.Group();
      pulley.add(new THREE.Mesh(cylZ(0.14, 0.09, 32), steel));
      for (let i = 0; i < 3; i++) {
        const g = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.008, 6, 32), dark);
        g.position.z = -0.03 + i * 0.03;
        pulley.add(g);
      }
      pulley.position.set(c1.x, c1.y, zBelt);
      pulley.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.userData.component = 'belt'; o.castShadow = true; } });
      this.group('belt').add(pulley);
      this.rotors.push({ obj: pulley, axis: 'z', speed: 9 });

      // volante com raios
      const fly = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 12, 64), steel);
      rim.scale.z = 2;
      fly.add(rim);
      fly.add(new THREE.Mesh(cylZ(0.08, 0.12, 24), steel));
      for (let i = 0; i < 6; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.36, 0.04), steel);
        const a = (i / 6) * Math.PI * 2;
        spoke.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0);
        spoke.rotation.z = a - Math.PI / 2;
        fly.add(spoke);
      }
      fly.position.set(c2.x, c2.y, zBelt);
      fly.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.userData.component = 'belt'; o.castShadow = true; } });
      this.group('belt').add(fly);
      this.rotors.push({ obj: fly, axis: 'z', speed: 9 * (0.14 / 0.46) });

      // correias (tangentes externas)
      const r1 = 0.15, r2 = 0.46;
      const d = c2.clone().sub(c1);
      const dist = d.length();
      const ang = Math.atan2(d.y, d.x);
      const beta = Math.acos((r1 - r2) / dist);
      for (const s of [1, -1]) {
        // normal comum das tangentes externas
        const n = new THREE.Vector2(Math.cos(ang + s * beta), Math.sin(ang + s * beta));
        const p1 = c1.clone().addScaledVector(n, r1);
        const p2 = c2.clone().addScaledVector(n, r2);
        const len = p1.distanceTo(p2);
        const belt = new THREE.Mesh(new THREE.BoxGeometry(len, 0.012, 0.08), dark);
        belt.position.set((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, zBelt);
        belt.rotation.z = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        this.add('belt', belt, false);
      }

      // proteção em grade (envoltória convexa das duas polias)
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        pts.push(new THREE.Vector2(c1.x + Math.cos(a) * 0.26, c1.y + Math.sin(a) * 0.26));
        pts.push(new THREE.Vector2(c2.x + Math.cos(a) * 0.56, c2.y + Math.sin(a) * 0.56));
      }
      const hull = convexHull(pts);
      const shape = new THREE.Shape(hull);
      const guardGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.26, bevelEnabled: false, curveSegments: 4 });
      guardGeo.translate(0, 0, zBelt - 0.13);
      // alphaMap usa o canal verde: traço branco = opaco, fundo transparente
      const alphaTex = gridTexture(14, 5, '#ffffff', true);
      alphaTex.repeat.set(2.4, 2.4);
      this.disposables.push(alphaTex);
      const guardMat = this.mat('belt', {
        color: 0x1c1f23,
        alphaMap: alphaTex,
        transparent: true,
        alphaTest: 0.1,
        side: THREE.DoubleSide,
        roughness: 0.8,
        metalness: 0.3,
      });
      const guard = new THREE.Mesh(guardGeo, guardMat);
      this.add('belt', guard);
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(guardGeo, 25),
        new THREE.LineBasicMaterial({ color: 0x111316 }),
      );
      this.group('belt').add(edges);
    }

    /* Coolers */
    {
      const m = this.mat('cooler', { color: COLORS.cooler, roughness: 0.55, metalness: 0.3 });
      const md = this.mat('cooler', { color: 0x464d55, roughness: 0.6 });
      const bars = barTexture();
      bars.repeat.set(1, 6);
      this.disposables.push(bars);
      const grilleMat = this.mat('cooler', { color: 0xffffff, map: bars, roughness: 0.7, metalness: 0.4 });
      const blade = this.mat('cooler', { color: 0x2b3036, roughness: 0.6 });

      for (const x of [-0.86, 0.86]) {
        this.add('cooler', place(new THREE.Mesh(rbox(1.7, 0.4, 1.96, 0.02), m), x, 1.98, 0));
        // grelha superior
        const top = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.76), grilleMat);
        top.rotation.x = -Math.PI / 2;
        this.add('cooler', place(top, x, 2.182, 0), false);
        // moldura
        this.add('cooler', place(new THREE.Mesh(rbox(1.72, 0.03, 0.08, 0.008), md), x, 2.19, 0.94), false);
        this.add('cooler', place(new THREE.Mesh(rbox(1.72, 0.03, 0.08, 0.008), md), x, 2.19, -0.94), false);
        // coifa do ventilador
        const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 0.16, 48, 1, true), this.mat('cooler', { color: 0x6b747e, side: THREE.DoubleSide, roughness: 0.5 }));
        this.add('cooler', place(shroud, x, 1.7, 0));
        this.add('cooler', place(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.02, 8, 48), md), x, 1.62, 0), false).rotation.x = Math.PI / 2;
        // motor do ventilador
        this.add('cooler', place(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.22, 24), md), x, 1.5, 0));
        // hélice
        const fan = new THREE.Group();
        for (let i = 0; i < 5; i++) {
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.11), blade);
          const a = (i / 5) * Math.PI * 2;
          b.position.set(Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25);
          b.rotation.y = -a;
          b.rotation.x = 0.35;
          b.userData.component = 'cooler';
          fan.add(b);
        }
        fan.position.set(x, 1.66, 0);
        this.group('cooler').add(fan);
        this.rotors.push({ obj: fan, axis: 'y', speed: 7 });
      }
    }

    /* Tubulação */
    {
      const steel = this.mat('piping', { color: COLORS.steel, metalness: 0.9, roughness: 0.28 });
      const dark = this.mat('piping', { color: COLORS.bodyDark, roughness: 0.5 });
      const tube = (pts: [number, number, number][], r: number, pickable = true) => {
        const path = pipePath(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
        const geo = new THREE.TubeGeometry(path, Math.max(24, pts.length * 20), r, 14, false);
        return this.add('piping', new THREE.Mesh(geo, steel), pickable);
      };
      const flange = (x: number, y: number, z: number, axis: 'x' | 'y' | 'z', r: number) => {
        const g = new THREE.CylinderGeometry(r, r, 0.03, 20);
        if (axis === 'x') g.rotateZ(Math.PI / 2);
        if (axis === 'z') g.rotateX(Math.PI / 2);
        this.add('piping', place(new THREE.Mesh(g, steel), x, y, z), false);
      };

      // 1º estágio → cooler
      tube([[-1.07, 1.45, Z0], [-1.07, 1.62, Z0], [-1.07, 1.78, Z0]], 0.045);
      flange(-1.07, 1.56, Z0, 'y', 0.075);
      // cooler → 2º estágio (interestágio)
      tube([[-0.25, 1.78, 0.72], [-0.25, 1.42, 0.72], [0.98, 1.42, 0.72], [0.98, 0.64, 0.72], [1.12, 0.64, 0.72], [1.12, 0.64, 0.6]], 0.04);
      flange(0.3, 1.42, 0.72, 'x', 0.065);
      // 2º estágio → cooler (pós-resfriador)
      tube([[1.22, 1.24, Z0], [1.22, 1.5, Z0], [1.22, 1.78, Z0]], 0.035);
      flange(1.22, 1.52, Z0, 'y', 0.06);
      // saída: cooler → separador → rede
      tube([[1.45, 1.78, -0.2], [1.45, 1.3, -0.2]], 0.035);
      tube([[1.45, 0.97, -0.2], [1.98, 0.97, -0.2]], 0.035);
      flange(1.98, 0.97, -0.2, 'x', 0.07);
      flange(1.66, 0.97, -0.2, 'x', 0.06);
      // separador de condensado
      this.add('piping', place(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 28), dark), 1.45, 1.05, -0.2));
      this.add('piping', place(new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), dark), 1.45, 1.3, -0.2), false);
      this.add('piping', place(new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), dark), 1.45, 0.8, -0.2), false);
      tube([[1.45, 0.72, -0.2], [1.45, 0.3, -0.2]], 0.015, false);
      // válvula de saída
      this.add('piping', place(new THREE.Mesh(rbox(0.1, 0.1, 0.1, 0.01), dark), 1.82, 0.97, -0.2), false);
      this.add('piping', place(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), steel), 1.82, 1.08, -0.2), false);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 24), dark);
      wheel.rotation.x = Math.PI / 2;
      this.add('piping', place(wheel, 1.82, 1.16, -0.2), false);
      // linha de 1º estágio para o 2º lado (topo)
      tube([[-1.4, 1.78, -0.5], [-1.4, 1.2, -0.5], [-1.4, 1.2, 0.05], [-1.07, 1.2, 0.05], [-1.07, 0.98, 0.05]], 0.03, false);
    }

    /* Controlador */
    {
      const m = this.mat('panel', { color: 0x5b646e, roughness: 0.5 });
      const md = this.mat('panel', { color: COLORS.frame, roughness: 0.6 });
      this.add('panel', place(new THREE.Mesh(rbox(0.06, 1.0, 0.06, 0.01), md), 1.68, 0.66, -0.55));
      this.add('panel', place(new THREE.Mesh(rbox(0.14, 0.5, 0.42, 0.02), m), 1.72, 1.2, -0.55));
      const screenMat = new THREE.MeshBasicMaterial({ map: this.panelTexture, toneMapped: false });
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), screenMat);
      screen.rotation.y = Math.PI / 2;
      screen.userData.component = 'panel';
      this.group('panel').add(place(screen, 1.792, 1.27, -0.55));
      this.pickables.push(screen);
      // botões
      const btnGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.015, 16);
      btnGeo.rotateZ(Math.PI / 2);
      [0x2f8f4e, 0xc8372d, 0xe1a21a].forEach((c, i) => {
        const b = new THREE.Mesh(btnGeo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }));
        this.group('panel').add(place(b, 1.795, 1.08, -0.62 + i * 0.07));
      });
    }

    this.machine.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }

  private drawPanel() {
    const g = this.panelCanvas.getContext('2d')!;
    const { width: w, height: h } = this.panelCanvas;
    g.fillStyle = '#0f1a22';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#183040';
    g.fillRect(0, 0, w, 34);
    g.fillStyle = '#9fc3d6';
    g.font = '600 18px "IBM Plex Mono", monospace';
    g.fillText('CP-04  ZP 55', 14, 23);
    g.fillStyle = '#e8f1f6';
    g.font = '600 64px "IBM Plex Mono", monospace';
    g.fillText(this.state.panel.pressure, 14, 112);
    const valueWidth = g.measureText(this.state.panel.pressure).width;
    g.font = '500 22px "IBM Plex Mono", monospace';
    g.fillStyle = '#8fb0c2';
    g.fillText('bar', 14 + valueWidth + 10, 112);
    const s = this.state.panel.status;
    g.fillStyle = s === 'NORMAL' ? '#34a565' : s === 'ATENÇÃO' ? '#e2a019' : '#e04a3f';
    g.beginPath();
    g.arc(24, 160, 9, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#d7e6ee';
    g.font = '600 20px "IBM Plex Sans", sans-serif';
    g.fillText(s, 42, 167);
    this.panelTexture.needsUpdate = true;
  }

  /* ------------------------------ loop ---------------------------- */

  private resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private animate = () => {
    this.raf = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    if (this.state.running) {
      for (const r of this.rotors) r.obj.rotation[r.axis] += r.speed * dt;
    }

    // Vibração visual proporcional ao excesso sobre o normal (sutil)
    const excess = Math.max(0, this.state.vibration - 4.2);
    const amp = this.state.running ? Math.min(0.006, excess * 0.0014) : 0;
    this.machine.position.set(Math.sin(t * 61) * amp, Math.sin(t * 47) * amp * 0.5, Math.cos(t * 53) * amp);

    // Transição suave do alvo da câmera
    if (this.targetGoal) {
      this.controls.target.lerp(this.targetGoal, 0.06);
      if (this.controls.target.distanceTo(this.targetGoal) < 0.002) this.targetGoal = null;
    }

    this.updateHighlights(t);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.updateLabels();
  };

  private updateHighlights(t: number) {
    const { alertComponent, level, selected } = this.state;
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    for (const [id, mats] of this.componentMaterials) {
      let color = 0x000000;
      let intensity = 0;
      if (id === alertComponent && level !== 'normal') {
        color = level === 'anomalia' ? COLORS.crit : COLORS.warn;
        intensity = 0.25 + pulse * 0.45;
      } else if (id === selected) {
        color = COLORS.accent;
        intensity = 0.35;
      } else if (id === this.hovered) {
        color = COLORS.accent;
        intensity = 0.18;
      }
      for (const m of mats) {
        m.emissive.setHex(color);
        m.emissiveIntensity = intensity;
      }
    }
  }

  private tmp = new THREE.Vector3();

  private updateLabels() {
    if (!this.labels.size) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const placed: { el: HTMLElement; x: number; y: number }[] = [];

    for (const [key, el] of this.labels) {
      const p = this.tmp.copy(SENSOR_ANCHORS[key]).add(this.machine.position).project(this.camera);
      if (p.z > 1) {
        el.style.visibility = 'hidden';
        continue;
      }
      el.style.visibility = 'visible';
      placed.push({
        el,
        x: (p.x * 0.5 + 0.5) * w,
        y: (-p.y * 0.5 + 0.5) * h,
      });
    }

    // Repulsão vertical leve em espaço de tela para evitar sobreposição durante a rotação
    const minDx = 88;
    const minDy = 26;
    for (let iter = 0; iter < 3; iter++) {
      for (let i = 0; i < placed.length; i++) {
        for (let j = i + 1; j < placed.length; j++) {
          const a = placed[i];
          const b = placed[j];
          const dx = Math.abs(a.x - b.x);
          const dy = b.y - a.y;
          if (dx < minDx && Math.abs(dy) < minDy) {
            const push = (minDy - Math.abs(dy)) * 0.5;
            const sign = dy >= 0 ? 1 : -1;
            a.y -= sign * push;
            b.y += sign * push;
          }
        }
      }
    }

    for (const item of placed) {
      item.el.style.transform = `translate(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px)`;
    }
  }

  /* ---------------------------- interação ------------------------- */

  private pick(e: PointerEvent): ComponentId | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.pickables, false)[0];
    return (hit?.object.userData.component as ComponentId) ?? null;
  }

  private onPointerMove = (e: PointerEvent) => {
    if (e.buttons) return;
    const id = this.pick(e);
    if (id !== this.hovered) {
      this.hovered = id;
      this.renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
      this.callbacks.onHover?.(id);
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    this.downAt = { x: e.clientX, y: e.clientY };
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.downAt) return;
    const moved = Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y);
    this.downAt = null;
    if (moved > 5) return;
    const id = this.pick(e);
    this.callbacks.onSelect?.(id);
  };

  private onPointerLeave = () => {
    if (this.hovered) {
      this.hovered = null;
      this.callbacks.onHover?.(null);
    }
  };
}
