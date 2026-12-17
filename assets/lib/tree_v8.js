/* ============================================================
   tree-js (github.com/dgreenheck/tree-js, MIT) 程序化树木
   生成 → 归一化 → 逐顶点雪/树皮/叶片着色 → InstancedMesh
   ============================================================ */
const TREE_STYLE = {
  snow: [0.93, 0.96, 0.985],
  barkPine: [0.235, 0.165, 0.115],
  barkAspen: [0.80, 0.77, 0.70],
  barkAspenDark: [0.36, 0.27, 0.19]
};
const TREE_PATCHES = {
  /* 主地图远景：低面数雪松（≈300–460 tri/棵） */
  pineLowA: {
    seed: 11, type: 'evergreen',
    bark: { type: 'Bark003', tint: 0xffffff, textured: false, flatShading: false },
    branch: {
      levels: 2, angle: { 1: 82, 2: 42, 3: 50 }, children: { 0: 8, 1: 2, 2: 1 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.01 },
      gnarliness: { 0: 0.03, 1: 0.08, 2: 0.12, 3: 0 },
      length: { 0: 26, 1: 11, 2: 5, 3: 1 }, radius: { 0: 0.95, 1: 0.45, 2: 0.28, 3: 0.2 },
      sections: { 0: 4, 1: 3, 2: 2, 3: 2 }, segments: { 0: 4, 1: 3, 2: 3, 3: 2 },
      start: { 1: 0.16, 2: 0.22, 3: 0.3 }, taper: { 0: 0.85, 1: 0.8, 2: 0.8, 3: 0.8 },
      twist: { 0: 0, 1: 0, 2: 0, 3: 0 }
    },
    leaves: { type: 'pine', map: null, billboard: 'single', angle: 50, count: 5, start: 0.04, size: 4.4, sizeVariance: 0.3, tint: 0xffffff, alphaTest: 0.32, roundedNormals: true },
    trellis: { enabled: false }
  },
  pineLowB: {
    seed: 22, type: 'evergreen',
    bark: { type: 'Bark003', tint: 0xffffff, textured: false, flatShading: false },
    branch: {
      levels: 2, angle: { 1: 88, 2: 44, 3: 50 }, children: { 0: 7, 1: 2, 2: 1 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.01 },
      gnarliness: { 0: 0.04, 1: 0.09, 2: 0.12, 3: 0 },
      length: { 0: 24, 1: 10, 2: 5, 3: 1 }, radius: { 0: 0.95, 1: 0.45, 2: 0.28, 3: 0.2 },
      sections: { 0: 3, 1: 3, 2: 2, 3: 2 }, segments: { 0: 4, 1: 3, 2: 2, 3: 2 },
      start: { 1: 0.16, 2: 0.22, 3: 0.3 }, taper: { 0: 0.85, 1: 0.8, 2: 0.8, 3: 0.8 },
      twist: { 0: 0, 1: 0, 2: 0, 3: 0 }
    },
    leaves: { type: 'pine', map: null, billboard: 'single', angle: 52, count: 4, start: 0.04, size: 4.9, sizeVariance: 0.3, tint: 0xffffff, alphaTest: 0.32, roundedNormals: true },
    trellis: { enabled: false }
  },
  pineLowC: {
    seed: 33, type: 'evergreen',
    bark: { type: 'Bark003', tint: 0xffffff, textured: false, flatShading: false },
    branch: {
      levels: 2, angle: { 1: 78, 2: 40, 3: 50 }, children: { 0: 9, 1: 2, 2: 1 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.01 },
      gnarliness: { 0: 0.03, 1: 0.07, 2: 0.1, 3: 0 },
      length: { 0: 28, 1: 10, 2: 4, 3: 1 }, radius: { 0: 0.95, 1: 0.45, 2: 0.28, 3: 0.2 },
      sections: { 0: 4, 1: 3, 2: 2, 3: 2 }, segments: { 0: 3, 1: 3, 2: 3, 3: 2 },
      start: { 1: 0.16, 2: 0.22, 3: 0.3 }, taper: { 0: 0.85, 1: 0.8, 2: 0.8, 3: 0.8 },
      twist: { 0: 0, 1: 0, 2: 0, 3: 0 }
    },
    leaves: { type: 'pine', map: null, billboard: 'single', angle: 48, count: 5, start: 0.04, size: 4.2, sizeVariance: 0.3, tint: 0xffffff, alphaTest: 0.32, roundedNormals: true },
    trellis: { enabled: false }
  },
  aspenLow: {
    seed: 44, type: 'deciduous',
    bark: { type: 'Bark002', tint: 0xffffff, textured: false, flatShading: false },
    branch: {
      levels: 2, angle: { 1: 42, 2: 38, 3: 40 }, children: { 0: 4, 1: 2, 2: 1 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.01 },
      gnarliness: { 0: 0.05, 1: 0.09, 2: 0.12, 3: 0 },
      length: { 0: 25, 1: 7.5, 2: 4, 3: 1 }, radius: { 0: 0.55, 1: 0.27, 2: 0.16, 3: 0.1 },
      sections: { 0: 4, 1: 3, 2: 2, 3: 2 }, segments: { 0: 4, 1: 3, 2: 2, 3: 2 },
      start: { 1: 0.45, 2: 0.35, 3: 0 }, taper: { 0: 0.85, 1: 0.8, 2: 0.8, 3: 0.8 },
      twist: { 0: 0, 1: 0, 2: 0, 3: 0 }
    },
    leaves: { type: 'aspen', map: null, billboard: 'single', angle: 40, count: 4, start: 0.32, size: 3.4, sizeVariance: 0.5, tint: 0xffffff, alphaTest: 0.36, roundedNormals: true },
    trellis: { enabled: false }
  },
  /* 城市小地图近景：更多的枝条与叶片（≈700–1200 tri/棵） */
  pineCityA: {
    seed: 101, type: 'evergreen',
    bark: { type: 'Bark003', tint: 0xffffff, textured: false, flatShading: false },
    branch: {
      levels: 2, angle: { 1: 82, 2: 40, 3: 50 }, children: { 0: 11, 1: 3, 2: 1 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.01 },
      gnarliness: { 0: 0.03, 1: 0.08, 2: 0.12, 3: 0 },
      length: { 0: 27, 1: 11, 2: 5, 3: 1 }, radius: { 0: 1.0, 1: 0.5, 2: 0.32, 3: 0.2 },
      sections: { 0: 5, 1: 4, 2: 3, 3: 2 }, segments: { 0: 5, 1: 4, 2: 3, 3: 3 },
      start: { 1: 0.16, 2: 0.22, 3: 0.3 }, taper: { 0: 0.85, 1: 0.8, 2: 0.8, 3: 0.8 },
      twist: { 0: 0, 1: 0, 2: 0, 3: 0 }
    },
    leaves: { type: 'pine', map: null, billboard: 'single', angle: 52, count: 6, start: 0.04, size: 4.2, sizeVariance: 0.3, tint: 0xffffff, alphaTest: 0.32, roundedNormals: true },
    trellis: { enabled: false }
  },
  pineCityB: {
    seed: 202, type: 'evergreen',
    bark: { type: 'Bark003', tint: 0xffffff, textured: false, flatShading: false },
    branch: {
      levels: 2, angle: { 1: 86, 2: 42, 3: 50 }, children: { 0: 9, 1: 2, 2: 1 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.01 },
      gnarliness: { 0: 0.04, 1: 0.08, 2: 0.12, 3: 0 },
      length: { 0: 25, 1: 10, 2: 5, 3: 1 }, radius: { 0: 0.95, 1: 0.45, 2: 0.28, 3: 0.2 },
      sections: { 0: 4, 1: 3, 2: 2, 3: 2 }, segments: { 0: 4, 1: 3, 2: 3, 3: 2 },
      start: { 1: 0.16, 2: 0.22, 3: 0.3 }, taper: { 0: 0.85, 1: 0.8, 2: 0.8, 3: 0.8 },
      twist: { 0: 0, 1: 0, 2: 0, 3: 0 }
    },
    leaves: { type: 'pine', map: null, billboard: 'single', angle: 50, count: 5, start: 0.04, size: 4.6, sizeVariance: 0.3, tint: 0xffffff, alphaTest: 0.32, roundedNormals: true },
    trellis: { enabled: false }
  },
  aspenCity: {
    seed: 404, type: 'deciduous',
    bark: { type: 'Bark002', tint: 0xffffff, textured: false, flatShading: false },
    branch: {
      levels: 2, angle: { 1: 42, 2: 38, 3: 40 }, children: { 0: 5, 1: 3, 2: 1 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.01 },
      gnarliness: { 0: 0.05, 1: 0.09, 2: 0.12, 3: 0 },
      length: { 0: 26, 1: 7, 2: 3.5, 3: 1 }, radius: { 0: 0.6, 1: 0.3, 2: 0.18, 3: 0.1 },
      sections: { 0: 5, 1: 4, 2: 3, 3: 2 }, segments: { 0: 5, 1: 4, 2: 3, 3: 3 },
      start: { 1: 0.45, 2: 0.35, 3: 0 }, taper: { 0: 0.85, 1: 0.8, 2: 0.8, 3: 0.8 },
      twist: { 0: 0, 1: 0, 2: 0, 3: 0 }
    },
    leaves: { type: 'aspen', map: null, billboard: 'single', angle: 40, count: 5, start: 0.32, size: 3.2, sizeVariance: 0.5, tint: 0xffffff, alphaTest: 0.36, roundedNormals: true },
    trellis: { enabled: false }
  }
};
function treeHash(n){ const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function treeRand(seed){
  let s = (seed * 2654435761) >>> 0;
  return function(){ s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function drawPineSprig(cv, seed, snowAmount){
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, rnd = treeRand(seed);
  g.clearRect(0, 0, W, H);
  g.lineCap = 'round';
  const green = ['#1b3f37', '#234d42', '#2a5a4b', '#316656'];
  // 主枝
  g.strokeStyle = '#3a2b20'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(W * 0.5, H * 0.98); g.quadraticCurveTo(W * 0.47, H * 0.55, W * 0.5, H * 0.14); g.stroke();
  // 针叶：沿主枝向两侧斜上放射
  function needles(x, y, dir, n, len){
    for (let i = 0; i < n; i++){
      const a = dir + (rnd() - 0.5) * 0.5;
      const L = len * (0.72 + rnd() * 0.45);
      const x2 = x + Math.cos(a) * L, y2 = y - Math.sin(a) * L * 0.95;
      g.strokeStyle = green[Math.floor(rnd() * green.length)];
      g.lineWidth = 1.3 + rnd() * 1.0;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
      if (rnd() < snowAmount * 0.62){
        g.strokeStyle = rnd() < 0.4 ? '#f5fafd' : '#e6f0f8';
        g.lineWidth = 1.4 + rnd() * 1.3;
        g.beginPath(); g.moveTo(x + Math.cos(a) * L * 0.32, y - Math.sin(a) * L * 0.32 - 1.2); g.lineTo(x2, y2 - 1.6); g.stroke();
      }
    }
  }
  for (let k = 0; k < 11; k++){
    const t = k / 10;
    const y = H * (0.92 - t * 0.72);
    const x = W * (0.5 + (rnd() - 0.5) * 0.05);
    const spread = (1 - t) * 0.35 + 0.5;
    needles(x, y, Math.PI * (0.5 - 0.52) + (rnd() - 0.5) * 0.2, 4, W * (0.26 + spread * 0.22));
    needles(x, y, Math.PI * (0.5 + 0.52) + (rnd() - 0.5) * 0.2, 4, W * (0.26 + spread * 0.22));
  }
  // 顶部针叶簇
  for (let i = 0; i < 9; i++) needles(W * 0.5 + (rnd() - 0.5) * 8, H * 0.2, Math.PI / 2 + (rnd() - 0.5) * 1.5, 2, W * 0.2);
  // 积雪团块
  const clumps = Math.round(5 + snowAmount * 7);
  for (let i = 0; i < clumps; i++){
    const cx = W * (0.18 + rnd() * 0.64), cy = H * (0.1 + rnd() * 0.62), rr = 3 + rnd() * 5.5;
    g.fillStyle = rnd() < 0.5 ? 'rgba(247,251,254,.94)' : 'rgba(229,240,249,.92)';
    g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill();
    if (snowAmount > 0.6){ g.beginPath(); g.arc(cx + rr * 0.6, cy + rr * 0.35, rr * 0.55, 0, Math.PI * 2); g.fill(); }
  }
}
function drawAspenSprig(cv, seed, snowAmount){
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, rnd = treeRand(seed);
  g.clearRect(0, 0, W, H);
  g.lineCap = 'round';
  // 细枝
  function twig(x, y, a, len, w, depth){
    const x2 = x + Math.sin(a) * len, y2 = y - Math.cos(a) * len;
    g.strokeStyle = depth ? '#6a5140' : '#4a3729'; g.lineWidth = w;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (depth > 0){
      twig(x2, y2, a - 0.5 - rnd() * 0.3, len * (0.55 + rnd() * 0.2), w * 0.65, depth - 1);
      twig(x2, y2, a + 0.45 + rnd() * 0.3, len * (0.5 + rnd() * 0.2), w * 0.65, depth - 1);
    } else {
      // 金色/米白叶片簇 + 积雪
      const n = 2 + Math.floor(rnd() * 3);
      const leafCols = ['#d8ae66', '#e6c688', '#f0d9ad', '#c99d55'];
      for (let i = 0; i < n; i++){
        const lx = x2 + (rnd() - 0.5) * 12, ly = y2 + (rnd() - 0.5) * 12, rr = 3.2 + rnd() * 2.6;
        g.fillStyle = leafCols[Math.floor(rnd() * leafCols.length)];
        g.beginPath(); g.ellipse(lx, ly, rr * 1.15, rr * 0.8, rnd() * 3, 0, Math.PI * 2); g.fill();
        if (rnd() < snowAmount * 0.55){
          g.fillStyle = 'rgba(244,249,253,.94)';
          g.beginPath(); g.ellipse(lx - 0.8, ly - rr * 0.55, rr * 0.72, rr * 0.42, 0, 0, Math.PI * 2); g.fill();
        }
      }
    }
  }
  twig(W * 0.5, H * 0.98, 0.03, H * 0.3, 4.2, 2);
  twig(W * 0.5, H * 0.72, -0.55, H * 0.26, 3.0, 2);
  twig(W * 0.5, H * 0.74, 0.52, H * 0.27, 3.0, 2);
  twig(W * 0.5, H * 0.52, -0.28, H * 0.2, 2.2, 1);
  twig(W * 0.5, H * 0.54, 0.3, H * 0.2, 2.2, 1);
  if (snowAmount > 0.5){
    for (let i = 0; i < 5; i++){
      g.fillStyle = 'rgba(246,251,254,.9)';
      g.beginPath(); g.arc(W * (0.25 + rnd() * 0.5), H * (0.15 + rnd() * 0.5), 2 + rnd() * 3, 0, Math.PI * 2); g.fill();
    }
  }
}
function makeTreeTextures(){
  function mk(draw, seed, snow){
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    draw(cv, seed, snow);
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }
  return {
    pine: mk(drawPineSprig, 71, 0.62),
    pineSnow: mk(drawPineSprig, 93, 0.95),
    aspen: mk(drawAspenSprig, 57, 0.55)
  };
}
function makeTreeVariant(name, patch, style, detail){
  const src = window.EZTree;
  if (!src || !src.Tree) return null;
  const t = new src.Tree();
  t.options.copy(patch);
  const g = t.createGeometry(detail || { billboard: 'single' });
  const br = g.branches, lf = g.leaves;
  br.computeBoundingBox(); lf.computeBoundingBox();
  const bb = new THREE.Box3().copy(br.boundingBox).union(lf.boundingBox);
  const sz = new THREE.Vector3(); bb.getSize(sz);
  const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, minY = bb.min.y;
  const inv = 1 / Math.max(1e-4, sz.y);
  function norm(geo){
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, (p.getX(i) - cx) * inv, (p.getY(i) - minY) * inv, (p.getZ(i) - cz) * inv);
    p.needsUpdate = true;
    geo.computeBoundingSphere(); geo.computeBoundingBox();
  }
  norm(br); norm(lf);
  // 树皮 + 积雪（按法线朝上与高度）
  const bp = br.attributes.position, bn = br.attributes.normal, bc = new Float32Array(bp.count * 3);
  const base = style.bark, snow = TREE_STYLE.snow;
  for (let i = 0; i < bp.count; i++){
    const y = bp.getY(i), ny = bn ? bn.getY(i) : 0;
    const nse = treeHash(i * 1.37 + 0.11);
    let r = base[0] * (0.76 + 0.3 * y) * (0.92 + nse * 0.16);
    let gg = base[1] * (0.76 + 0.3 * y) * (0.92 + nse * 0.16);
    let b = base[2] * (0.76 + 0.3 * y) * (0.92 + nse * 0.16);
    if (style.birch){
      const band = (Math.sin(y * 96 + Math.cos(y * 31) * 2.2) > 0.74 && y > 0.1 && y < 0.82) ? 0.3 : 1;
      r *= band; gg *= band; b *= band;
    }
    const sf = Math.min(1, Math.max(0, style.snowBranch * Math.pow(Math.max(0, ny), 1.35) * (0.45 + 0.6 * y) + (nse > 0.86 ? 0.18 : 0)));
    r += (snow[0] - r) * sf; gg += (snow[1] - gg) * sf; b += (snow[2] - b) * sf;
    bc[i * 3] = Math.min(1, r); bc[i * 3 + 1] = Math.min(1, gg); bc[i * 3 + 2] = Math.min(1, b);
  }
  br.setAttribute('color', new THREE.BufferAttribute(bc, 3));
  // 叶片：按高度/法线提亮 + 顶部积雪感
  const lp = lf.attributes.position, ln = lf.attributes.normal, lc = new Float32Array(lp.count * 3);
  for (let i = 0; i < lp.count; i++){
    const y = lp.getY(i), ny = ln ? ln.getY(i) : 0;
    const nse = treeHash(i * 0.73 + 3.3);
    let shade = 0.74 + 0.3 * Math.min(1, Math.max(0, y * 0.95 + ny * 0.28)) + (nse - 0.5) * 0.12;
    shade = Math.max(0.55, Math.min(1.02, shade));
    let r = shade * style.leafTint[0], gg = shade * style.leafTint[1], b = shade * style.leafTint[2];
    const sf = Math.min(0.45, style.snowLeaf * Math.max(0, y - 0.32) * 1.1 * (0.5 + ny * 0.5));
    r += (1 - r) * sf; gg += (1 - gg) * sf; b += (1 - b) * sf;
    lc[i * 3] = Math.min(1, r); lc[i * 3 + 1] = Math.min(1, gg); lc[i * 3 + 2] = Math.min(1, b);
  }
  lf.setAttribute('color', new THREE.BufferAttribute(lc, 3));
  return { name: name, branchGeo: br, leafGeo: lf, width: sz.x * inv, depth: sz.z * inv };
}
function buildTreeSet(){
  const tex = makeTreeTextures();
  const branchMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const leafMatPine = new THREE.MeshLambertMaterial({ map: tex.pine, alphaTest: 0.34, side: THREE.DoubleSide, vertexColors: true });
  const leafMatSnow = new THREE.MeshLambertMaterial({ map: tex.pineSnow, alphaTest: 0.34, side: THREE.DoubleSide, vertexColors: true });
  const leafMatAspen = new THREE.MeshLambertMaterial({ map: tex.aspen, alphaTest: 0.36, side: THREE.DoubleSide, vertexColors: true });
  const leafMatPineCity = new THREE.MeshLambertMaterial({ map: tex.pine, alphaTest: 0.34, side: THREE.DoubleSide, vertexColors: true });
  const defs = {
    mainPine: [
      ['pineLowA', TREE_PATCHES.pineLowA, { bark: TREE_STYLE.barkPine, birch: false, snowBranch: 0.88, snowLeaf: 0.55, leafTint: [1, 1, 1], mat: leafMatPine, leafTex: 'pine' }],
      ['pineLowB', TREE_PATCHES.pineLowB, { bark: TREE_STYLE.barkPine, birch: false, snowBranch: 0.8, snowLeaf: 0.62, leafTint: [1, 1, 1], mat: leafMatSnow, leafTex: 'pineSnow' }],
      ['pineLowC', TREE_PATCHES.pineLowC, { bark: TREE_STYLE.barkPine, birch: false, snowBranch: 0.92, snowLeaf: 0.5, leafTint: [1, 1, 1], mat: leafMatPine, leafTex: 'pine' }]
    ],
    mainAspen: [
      ['aspenLow', TREE_PATCHES.aspenLow, { bark: TREE_STYLE.barkAspen, birch: true, snowBranch: 0.42, snowLeaf: 0.38, leafTint: [1, 0.97, 0.9], mat: leafMatAspen, leafTex: 'aspen' }]
    ],
    cityPine: [
      ['pineCityA', TREE_PATCHES.pineCityA, { bark: TREE_STYLE.barkPine, birch: false, snowBranch: 0.86, snowLeaf: 0.56, leafTint: [1, 1, 1], mat: leafMatPineCity, leafTex: 'pine' }],
      ['pineCityB', TREE_PATCHES.pineCityB, { bark: TREE_STYLE.barkPine, birch: false, snowBranch: 0.9, snowLeaf: 0.52, leafTint: [1, 1, 1], mat: leafMatSnow, leafTex: 'pineSnow' }]
    ],
    cityAspen: [
      ['aspenCity', TREE_PATCHES.aspenCity, { bark: TREE_STYLE.barkAspen, birch: true, snowBranch: 0.42, snowLeaf: 0.4, leafTint: [1, 0.97, 0.9], mat: leafMatAspen, leafTex: 'aspen' }]
    ]
  };
  const set = { branchMat: branchMat, textures: tex, variants: {}, mainPine: [], mainAspen: [], cityPine: [], cityAspen: [] };
  Object.keys(defs).forEach(function(group){
    defs[group].forEach(function(d){
      const v = makeTreeVariant(d[0], d[1], d[2]);
      if (!v) return;
      v.leafMat = d[2].mat;
      set.variants[d[0]] = v;
      set[group].push(v);
    });
  });
  return set.variants && Object.keys(set.variants).length ? set : null;
}
