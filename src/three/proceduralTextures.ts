import * as THREE from 'three';

function hash2d(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Generates high-resolution (512×512) crinkled gold/Kapton MLI (Multi-Layer Insulation)
 * foil textures for realistic specular spacecraft bus reflections.
 */
export function createGoldMliTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base warm amber-gold Kapton foil
  cCtx.fillStyle = '#cf9428';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#424242';
  rCtx.fillRect(0, 0, size, size);

  // Layer 1: broad crinkled thermal blanket facets
  const cell = 32;
  for (let y = 0; y < size + cell; y += cell) {
    for (let x = 0; x < size + cell; x += cell) {
      const n1 = hash2d(x, y);
      const n2 = hash2d(x + 7, y + 13);
      const n3 = hash2d(x + 23, y + 5);
      const red = Math.floor(182 + n1 * 72);
      const green = Math.floor(126 + n1 * 62);
      const blue = Math.floor(18 + n2 * 34);

      const x0 = x + (n1 - 0.5) * 10;
      const y0 = y + (n2 - 0.5) * 10;
      const x1 = x + cell * 0.52 + (n3 - 0.5) * 12;
      const y1 = y - cell * 0.48 + (n1 - 0.5) * 6;
      const x2 = x + cell + (n2 - 0.5) * 9;
      const y2 = y + (n3 - 0.5) * 10;
      const x3 = x + cell * 0.48 + (n1 - 0.5) * 10;
      const y3 = y + cell * 0.52 + (n2 - 0.5) * 11;

      cCtx.fillStyle = `rgb(${red},${green},${blue})`;
      cCtx.beginPath();
      cCtx.moveTo(x0, y0);
      cCtx.lineTo(x1, y1);
      cCtx.lineTo(x2, y2);
      cCtx.lineTo(x3, y3);
      cCtx.closePath();
      cCtx.fill();

      // Subtle crisp metallic crease highlight along one edge
      cCtx.strokeStyle = n3 > 0.5 ? 'rgba(255, 224, 130, 0.36)' : 'rgba(118, 70, 10, 0.34)';
      cCtx.lineWidth = 1.25;
      cCtx.beginPath();
      cCtx.moveTo(x0, y0);
      cCtx.lineTo(x1, y1);
      cCtx.lineTo(x2, y2);
      cCtx.stroke();

      const bVal = Math.floor(42 + n1 * 195);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.beginPath();
      bCtx.moveTo(x0, y0);
      bCtx.lineTo(x1, y1);
      bCtx.lineTo(x2, y2);
      bCtx.lineTo(x3, y3);
      bCtx.closePath();
      bCtx.fill();

      // Low-to-mid roughness so foil catches sharp orbital sunlight glints
      const rVal = Math.floor(38 + n2 * 64);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.beginPath();
      rCtx.moveTo(x0, y0);
      rCtx.lineTo(x1, y1);
      rCtx.lineTo(x2, y2);
      rCtx.lineTo(x3, y3);
      rCtx.closePath();
      rCtx.fill();
    }
  }

  // Layer 2: fine micro-crinkle ridges for close-up inspection
  for (let i = 0; i < 420; i++) {
    const px = hash2d(i, 91) * size;
    const py = hash2d(i, 47) * size;
    const ang = hash2d(i, 19) * Math.PI * 2;
    const len = 8 + hash2d(i, 33) * 26;
    const bright = hash2d(i, 71) > 0.5;
    bCtx.strokeStyle = bright ? 'rgba(245,245,245,0.45)' : 'rgba(28,28,28,0.45)';
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(px, py);
    bCtx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len);
    bCtx.stroke();

    cCtx.strokeStyle = bright ? 'rgba(255,232,148,0.22)' : 'rgba(110,64,8,0.2)';
    cCtx.lineWidth = 1;
    cCtx.beginPath();
    cCtx.moveTo(px, py);
    cCtx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len);
    cCtx.stroke();
  }

  // Kapton stitched seam tape grid
  cCtx.strokeStyle = 'rgba(112, 68, 16, 0.62)';
  cCtx.lineWidth = 3;
  bCtx.strokeStyle = 'rgb(28,28,28)';
  bCtx.lineWidth = 3;
  rCtx.strokeStyle = 'rgb(115,115,115)';
  rCtx.lineWidth = 3;
  for (let i = 0; i < size; i += 128) {
    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i, size);
    cCtx.moveTo(0, i);
    cCtx.lineTo(size, i);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i, size);
    bCtx.moveTo(0, i);
    bCtx.lineTo(size, i);
    bCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(i, 0);
    rCtx.lineTo(i, size);
    rCtx.moveTo(0, i);
    rCtx.lineTo(size, i);
    rCtx.stroke();
  }

  const setup = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = maxAnisotropy;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    map: setup(colorCanvas, true),
    bumpMap: setup(bumpCanvas, false),
    roughnessMap: setup(roughCanvas, false),
  };
}

