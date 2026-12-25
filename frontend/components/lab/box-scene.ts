import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BOARDS, gridCell, type Board, type Flute as NamedFlute, type Print, type Size } from "@/lib/box-lab";

/**
 * The Lab's 3D box. Plain three.js with no React in it.
 *
 * Everything is modelled in millimetres and scaled to fit the frame, so the
 * proportions, the wall thickness and the flute spacing are all true to the
 * size entered. Frames are drawn only while something is changing.
 */

export interface BoxState extends Size {
  board: Board;
  print: Print;
  open: boolean;
  wall: boolean;
  /** Dimension lines and labels. */
  dimensions: boolean;
  /** Shown inside the box while it is open. */
  product: Size | null;
  /** Boxes piled on top of this one. */
  stack: number;
  /** Printed on the front in place of the sample wording. */
  words?: string;
  /** False leaves only the product on the bench; the walls rise when it turns true. */
  shell?: boolean;
}

export interface BoxLabels {
  length: HTMLElement;
  width: HTMLElement;
  height: HTMLElement;
}

type Flute = NamedFlute | "A";

/** Flutes from the outside in. */
const LAYERS: Record<Board, Flute[]> = {
  B: ["B"],
  C: ["C"],
  E: ["E"],
  BC: ["B", "C"],
  ABC: ["A", "B", "C"],
  mailer: ["E"],
};

/** Waves per texture tile and relative depth. One tile covers 31.25 mm. */
const FLUTES: Record<Flute, { waves: number; depth: number }> = {
  A: { waves: 3, depth: 4.7 },
  B: { waves: 5, depth: 2.8 },
  C: { waves: 4, depth: 3.8 },
  E: { waves: 9, depth: 1.5 },
};
const EDGE_TILE = 31.25;
const KRAFT_TILE = 220;

const REST = { yaw: -0.62, pitch: 0.42 };
const WALL_VIEW = { yaw: -0.3, pitch: 0.62 };

function canvas(width: number, height: number) {
  const el = document.createElement("canvas");
  el.width = width;
  el.height = height;
  const ctx = el.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  return { el, ctx };
}

function kraftTexture() {
  const { el, ctx } = canvas(512, 512);
  ctx.fillStyle = "#c9a073";
  ctx.fillRect(0, 0, 512, 512);
  // Paper fibres: short strokes, wrapped at the edges so the tile is seamless.
  for (let i = 0; i < 5200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const angle = Math.random() * Math.PI;
    const len = 2 + Math.random() * 9;
    ctx.strokeStyle =
      Math.random() > 0.5
        ? `rgba(255,232,200,${Math.random() * 0.16})`
        : `rgba(92,56,22,${Math.random() * 0.13})`;
    ctx.lineWidth = 0.5 + Math.random() * 0.7;
    for (const dx of [0, x < 12 ? 512 : -512]) {
      for (const dy of [0, y < 12 ? 512 : -512]) {
        ctx.beginPath();
        ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx + Math.cos(angle) * len, y + dy + Math.sin(angle) * len);
        ctx.stroke();
      }
    }
  }
  const texture = new CanvasTexture(el);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** The cut edge of the board. `waves` is the end-on view, otherwise side-on. */
