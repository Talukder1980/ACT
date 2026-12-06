export const OFFICIAL_SEAL_PATH = '/assets/aistudio/Trust_Seal_939c9354.jpeg';
export const PRESIDENT_SIGN_PATH = '/assets/aistudio/Trust_Sign_68ff4160.jpeg';

export type StampKind = 'seal' | 'signature';

const stampCache = new Map<string, Promise<string>>();

function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

async function processStampToTransparentPng(src: string, kind: StampKind): Promise<string> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return src;
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = src;

  await new Promise<void>((resolve, reject) => {
    if (img.complete && img.naturalWidth > 0) {
      resolve();
      return;
    }
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
  });

  const maxDim = 920;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return src;

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Build 8x8 tile local paper background map (88th percentile pixel per tile)
  const gridN = 8;
  const tileW = w / gridN;
  const tileH = h / gridN;
  const bgGridR = new Float32Array(gridN * gridN);
  const bgGridG = new Float32Array(gridN * gridN);
  const bgGridB = new Float32Array(gridN * gridN);

  for (let gy = 0; gy < gridN; gy++) {
    const y0 = Math.floor(gy * tileH);
    const y1 = Math.min(h, Math.ceil((gy + 1) * tileH));
    for (let gx = 0; gx < gridN; gx++) {
      const x0 = Math.floor(gx * tileW);
      const x1 = Math.min(w, Math.ceil((gx + 1) * tileW));

      const samples: { lum: number; r: number; g: number; b: number }[] = [];
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const i = (y * w + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          samples.push({
            lum: 0.299 * r + 0.587 * g + 0.114 * b,
            r,
            g,
            b,
          });
        }
      }

      samples.sort((a, b) => a.lum - b.lum);
      const idx = Math.min(samples.length - 1, Math.floor(samples.length * 0.88));
      const start = Math.max(0, idx - 4);
      const end = Math.min(samples.length, idx + 5);
      let sr = 0;
      let sg = 0;
      let sb = 0;
      const cnt = Math.max(1, end - start);
      for (let k = start; k < end; k++) {
        sr += samples[k].r;
        sg += samples[k].g;
        sb += samples[k].b;
      }

      const gi = gy * gridN + gx;
      bgGridR[gi] = sr / cnt;
      bgGridG[gi] = sg / cnt;
      bgGridB[gi] = sb / cnt;
    }
  }

  const t0 = kind === 'seal' ? 20 : 24;
  const t1 = kind === 'seal' ? 62 : 70;
  const gamma = kind === 'seal' ? 0.85 : 0.72;

  const blockSize = 24;
  const bCols = Math.ceil(w / blockSize);
  const bRows = Math.ceil(h / blockSize);
  const blockCounts = new Uint32Array(bCols * bRows);

  for (let y = 0; y < h; y++) {
    const ty = clamp((y + 0.5) / tileH - 0.5, 0, gridN - 1);
    const gy0 = Math.floor(ty);
    const gy1 = Math.min(gridN - 1, gy0 + 1);
    const fy = ty - gy0;

    for (let x = 0; x < w; x++) {
      const tx = clamp((x + 0.5) / tileW - 0.5, 0, gridN - 1);
      const gx0 = Math.floor(tx);
      const gx1 = Math.min(gridN - 1, gx0 + 1);
      const fx = tx - gx0;

      const i00 = gy0 * gridN + gx0;
      const i10 = gy0 * gridN + gx1;
      const i01 = gy1 * gridN + gx0;
      const i11 = gy1 * gridN + gx1;

      const bgR =
        (bgGridR[i00] * (1 - fx) + bgGridR[i10] * fx) * (1 - fy) +
        (bgGridR[i01] * (1 - fx) + bgGridR[i11] * fx) * fy;
      const bgG =
        (bgGridG[i00] * (1 - fx) + bgGridG[i10] * fx) * (1 - fy) +
        (bgGridG[i01] * (1 - fx) + bgGridG[i11] * fx) * fy;
      const bgB =
        (bgGridB[i00] * (1 - fx) + bgGridB[i10] * fx) * (1 - fy) +
        (bgGridB[i01] * (1 - fx) + bgGridB[i11] * fx) * fy;

      const p = (y * w + x) * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];

      const bgLum = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;
      const pxLum = 0.299 * r + 0.587 * g + 0.114 * b;
      const darkness = bgLum - pxLum;
      const colorDiff = Math.hypot(bgR - r, bgG - g, bgB - b);
      const signal = Math.max(darkness, colorDiff * 0.62);

      const norm = clamp((signal - t0) / (t1 - t0), 0, 1);
      const alphaFloat = Math.pow(norm, gamma);
      const alpha = Math.round(alphaFloat * 255);

      if (alpha === 0) {
        data[p + 3] = 0;
        continue;
      }

      if (alpha > 45) {
        const bx = Math.floor(x / blockSize);
        const by = Math.floor(y / blockSize);
        blockCounts[by * bCols + bx]++;
      }

      if (kind === 'seal') {
        // Unmix background gray & deepen royal indigo/violet ink for crisp seal clarity
        const denom = Math.max(0.32, alphaFloat);
        const rawR = clamp((r - (1 - denom) * bgR) / denom, 0, 255);
        const rawG = clamp((g - (1 - denom) * bgG) / denom, 0, 255);
        const rawB = clamp((b - (1 - denom) * bgB) / denom, 0, 255);

        data[p] = Math.round(rawR * 0.62 + 38 * 0.38);
        data[p + 1] = Math.round(rawG * 0.56 + 24 * 0.44);
        data[p + 2] = Math.round(Math.max(rawB * 0.85, 95) * 0.65 + 128 * 0.35);
      } else {
        // Crisp dark ink for signature strokes
        data[p] = 15;
        data[p + 1] = 23;
        data[p + 2] = 42;
      }
      data[p + 3] = alpha;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Tight bounding box ignoring isolated background specks
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let foundInk = false;

  for (let y = 0; y < h; y++) {
    const by = Math.floor(y / blockSize);
    for (let x = 0; x < w; x++) {
      const bx = Math.floor(x / blockSize);
      if (blockCounts[by * bCols + bx] < 6) continue;
      const a = data[(y * w + x) * 4 + 3];
      if (a > 32) {
        foundInk = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!foundInk || maxX <= minX || maxY <= minY) {
    return src;
  }

  const pad = 10;
  const cx0 = Math.max(0, minX - pad);
  const cy0 = Math.max(0, minY - pad);
  const cx1 = Math.min(w, maxX + pad + 1);
  const cy1 = Math.min(h, maxY + pad + 1);
  const cw = cx1 - cx0;
  const ch = cy1 - cy0;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = cw;
  outCanvas.height = ch;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return src;

  outCtx.drawImage(workCanvas, cx0, cy0, cw, ch, 0, 0, cw, ch);
  return outCanvas.toDataURL('image/png');
}

export function getClearStampDataUrl(kind: StampKind): Promise<string> {
  const src = kind === 'seal' ? OFFICIAL_SEAL_PATH : PRESIDENT_SIGN_PATH;
  const key = `${kind}:${src}`;
  const cached = stampCache.get(key);
  if (cached) return cached;

  const promise = processStampToTransparentPng(src, kind).catch(() => src);
  stampCache.set(key, promise);
  return promise;
}