/**
 * Generates directional brushed titanium/aluminum alloy PBR textures
 * for structural spacecraft rings, struts, dish mast, and yokes.
 */
export function createBrushedMetalTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  cCtx.fillStyle = '#c2ccd6';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#585858';
  rCtx.fillRect(0, 0, size, size);

  // Horizontal directional brushed alloy streaks
  for (let y = 0; y < size; y++) {
    const n = hash2d(y, 17);
    const tone = Math.floor(178 + n * 48);
    cCtx.fillStyle = `rgba(${tone},${tone + 4},${Math.min(255, tone + 10)},0.48)`;
    cCtx.fillRect(0, y, size, 1);

    const bTone = Math.floor(96 + n * 64);
    bCtx.fillStyle = `rgba(${bTone},${bTone},${bTone},0.62)`;
    bCtx.fillRect(0, y, size, 1);

    const rTone = Math.floor(48 + (1 - n) * 58);
    rCtx.fillStyle = `rgba(${rTone},${rTone},${rTone},0.65)`;
    rCtx.fillRect(0, y, size, 1);
  }

  // Fine machined panel seam lines
  cCtx.strokeStyle = 'rgba(72, 82, 94, 0.35)';
  cCtx.lineWidth = 1.5;
  bCtx.strokeStyle = 'rgb(42,42,42)';
  bCtx.lineWidth = 2;
  for (let x = 64; x < size; x += 64) {
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, size);
    cCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, size);
    bCtx.stroke();
  }

  const setup = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = maxAnisotropy;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    map: setup(colorCanvas, true),
    bumpMap: setup(bumpCanvas, false),
    roughnessMap: setup(roughCanvas, false),
  };
}

/**
 * Generates high-detail (1024×512) monocrystalline dark silicon solar cell array textures
 * with silver busbars, micro-fingers, chamfered wafer corners, and aluminum edge rails.
 */
export function createSolarPanelTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;
  const colorCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = roughCanvas.width = w;
  colorCanvas.height = roughCanvas.height = h;

  const cCtx = colorCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  // Matte dark composite substrate between cells
  cCtx.fillStyle = '#070f1d';
  cCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#b5b5b5';
  rCtx.fillRect(0, 0, w, h);

  const cols = 12;
  const rows = 4;
  const cw = w / cols;
  const ch = h / rows;
  const pad = 4;
  const chamfer = 8;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tint = hash2d(c, r);
      const x = c * cw + pad;
      const y = r * ch + pad;
      const cellW = cw - pad * 2;
      const cellH = ch - pad * 2;

      const grad = cCtx.createLinearGradient(x, y, x + cellW, y + cellH);
      const r0 = Math.floor(8 + tint * 8);
      const g0 = Math.floor(22 + tint * 14);
      const b0 = Math.floor(54 + tint * 24);
      grad.addColorStop(0, `rgb(${r0},${g0},${b0})`);
      grad.addColorStop(0.55, `rgb(${r0 + 6},${g0 + 14},${b0 + 30})`);
      grad.addColorStop(1, `rgb(${r0 + 2},${g0 + 6},${b0 + 16})`);

      const drawChamfered = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        ctx.moveTo(x + chamfer, y);
        ctx.lineTo(x + cellW - chamfer, y);
        ctx.lineTo(x + cellW, y + chamfer);
        ctx.lineTo(x + cellW, y + cellH - chamfer);
        ctx.lineTo(x + cellW - chamfer, y + cellH);
        ctx.lineTo(x + chamfer, y + cellH);
        ctx.lineTo(x, y + cellH - chamfer);
        ctx.lineTo(x, y + chamfer);
        ctx.closePath();
      };

      cCtx.fillStyle = grad;
      drawChamfered(cCtx);
      cCtx.fill();

      // Low-roughness anti-reflective silicon cover glass
      const rVal = Math.floor(26 + tint * 16);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      drawChamfered(rCtx);
      rCtx.fill();

      // Fine horizontal silver collector micro-fingers
      cCtx.strokeStyle = 'rgba(202, 224, 248, 0.28)';
      cCtx.lineWidth = 1;
      for (let fy = y + 8; fy < y + cellH - 4; fy += 8) {
        cCtx.beginPath();
        cCtx.moveTo(x + 3, fy);
        cCtx.lineTo(x + cellW - 3, fy);
        cCtx.stroke();
      }

      // Twin crisp vertical silver busbars per wafer
      cCtx.strokeStyle = 'rgba(230, 240, 250, 0.78)';
      cCtx.lineWidth = 2.2;
      cCtx.beginPath();
      cCtx.moveTo(x + cellW * 0.29, y);
      cCtx.lineTo(x + cellW * 0.29, y + cellH);
      cCtx.moveTo(x + cellW * 0.71, y);
      cCtx.lineTo(x + cellW * 0.71, y + cellH);
      cCtx.stroke();

      // Subtle glossy metallic busbar roughness strip
      rCtx.strokeStyle = 'rgb(20,20,20)';
      rCtx.lineWidth = 2.4;
      rCtx.beginPath();
      rCtx.moveTo(x + cellW * 0.29, y);
      rCtx.lineTo(x + cellW * 0.29, y + cellH);
      rCtx.moveTo(x + cellW * 0.71, y);
      rCtx.lineTo(x + cellW * 0.71, y + cellH);
      rCtx.stroke();

      // Corner silver interconnect tab dots
      cCtx.fillStyle = 'rgba(220, 232, 245, 0.7)';
      cCtx.fillRect(x + cellW * 0.29 - 3, y - 3, 6, 4);
      cCtx.fillRect(x + cellW * 0.71 - 3, y - 3, 6, 4);
    }
  }

  // Brushed outer aluminum rail frame
  cCtx.strokeStyle = '#aebbc9';
  cCtx.lineWidth = 10;
  cCtx.strokeRect(5, 5, w - 10, h - 10);
  cCtx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  cCtx.lineWidth = 2;
  cCtx.strokeRect(10, 10, w - 20, h - 20);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