function edgeTexture(flutes: Flute[], waves: boolean) {
  const H = 192;
  const W = 768;
  const { el, ctx } = canvas(W, H);
  ctx.fillStyle = "#4c3017";
  ctx.fillRect(0, 0, W, H);

  const liner = H * (flutes.length === 1 ? 0.13 : flutes.length === 2 ? 0.085 : 0.06);
  const total = flutes.reduce((sum, f) => sum + FLUTES[f].depth, 0);
  const room = H - liner * (flutes.length + 1);
  let y = 0;
  const drawLiner = () => {
    ctx.fillStyle = "#d9b588";
    ctx.fillRect(0, y, W, liner);
    ctx.fillStyle = "rgba(80,48,18,0.35)";
    ctx.fillRect(0, y + liner - 1.5, W, 1.5);
    y += liner;
  };

  drawLiner();
  for (const id of flutes) {
    const depth = (FLUTES[id].depth / total) * room;
    if (waves) {
      const stroke = Math.max(7, liner * 0.8);
      const amp = (depth - stroke * 0.7) / 2;
      const mid = y + depth / 2;
      ctx.beginPath();
      for (let x = -8; x <= W + 8; x += 2) {
        const py = mid + Math.sin((x / W) * Math.PI * 2 * FLUTES[id].waves) * amp;
        if (x === -8) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.lineWidth = stroke;
      ctx.strokeStyle = "#c2925c";
      ctx.stroke();
    } else {
      ctx.fillStyle = "#a87b49";
      ctx.fillRect(0, y, W, depth);
    }
    y += depth;
    drawLiner();
  }

  const texture = new CanvasTexture(el);
  texture.wrapS = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** The surface the box stands on. */
export interface Surface {
  floor: string;
  line: string;
  background: string;
}

const BENCH: Surface = { floor: "#2b2622", line: "#6b5b4b", background: "#1c1917" };

/** One square of the bench grid. */
function gridTexture({ floor, line }: Surface) {
  const { el, ctx } = canvas(256, 256);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = line;
  ctx.lineWidth = 5;
  ctx.strokeRect(0, 0, 256, 256);
  const texture = new CanvasTexture(el);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function drawArrow(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + s * 0.5, y + s * 0.55);
  ctx.lineTo(x + s * 0.2, y + s * 0.55);
  ctx.lineTo(x + s * 0.2, y + s * 1.25);
  ctx.lineTo(x - s * 0.2, y + s * 1.25);
  ctx.lineTo(x - s * 0.2, y + s * 0.55);
  ctx.lineTo(x - s * 0.5, y + s * 0.55);
  ctx.closePath();
  ctx.fill();
}

function printTexture(print: Print, w: number, h: number, font: string, text: string) {
  const k = 1024 / Math.max(w, h);
  const W = Math.max(32, Math.round(w * k));
  const H = Math.max(32, Math.round(h * k));
  const { el, ctx } = canvas(W, H);
  const unit = Math.min(W, H);
  const words = (text: string, cx: number, cy: number, maxW: number, maxH: number) => {
    let size = maxH;
    ctx.font = `700 ${size}px ${font}`;
    size *= Math.min(1, maxW / ctx.measureText(text).width);
    ctx.font = `700 ${size}px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, cx, cy);
  };

  if (print === "one-color") {
    ctx.fillStyle = "rgba(38,28,20,0.86)";
    if (text) words(text, W / 2, H * 0.46, W * 0.66, unit * 0.2);
    const s = unit * 0.12;
    const x = W - unit * 0.14;
    const y = H - unit * 0.3;
    drawArrow(ctx, x - s * 1.25, y, s);
    drawArrow(ctx, x, y, s);
    ctx.fillRect(x - s * 1.85, y + s * 1.45, s * 2.45, s * 0.13);
  } else {
    // Full-colour artwork: a solid panel with a two-colour base.
    // The ends, which carry no words, are mirrored so the bands meet at the corners.
    if (!text) ctx.setTransform(-1, 0, 0, 1, W, 0);
    ctx.fillStyle = "rgba(20,74,72,0.95)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#e0a03c";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.72);
    ctx.lineTo(W, H * 0.56);
    ctx.lineTo(W, H);
    ctx.fill();
    ctx.fillStyle = "#c4552d";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.88);
    ctx.lineTo(W, H * 0.76);
    ctx.lineTo(W, H);
    ctx.fill();
    ctx.fillStyle = "#f7efe2";
    if (text) words(text, W / 2, H * 0.36, W * 0.7, unit * 0.2);
  }
  const texture = new CanvasTexture(el);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function createBoxScene(host: HTMLElement, labels: BoxLabels, initial: BoxState, options: {
  reducedMotion: boolean;
  font: string;
  onLost: () => void;
  /** Boxes that have landed on the pile so far. */
  onStack: (count: number) => void;
  surface?: Surface;
}) {
  const surface = options.surface ?? BENCH;
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const dom = renderer.domElement;
  dom.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  dom.setAttribute("aria-hidden", "true");
  host.prepend(dom);

  const scene = new Scene();
  scene.background = new Color(surface.background);
  const fog = new Fog(surface.background, 1, 10);
  scene.fog = fog;
  const camera = new PerspectiveCamera(26, 1, 0.01, 40);
  const turn = new Group(); // yaw
  const box = new Group(); // millimetres, scaled to fit
  const shell = new Group(); // everything made of board, on the bottom box
  turn.add(box);
  scene.add(turn);

  scene.add(new AmbientLight(0xffffff, 0.55), new HemisphereLight(0xffffff, 0xd9b991, 1.15));
  const sun = new DirectionalLight(0xfff4e4, 2.5);
  sun.position.set(-2.4, 4.2, 3.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.012;
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 12 });
  scene.add(sun);

  // The bench turns with the box, like a turntable, and its grid is to scale.
  const grid = gridTexture(surface);
  const ground = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ map: grid, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.002;
  ground.receiveShadow = true;
  turn.add(ground);

  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const kraft = kraftTexture();
  kraft.anisotropy = grid.anisotropy = anisotropy;
  const face = new MeshStandardMaterial({ map: kraft, roughness: 0.94 });
  const ends = new MeshStandardMaterial({ roughness: 1 });
  const sides = new MeshStandardMaterial({ roughness: 1 });
  const tapeMaterial = new MeshStandardMaterial({
    color: new Color("#b98a55"), roughness: 0.38, transparent: true, opacity: 0.82,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const inkMaterials = [0, 1].map(() => new MeshStandardMaterial({
    roughness: 0.85, transparent: true,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  }));
  const goods = new MeshStandardMaterial({ color: 0x7f918d, roughness: 0.7 });
  const lineMaterial = new LineBasicMaterial({ color: 0xd4a574, fog: false });
  const lines = new LineSegments(new BufferGeometry(), lineMaterial);
  lines.frustumCulled = false;

  let target: BoxState = { ...initial };
  const now = {
    l: 1, w: 1, h: 1, t: 1,
    open: options.reducedMotion ? Number(initial.open) : 1,
    wall: Number(initial.wall),
    stack: options.reducedMotion ? initial.stack : 0,
    shell: Number(initial.shell ?? true),
    yaw: options.reducedMotion ? REST.yaw : REST.yaw - 0.9,
    pitch: REST.pitch,
  };
  const goal = { yaw: REST.yaw, pitch: REST.pitch };

  /** Impossible shapes are drawn as the nearest sensible one, never as a sliver. */
  const goalSize = () => {
    const raw = [target.length, target.width, target.height].map((n) => (Number.isFinite(n) && n > 0 ? n : 1));
    const max = Math.max(...raw);
    const [l, w, h] = raw.map((n) => Math.max(n, max * 0.06));
    return { l, w, h, t: Math.min(BOARDS[target.board].mm, Math.min(l, w, h) * 0.12) };
  };
  Object.assign(now, goalSize());

  let flaps: { pivot: Group; axis: "x" | "z"; closed: number; opened: number; order: number }[] = [];
  let wallPoint = new Vector3();
  let wallPivot: Group = box;
  let tape: Mesh[] = [];
  let pile: Mesh[] = [];
  let item: Mesh | null = null;
  let landed = 0;

  const panel = (w: number, h: number, t: number) => {
    const geometry = new BoxGeometry(w, h, t);
    const uv = geometry.attributes.uv;
    // Vertex order is +x, -x, +y, -y, +z, -z, four each.
    for (let i = 0; i < 24; i++) {
      const side = Math.floor(i / 4);
      const u = uv.getX(i);
      const v = uv.getY(i);
      if (side < 2) uv.setXY(i, (v * h) / EDGE_TILE, u);
      else if (side < 4) uv.setXY(i, (u * w) / EDGE_TILE, v);
      else uv.setXY(i, (u * w) / KRAFT_TILE, (v * h) / KRAFT_TILE);
    }
    const mesh = new Mesh(geometry, [sides, sides, ends, ends, face, face]);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };

  /**
   * A score line. The box is one sheet, so where two panels meet the board
   * bends round and no cut edge shows. Runs along y, centred on the hinge.
   */
  const fold = (length: number, t: number) => {
    const geometry = new CylinderGeometry(t / 2, t / 2, length, 20);
    const { uv, normal } = geometry.attributes;
    const middle = geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) {
      if (Math.abs(normal.getY(i)) < 0.5) {
        uv.setXY(i, (uv.getX(i) * Math.PI * t) / KRAFT_TILE, (uv.getY(i) * length) / KRAFT_TILE);
      } else {
        // The layers follow the bend: outer liner at the rim.
        uv.setXY(i, 0.5, 0.5 + Math.hypot(middle.getX(i), middle.getZ(i)) / t);
      }
    }
    const mesh = new Mesh(geometry, [face, sides, sides]);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };

  /** Print on one wall, carried halfway round the corner folds at each end. */
  const skin = (width: number, height: number, t: number, lift: number, material: MeshStandardMaterial) => {
    const steps = 5;
    const geometry = new PlaneGeometry(width, height, steps * 2 + 1, 1);
    const { position, normal, uv } = geometry.attributes;
    const r = t / 2;
    const columns = steps * 2 + 2;
    for (let i = 0; i < position.count; i++) {
      const column = i % columns;
      const side = column <= steps ? -1 : 1;
      const angle = ((side < 0 ? steps - column : column - steps - 1) / steps) * (Math.PI / 4);
      const x = side * (width / 2 - r + Math.sin(angle) * (r + lift));
      position.setX(i, x);
      position.setZ(i, Math.cos(angle) * (r + lift) - r);
      normal.setXYZ(i, side * Math.sin(angle), 0, Math.cos(angle));
      uv.setX(i, MathUtils.clamp(x / width + 0.5, 0, 1));
    }
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    return mesh;
  };

  const add = (parent: Group, mesh: Mesh, x: number, y: number, z: number, ry = 0, rx = 0) => {
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, 0);
    parent.add(mesh);
    return mesh;
  };

  const rebuild = () => {
    box.traverse((node) => {
      if (node instanceof Mesh) node.geometry.dispose();
    });
    box.clear();
    shell.clear();
    box.add(shell);
    flaps = [];
    tape = [];
    pile = [];
    item = null;
    const { l, w, h, t } = now;
    const mailer = target.board === "mailer";
    const inner = w - 2 * t;

    add(shell, panel(l - 2 * t, inner, t), 0, t / 2, 0, 0, -Math.PI / 2);
    // Hinges run through the middle of the board. The end flaps fold in under
    // the long ones, so their hinge sits one board lower.
    const q = Math.PI / 2;
    const hx = l / 2 - t / 2;
    const hz = w / 2 - t / 2;
    const longTop = h - t / 2;
    const endTop = h - 1.5 * t;
    for (const side of [1, -1]) {
      const back = side < 0 ? Math.PI : 0;
      add(shell, panel(l - t, longTop, t), 0, longTop / 2, side * hz, back);
      add(shell, panel(w - t, endTop, t), side * hx, endTop / 2, 0, side * q);
      add(shell, fold(l - t, t), 0, longTop, side * hz).rotation.z = q;
      add(shell, fold(w - t, t), side * hx, endTop, 0, 0, q);
      for (const end of [1, -1]) {
        add(shell, fold(endTop, t), end * hx, endTop / 2, side * hz);
        const corner = new Mesh(new SphereGeometry(t / 2, 16, 10), face);
        corner.castShadow = corner.receiveShadow = true;
        add(shell, corner, end * hx, endTop, side * hz);
      }
    }

    const flap = (
      parent: Group, at: [number, number, number], width: number, len: number,
      axis: "x" | "z", closed: number, opened: number, order: number
    ) => {
      const pivot = new Group();
      pivot.position.set(...at);
      const mesh = panel(width, len, t);
      add(pivot, mesh, 0, len / 2, 0, axis === "z" ? Math.PI / 2 : 0);
      parent.add(pivot);
      flaps.push({ pivot, axis, closed, opened, order });
      return pivot;
    };

    if (mailer) {
      // The lid drops in behind the rolled front wall; its tuck flap is the one cut edge.
      const reach = w - 2 * t;
      const tuckH = Math.min(h * 0.7, w * 0.4);
      const lid = flap(shell, [0, longTop, -hz], l - t, reach, "x", q, -0.3, 0);
      const tuck = flap(lid, [0, reach, 0], l - 2.4 * t, tuckH, "x", q, 0.5, 0);
      add(lid, fold(l - 2.4 * t, t), 0, reach, 0).rotation.z = q;
      wallPivot = tuck;
      wallPoint = new Vector3(l * 0.3, tuckH, 0);
    } else {
      const major = w / 2 - t / 2 - Math.max(0.3, t * 0.06);
      const minor = Math.min(w / 2, l / 2 - t) - t / 2;
      const front = flap(shell, [0, longTop, hz], l - t, major, "x", -q, 0.62, 0);
      flap(shell, [0, longTop, -hz], l - t, major, "x", q, -0.42, 0);
      flap(shell, [hx, endTop, 0], inner - t * 0.2, minor, "z", q, -0.5, 1);
      flap(shell, [-hx, endTop, 0], inner - t * 0.2, minor, "z", -q, 0.5, 1);
      wallPivot = front;
      wallPoint = new Vector3(l * 0.3, major, 0);

      const tw = Math.min(48, w * 0.24);
      const drop = Math.min(60, h * 0.3);
      const strip = (tapeW: number, tapeH: number) => {
        const mesh = new Mesh(new PlaneGeometry(tapeW, tapeH), tapeMaterial);
        mesh.receiveShadow = true;
        tape.push(mesh);
        return mesh;
      };
      const lift = Math.max(0.15, t * 0.04);
      add(shell, strip(l + 2 * lift, tw), 0, h + lift, 0, 0, -q);
      add(shell, strip(tw, drop), l / 2 + lift, h - drop / 2 + lift, 0, q);
      add(shell, strip(tw, drop), -(l / 2 + lift), h - drop / 2 + lift, 0, -q);
    }

    if (target.print !== "plain") {
      const lift = Math.max(0.1, t * 0.03);
      for (let side = 0; side < 4; side++) {
        const wide = side % 2 === 0;
        const out = (wide ? w : l) / 2;
        const art = skin(wide ? l : w, endTop, t, lift, inkMaterials[side % 2]);
        add(shell, art, Math.sin(side * q) * out, endTop / 2, Math.cos(side * q) * out, side * q);
      }
    }
    if (target.product) {
      // Sits on the bottom board, centred, and never pokes through the walls.
      const pl = Math.min(target.product.length, l - 2 * t);
      const ph = Math.min(target.product.height, h - 2 * t);
      const pw = Math.min(target.product.width, inner);
      item = new Mesh(new BoxGeometry(pl, ph, pw), goods);
      item.castShadow = item.receiveShadow = true;
      item.position.y = t + Math.max(ph / 2, (h - 3 * t) / 2);
      box.add(item);
    }

    if (target.stack > 0 || now.stack > 0) {
      const geometry = new RoundedBoxGeometry(l, h * 0.985, w, 3, t / 2);
      const uv = geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const side = Math.floor((i / uv.count) * 6);
        const wide = side < 2 ? w : l;
        const deep = side === 2 || side === 3 ? w : h;
        uv.setXY(i, (uv.getX(i) * wide) / KRAFT_TILE, (uv.getY(i) * deep) / KRAFT_TILE);
      }
      for (let i = 0; i < Math.max(target.stack, Math.ceil(now.stack)); i++) {
        const mesh = new Mesh(geometry, face);
        mesh.castShadow = mesh.receiveShadow = true;
        if (target.print !== "plain") {
          for (let side = 0; side < 4; side++) {
            const wide = side % 2 === 0;
            const art = skin(wide ? l : w, endTop, t, Math.max(0.1, t * 0.03), inkMaterials[side % 2]);
            const out = (wide ? w : l) / 2;
            art.rotation.y = side * q;
            art.position.set(Math.sin(side * q) * out, endTop / 2 - h / 2, Math.cos(side * q) * out);
            mesh.add(art);
          }
        }
        if (!mailer) {
          const lift = Math.max(0.15, t * 0.04);
          const tw = Math.min(48, w * 0.24);
          const drop = Math.min(60, h * 0.3);
          const top = new Mesh(new PlaneGeometry(l, tw), tapeMaterial);
          top.rotation.x = -q;
          top.position.y = h * 0.4925 + lift;
          mesh.add(top);
          for (const side of [1, -1]) {
            const end = new Mesh(new PlaneGeometry(tw, drop), tapeMaterial);
            end.rotation.y = side * q;
            end.position.set(side * (l / 2 + lift), h * 0.4925 - drop / 2, 0);
            mesh.add(end);
          }
        }
        pile.push(mesh);
        box.add(mesh);
      }
    }
    box.add(lines);
  };

  let printKey = "";
  const reprint = () => {
    const { l, w, h } = goalSize();
    const key = target.print === "plain" ? "plain" : [target.print, l, w, h, target.words].join();
    if (key === printKey) return;
    printKey = key;
    const front = target.words ?? (target.print === "one-color" ? "YOUR LOGO" : "YOUR BRAND");
    inkMaterials.forEach((material, i) => {
      const old = material.map;
      material.map = key === "plain" ? null : printTexture(target.print, i ? w : l, h, options.font, i === 0 ? front : "");
      if (!old !== !material.map) material.needsUpdate = true;
      old?.dispose();
    });
  };

  const edges = () => {
    const flutes = LAYERS[target.board];
    for (const [material, waves] of [[ends, true], [sides, false]] as const) {
      const old = material.map;
      material.map = edgeTexture(flutes, waves);
      material.map.anisotropy = anisotropy;
      if (!old) material.needsUpdate = true;
      old?.dispose();
    }
  };

  const point = new Vector3();
  const place = (el: HTMLElement, at: [number, number, number], push: [number, number], show: boolean) => {
    point.set(...at);
    box.localToWorld(point).project(camera);
    const x = ((point.x + 1) / 2) * host.clientWidth + push[0];
    const y = ((1 - point.y) / 2) * host.clientHeight + push[1];
    const halfW = el.offsetWidth / 2 + 6;
    const cx = MathUtils.clamp(x, halfW, Math.max(halfW, host.clientWidth - halfW));
    const cy = MathUtils.clamp(y, 16, Math.max(16, host.clientHeight - 16));
    el.style.opacity = show ? "1" : "0";
    return { el, cx, cy, halfW };
  };
  const put = (el: HTMLElement, cx: number, cy: number) => {
    el.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) translate(-50%, -50%)`;
  };

  const draw = () => {
    const { l, w, h } = now;
    const smooth = (v: number) => v * v * (3 - 2 * v);
    for (const f of flaps) {
      // Order 0 lifts first and lands last, as real flaps do.
      const part = MathUtils.clamp(f.order === 0 ? now.open / 0.75 : (now.open - 0.25) / 0.75, 0, 1);
      f.pivot.rotation[f.axis] = MathUtils.lerp(f.closed, f.opened, smooth(part));
    }
    const sealed = 1 - MathUtils.clamp(now.open / 0.06, 0, 1);
    tapeMaterial.opacity = 0.82 * sealed;
    for (const strip of tape) strip.visible = sealed > 0.01;

    shell.scale.y = Math.max(0.001, now.shell);
    shell.visible = now.shell > 0.01;
    if (item) item.visible = (now.open > 0.02 || now.shell < 0.98) && now.wall < 0.3;
    pile.forEach((mesh, i) => {
      const part = MathUtils.clamp(now.stack - i, 0, 1);
      mesh.visible = part > 0;
      // Falls the last stretch and stops dead; cartons do not bounce.
      mesh.position.set(0, h * (i + 1.5) + (1 - part * part) * h * 0.9, 0);
    });
    const count = Math.floor(now.stack + 0.001);
    if (count !== landed) {
      landed = count;
      options.onStack(count);
    }

    // Frame the box plus whatever the flaps add to it.
    const reach = target.board === "mailer" ? w * 0.95 : w * 0.42;
    const tall = Math.max(h + reach * now.open, h * (1 + now.stack));
    const spread = target.board === "mailer" ? 0 : Math.min(w, l) * 0.42 * now.open;
    const radius = Math.hypot(l + spread, w + spread, tall) / 2;
    const scale = 1 / radius;
    box.scale.setScalar(scale);
    turn.rotation.y = now.yaw;
    const span = 14;
    const squares = span / (gridCell({ length: l, width: w, height: h }) * scale);
    ground.scale.setScalar(span);
    grid.repeat.set(squares, squares);
    grid.offset.setScalar(-((squares / 2) % 1));
    turn.updateMatrixWorld(true);

    const aspect = camera.aspect;
    const half = MathUtils.degToRad(camera.fov / 2);
    // Narrow frames need more margin, or the height label covers the box.
    const margin = 1.08 + MathUtils.clamp((1.6 - aspect) * 0.35, 0, 0.2);
    const fit = margin / Math.sin(Math.min(half, Math.atan(Math.tan(half) * aspect)));
    const centre = new Vector3(0, (tall / 2) * scale, 0);
    const close = wallPivot.localToWorld(wallPoint.clone());
    // One zoom for every board, so a thin wall looks thinner than a thick one.
    // Only the 1.5 mm mailer gets closer. Shrinks along with a capped wall.
    const board = BOARDS[target.board].mm;
    const framed = (target.board === "mailer" ? 2 : 3.6) * (goalSize().t / board);
    const near = Math.max((framed * scale * 6.5) / Math.tan(half), 0.05);
    const z = smooth(now.wall);
    const look = centre.lerp(close, z);
    // Interpolate distance geometrically so the zoom feels even.
    const distance = Math.exp(MathUtils.lerp(Math.log(fit), Math.log(near), z));
    camera.near = Math.min(0.2, distance / 20);
    fog.near = distance + 0.9;
    fog.far = distance + 4.2;
    camera.updateProjectionMatrix();
    camera.position.set(0, Math.sin(now.pitch), Math.cos(now.pitch)).multiplyScalar(distance).add(look);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    // Dimension lines sit on whichever edges face the viewer.
    const cos = Math.cos(now.yaw);
    const sin = Math.sin(now.yaw);
    const sz = cos >= 0 ? 1 : -1;
    const sx = -sin >= 0 ? 1 : -1;
    const gap = radius * 0.09;
    const tick = radius * 0.035;
    const zl = sz * (w / 2 + gap);
    const xw = sx * (l / 2 + gap);
    // Of the two silhouette corners, take the one on the left of the screen.
    const cornerA = [-sx * (l / 2), sz * (w / 2)];
    const cornerB = [sx * (l / 2), -sz * (w / 2)];
    const screenX = (c: number[]) => c[0] * cos + c[1] * sin;
    const c = screenX(cornerA) < screenX(cornerB) ? cornerA : cornerB;
    const hx = c[0] - gap * cos;
    const hz = c[1] - gap * sin;
    const y = radius * 0.004;
    const attribute = lines.geometry.getAttribute("position");
    const values = [
      -l / 2, y, zl, l / 2, y, zl, -l / 2, y, zl - tick, -l / 2, y, zl + tick, l / 2, y, zl - tick, l / 2, y, zl + tick,
      xw, y, -w / 2, xw, y, w / 2, xw - tick, y, -w / 2, xw + tick, y, -w / 2, xw - tick, y, w / 2, xw + tick, y, w / 2,
      hx, y, hz, hx, h, hz,
      hx - tick * cos, y, hz - tick * sin, hx + tick * cos, y, hz + tick * sin,
      hx - tick * cos, h, hz - tick * sin, hx + tick * cos, h, hz + tick * sin,
    ];
    if (attribute) {
      (attribute.array as Float32Array).set(values);
      attribute.needsUpdate = true;
    } else {
      lines.geometry.setAttribute("position", new Float32BufferAttribute(values, 3));
    }
    const dims = target.dimensions && now.wall < 0.05;
    lines.visible = dims;
    const a = place(labels.length, [0, y, zl], [0, 15], dims && Math.abs(cos) > 0.2);
    const b = place(labels.width, [xw, y, 0], [0, 15], dims && Math.abs(sin) > 0.2);
    const e = place(labels.height, [hx, h / 2, hz], [-(labels.height.offsetWidth / 2 + 7), 0], dims);
    // On a narrow box the two base labels would collide: part them evenly.
    const overlap = a.halfW + b.halfW - Math.abs(a.cx - b.cx);
    if (overlap > 0 && Math.abs(a.cy - b.cy) < 24) {
      const side = a.cx <= b.cx ? -1 : 1;
      a.cx += (side * overlap) / 2;
      b.cx -= (side * overlap) / 2;
    }
    for (const spot of [a, b, e]) put(spot.el, spot.cx, spot.cy);
    renderer.render(scene, camera);
  };

  let frame = 0;
  let last = 0;
  let visible = true;
  let dirty = true;
  const step = (time: number) => {
    frame = 0;
    const dt = last ? Math.min((time - last) / 1000, 0.05) : 1 / 60;
    last = time;
    const size = goalSize();
    let moving = false;
    const ease = (key: keyof typeof now, to: number, rate: number, epsilon: number) => {
      const delta = to - now[key];
      if (delta === 0) return false;
      if (options.reducedMotion || Math.abs(delta) < epsilon) now[key] = to;
      else {
        now[key] += delta * (1 - Math.exp(-rate * dt));
        moving = true;
      }
      return true;
    };
    const resized = [
      ease("l", size.l, 9, size.l * 0.001), ease("w", size.w, 9, size.w * 0.001),
      ease("h", size.h, 9, size.h * 0.001), ease("t", size.t, 9, size.t * 0.002),
    ].some(Boolean);
    ease("open", Number(target.open || target.wall), 3.6, 0.002);
    ease("wall", Number(target.wall), 3.4, 0.002);
    const drop = target.stack - now.stack;
    if (drop !== 0) {
      if (options.reducedMotion) now.stack = target.stack;
      else {
        // Up at a steady working pace, down quickly.
        now.stack = drop > 0 ? Math.min(target.stack, now.stack + dt * 2.4) : Math.max(target.stack, now.stack - dt * 14);
        moving = true;
      }
      if (now.stack === 0) dirty = true;
    }
    ease("shell", Number(target.shell ?? true), 5, 0.002);
    ease("yaw", goal.yaw, 10, 0.0005);
    ease("pitch", goal.pitch, 10, 0.0005);
    if (resized || dirty) {
      dirty = false;
      rebuild();
    }
    draw();
    if (moving) request();
    else last = 0;
  };
  const request = () => {
    if (!frame && visible) frame = requestAnimationFrame(step);
  };

  const resize = () => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    request();
  };
  const resizer = new ResizeObserver(resize);
  resizer.observe(host);
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
  });
  watcher.observe(host);
  const lost = (event: Event) => {
    event.preventDefault();
    options.onLost();
  };
  dom.addEventListener("webglcontextlost", lost);

  edges();
  reprint();
  resize();

  return {
    update(next: BoxState) {
      const previous = target;
      target = { ...next };
      if (previous.board !== next.board) edges();
      reprint();
      const item = (size: Size | null) => size && [size.length, size.width, size.height].join();
      if (
        previous.board !== next.board ||
        previous.print !== next.print ||
        previous.stack !== next.stack ||
        item(previous.product) !== item(next.product)
      ) {
        dirty = true;
      }
      if (previous.wall !== next.wall) {
        // Come round to the front by the shortest way.
        const view = next.wall ? WALL_VIEW : REST;
        const full = Math.PI * 2;
        goal.yaw = view.yaw + Math.round((goal.yaw - view.yaw) / full) * full;
        goal.pitch = view.pitch;
      }
      request();
    },
    turnBy(yaw: number, pitch: number) {
      goal.yaw += yaw;
      goal.pitch = MathUtils.clamp(goal.pitch + pitch, 0.06, 1.35);
      request();
    },
    dispose() {
      if (frame) cancelAnimationFrame(frame);
      visible = false;
      resizer.disconnect();
      watcher.disconnect();
      dom.removeEventListener("webglcontextlost", lost);
      box.traverse((node) => {
        if (node instanceof Mesh) node.geometry.dispose();
      });
      lines.geometry.dispose();
      ground.geometry.dispose();
      ground.material.dispose();
      grid.dispose();
      for (const material of [face, ends, sides, goods, tapeMaterial, ...inkMaterials]) {
        material.map?.dispose();
        material.dispose();
      }
      lineMaterial.dispose();
      sun.dispose();
      renderer.dispose();
      dom.remove();
    },
  };
}

export type BoxSceneHandle = ReturnType<typeof createBoxScene>;