/**
 * Generates weathered scorched rocket-stage metal texture for orbital debris.
 */
export function createDebrisMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6f5f57';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = hash2d(i, 1) * size;
    const y = hash2d(i, 2) * size;
    const r = 4 + hash2d(i, 3) * 20;
    const dark = hash2d(i, 4) > 0.4;
    ctx.fillStyle = dark ? 'rgba(34, 24, 20, 0.28)' : 'rgba(180, 152, 134, 0.16)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rivet band
  ctx.strokeStyle = 'rgba(25, 16, 12, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.45);
  ctx.lineTo(size, size * 0.45);
  ctx.stroke();

  // Orange thermal stripe remnant
  ctx.fillStyle = 'rgba(242, 128, 92, 0.72)';
  ctx.fillRect(0, size * 0.56, size, 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Computes a pixel-aligned ocean specular mask (0 = matte land, 1 = glossy ocean)
 * directly from the loaded equirectangular Earth day image.
 */
export function createOceanMaskTexture(dayImage: HTMLImageElement): THREE.CanvasTexture {
  const w = Math.min(1024, Math.max(512, dayImage.naturalWidth || 1024));
  const h = Math.min(512, Math.max(256, dayImage.naturalHeight || 512));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(dayImage, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Oceans are strongly blue-dominant and relatively darker than polar ice
    const blueExcess = b - Math.max(r, g * 0.92);
    const brightness = (r + g + b) / 3;
    const isOcean = blueExcess > 10 && brightness < 165 ? 1 : 0;
    const val = isOcean ? Math.min(255, Math.max(140, Math.round(blueExcess * 5.2))) : 0;
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
    data[i + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Softens the static Greenland landmass highlight and strips faint hazy fog
 * from the cloud texture so continents underneath remain sharp.
 */
export function createCleanedCloudTexture(cloudImage: HTMLImageElement): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(cloudImage, 0, 0, w, h);

  // Strip low-level haze so land coastlines stay crisp between real cloud bands
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const lum = data[i];
    const boosted = lum < 75 ? 0 : Math.min(255, Math.round(((lum - 75) / 180) * 255));
    data[i] = boosted;
    data[i + 1] = boosted;
    data[i + 2] = boosted;
  }
  ctx.putImageData(imgData, 0, 0);

  // Soft radial fade across Greenland polar latitude region (top-center-left)
  const grad = ctx.createRadialGradient(w * 0.36, h * 0.12, 10, w * 0.36, h * 0.12, w * 0.11);
  grad.addColorStop(0, 'rgba(0,0,0,0.94)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.72)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(w * 0.18, 0, w * 0.36, h * 0.28);

  // Fade the extreme top polar cap edge slightly for clean sphere poles
  const poleTop = ctx.createLinearGradient(0, 0, 0, h * 0.08);
  poleTop.addColorStop(0, 'rgba(0,0,0,0.85)');
  poleTop.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = poleTop;
  ctx.fillRect(0, 0, w, h * 0.08);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Soft radial glow sprite used for stars, engine plumes, and beacons.
 */
export function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.65)');
  grad.addColorStop(0.65, 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Creates a small solid procedural fallback Earth canvas texture shown immediately
 * while the high-resolution generated Earth maps finish decoding.
 */
export function createFallbackEarthTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#a8c2d8');
  grad.addColorStop(0.14, '#1b4a78');
  grad.addColorStop(0.5, '#0e3c68');
  grad.addColorStop(0.86, '#1b4a78');
  grad.addColorStop(1, '#dce8f2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
