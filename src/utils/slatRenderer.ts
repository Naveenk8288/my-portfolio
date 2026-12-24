/**
 * Savarra WebGL Vertical-Slat Renderer
 * ----------------------------------------------------------------------------
 * Redraws photos, looping videos, and offscreen canvases as rows of vertical
 * bars whose width follows averaged cell brightness, with 8-neighbor edge
 * erosion, configurable black/white levels, gamma, and bottom fades.
 */

export interface SlatLayerConfig {
  gamma?: number;
  blackPoint?: number;
  whitePoint?: number;
  threshold?: number;
  xSquares?: number;
  ySquares?: number;
  /** Bar width range in % of one cell (e.g. -2 to 102) */
  minSquareWidth?: number;
  maxSquareWidth?: number;
  /** Rect in CSS % of canvas (or vw string like '33.33vw') */
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
  bgOpacity?: number;
  fillOpacity?: number;
}

export interface SlatLayerSpec {
  id: string;
  type: 'image' | 'video' | 'canvas';
  src?: string;
  canvas?: HTMLCanvasElement;
  flipX?: boolean;
  flipY?: boolean;
  loop?: boolean;
  cut?: number;
  fade?: number;
  config: SlatLayerConfig;
}

export interface SlatCanvasOptions {
  bg: string;
  fill: string;
  reducedMotion?: boolean;
}

export interface SlatController {
  layers: SlatLayerSpec[];
  setColors: (bg: string, fill: string) => void;
  setReducedMotion: (reduced: boolean) => void;
  destroy: () => void;
}

/* ============================================================================
   Shared Reference-Counted Video Pool (prevents Chrome 6-connection stall)
   ============================================================================ */
interface SharedVideoEntry {
  el: HTMLVideoElement;
  refs: number;
  activePlayRefs: number;
  loop: boolean;
}

const videoPool = new Map<string, SharedVideoEntry>();

function acquireSharedVideo(src: string, loop: boolean): SharedVideoEntry {
  const existing = videoPool.get(src);
  if (existing) {
    existing.refs += 1;
    return existing;
  }

  const el = document.createElement('video');
  el.src = src;
  el.muted = true;
  el.playsInline = true;
  el.loop = loop;
  el.crossOrigin = 'anonymous';
  el.preload = 'auto';
  el.setAttribute('playsinline', '');
  el.setAttribute('muted', '');

  const entry: SharedVideoEntry = {
    el,
    refs: 1,
    activePlayRefs: 0,
    loop,
  };
  videoPool.set(src, entry);
  return entry;
}

function setSharedVideoPlaying(entry: SharedVideoEntry, delta: 1 | -1) {
  entry.activePlayRefs = Math.max(0, entry.activePlayRefs + delta);
  if (entry.activePlayRefs > 0) {
    // If play-once clip already finished, hold its last frame
    if (!entry.loop && entry.el.ended) return;
    entry.el.play().catch(() => {});
  } else {
    entry.el.pause();
  }
}

function releaseSharedVideo(src: string) {
  const entry = videoPool.get(src);
  if (!entry) return;
  entry.refs -= 1;
  if (entry.refs <= 0) {
    entry.el.pause();
    entry.el.removeAttribute('src');
    entry.el.load();
    videoPool.delete(src);
  }
}

/* ============================================================================
   Helpers: Hex Color, Unit Parsing, Repeated-Halving Grid Averaging
   ============================================================================ */
function parseHexRGB(hex: string): [number, number, number] {
  const h = hex.replace('#', '').trim();
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function resolveDim(
  val: number | string | undefined,
  axisPx: number,
  cssWidthPx: number,
): number {
  if (val === undefined) return 0;
  if (typeof val === 'number') return (val / 100) * axisPx;
  const s = val.trim();
  if (s.endsWith('vw')) {
    return (parseFloat(s) / 100) * cssWidthPx;
  }
  if (s.endsWith('%')) {
    return (parseFloat(s) / 100) * axisPx;
  }
  if (s.endsWith('px')) {
    return parseFloat(s);
  }
  return (parseFloat(s) / 100) * axisPx;
}

/**
 * Downsamples source via repeated halving with imageSmoothingQuality="high"
 * into target (xSquares*3 x ySquares*3) on a pure black background so every
 * slat cell reads one smooth averaged tone.
 */
function drawGridAveraged(
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  outCanvas: HTMLCanvasElement,
  scratchA: HTMLCanvasElement,
  scratchB: HTMLCanvasElement,
) {
  const tw = outCanvas.width;
  const th = outCanvas.height;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx || srcW <= 0 || srcH <= 0 || tw <= 0 || th <= 0) return;

  outCtx.fillStyle = '#000';
  outCtx.fillRect(0, 0, tw, th);

  let curSource: CanvasImageSource = source;
  let cw = srcW;
  let ch = srcH;
  let useA = true;

  // Repeated halving while > 2x target size
  while (cw > tw * 2 && ch > th * 2) {
    const nw = Math.max(tw, Math.floor(cw * 0.5));
    const nh = Math.max(th, Math.floor(ch * 0.5));
    const target = useA ? scratchA : scratchB;
    if (target.width !== nw || target.height !== nh) {
      target.width = nw;
      target.height = nh;
    }
    const ctx = target.getContext('2d');
    if (!ctx) break;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, nw, nh);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(curSource, 0, 0, cw, ch, 0, 0, nw, nh);
    curSource = target;
    cw = nw;
    ch = nh;
    useA = !useA;
  }

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(curSource, 0, 0, cw, ch, 0, 0, tw, th);
}

/* ============================================================================
   GLSL Shaders (exact Savarra vertical-slat brightness renderer)
   ============================================================================ */
const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;

uniform sampler2D uTex;
uniform vec2 uCanvasSize;
uniform vec4 uRect;        // (x, by, w, h) in GL pixels
uniform vec2 uGrid;        // (xSquares, ySquares)
uniform vec2 uTexStep;     // 1.0 / texSize
uniform vec2 uFlip;        // (flipX, flipY)
uniform vec4 uLevels;      // (gamma, blackPoint, whitePoint, threshold)
uniform vec2 uBarRange;    // (minW_cells, maxW_cells)
uniform vec3 uBgColor;
uniform vec3 uFillColor;
uniform vec2 uOpacity;     // (bgOpacity, fillOpacity)
uniform vec2 uCutFade;     // (cut, fade)

bool isCut(vec2 uv) {
  vec4 s = texture2D(uTex, clamp(uv, vec2(0.0), vec2(1.0)));
  if (s.a < 0.01) return true;
  float cut = uCutFade.x;
  return (s.r < cut && s.g < cut && s.b < cut);
}

void main() {
  vec2 p = gl_FragCoord.xy;
  if (p.x < uRect.x || p.x > uRect.x + uRect.z || p.y < uRect.y || p.y > uRect.y + uRect.w) {
    discard;
  }

  vec2 lc = (p - uRect.xy) / uRect.zw; // (0..1, 0=bottom..1=top)
  vec2 ci = floor(lc * uGrid);
  vec2 cellLocal = fract(lc * uGrid);
  vec2 cc0 = (ci + 0.5) / uGrid;

  // Texture space: GL y=0 is bottom, image y=0 is top
  vec2 sampleUv = vec2(
    uFlip.x > 0.5 ? (1.0 - cc0.x) : cc0.x,
    uFlip.y > 0.5 ? cc0.y : (1.0 - cc0.y)
  );

  vec4 c = texture2D(uTex, sampleUv);
  float cut = uCutFade.x;
  if (c.a < 0.01 || (c.r < cut && c.g < cut && c.b < cut)) {
    discard;
  }

  // 8-neighbour erosion (1-texel radius) to clean ragged edges
  if (cut > 0.0005) {
    vec2 stepUv = uTexStep;
    if (
      isCut(sampleUv + vec2(-stepUv.x, -stepUv.y)) ||
      isCut(sampleUv + vec2(0.0, -stepUv.y)) ||
      isCut(sampleUv + vec2(stepUv.x, -stepUv.y)) ||
      isCut(sampleUv + vec2(-stepUv.x, 0.0)) ||
      isCut(sampleUv + vec2(stepUv.x, 0.0)) ||
      isCut(sampleUv + vec2(-stepUv.x, stepUv.y)) ||
      isCut(sampleUv + vec2(0.0, stepUv.y)) ||
      isCut(sampleUv + vec2(stepUv.x, stepUv.y))
    ) {
      discard;
    }
  }

  vec3 rgb = c.rgb;
  float gamma = uLevels.x;
  if (abs(gamma - 1.0) > 0.001) {
    rgb = pow(max(rgb, vec3(0.0)), vec3(gamma));
  }

  float bp = uLevels.y;
  float wp = uLevels.z;
  float denom = wp - bp;
  if (abs(denom) < 0.001) denom = denom >= 0.0 ? 0.001 : -0.001;
  rgb = clamp((rgb * 255.0 - bp) / denom, 0.0, 1.0);

  float br = ((rgb.r + rgb.g + rgb.b) / 3.0) * c.a;

  // Optional bottom fade (lc.y = 0 at bottom)
  float fade = uCutFade.y;
  if (fade > 0.001) {
    br = mix(br, 1.0, 1.0 - smoothstep(0.0, fade, lc.y));
  }

  if (br > uLevels.w / 255.0) {
    if (uOpacity.x <= 0.001) discard;
    gl_FragColor = vec4(uBgColor, uOpacity.x);
    return;
  }

  float lw = (1.0 - br) * (uBarRange.y - uBarRange.x) + uBarRange.x;
  if (abs(cellLocal.x - 0.5) < lw * 0.5) {
    gl_FragColor = vec4(uFillColor, uOpacity.y);
  } else {
    if (uOpacity.x <= 0.001) discard;
    gl_FragColor = vec4(uBgColor, uOpacity.x);
  }
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

/* ============================================================================
   Main Slat Canvas Controller
   ============================================================================ */
interface InternalLayer {
  spec: SlatLayerSpec;
  tex: WebGLTexture | null;
  avgCanvas: HTMLCanvasElement;
  scratchA: HTMLCanvasElement;
  scratchB: HTMLCanvasElement;
  ready: boolean;
  lastVideoTime: number;
  videoEntry?: SharedVideoEntry;
  img?: HTMLImageElement;
}

export function createSlatCanvas(
  canvas: HTMLCanvasElement,
  layerSpecs: SlatLayerSpec[],
  options: SlatCanvasOptions,
): SlatController {
  let bgRgb = parseHexRGB(options.bg);
  let fillRgb = parseHexRGB(options.fill);
  let reducedMotion = Boolean(options.reducedMotion);
  let destroyed = false;
  let visible = false;
  let rafId = 0;

  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
  });

  if (!gl) {
    return {
      layers: layerSpecs,
      setColors: () => {},
      setReducedMotion: () => {},
      destroy: () => {},
    };
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  const program = gl.createProgram();
  if (!vs || !fs || !program) {
    return {
      layers: layerSpecs,
      setColors: () => {},
      setReducedMotion: () => {},
      destroy: () => {},
    };
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    return {
      layers: layerSpecs,
      setColors: () => {},
      setReducedMotion: () => {},
      destroy: () => {},
    };
  }
  gl.useProgram(program);

  // Fullscreen quad
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const loc = {
    uTex: gl.getUniformLocation(program, 'uTex'),
    uCanvasSize: gl.getUniformLocation(program, 'uCanvasSize'),
    uRect: gl.getUniformLocation(program, 'uRect'),
    uGrid: gl.getUniformLocation(program, 'uGrid'),
    uTexStep: gl.getUniformLocation(program, 'uTexStep'),
    uFlip: gl.getUniformLocation(program, 'uFlip'),
    uLevels: gl.getUniformLocation(program, 'uLevels'),
    uBarRange: gl.getUniformLocation(program, 'uBarRange'),
    uBgColor: gl.getUniformLocation(program, 'uBgColor'),
    uFillColor: gl.getUniformLocation(program, 'uFillColor'),
    uOpacity: gl.getUniformLocation(program, 'uOpacity'),
    uCutFade: gl.getUniformLocation(program, 'uCutFade'),
  };

  const uploadTexture = (layer: InternalLayer) => {
    if (!layer.tex || destroyed) return;
    gl.bindTexture(gl.TEXTURE_2D, layer.tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      layer.avgCanvas,
    );
  };

  const internalLayers: InternalLayer[] = layerSpecs.map((spec) => {
    const gx = Math.max(8, Math.round(spec.config.xSquares ?? 100));
    const gy = Math.max(8, Math.round(spec.config.ySquares ?? 100));

    const avgCanvas = document.createElement('canvas');
    avgCanvas.width = gx * 3;
    avgCanvas.height = gy * 3;

    const tex = gl.createTexture();
    if (tex) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }

    const layer: InternalLayer = {
      spec,
      tex,
      avgCanvas,
      scratchA: document.createElement('canvas'),
      scratchB: document.createElement('canvas'),
      ready: false,
      lastVideoTime: -1,
    };

    if (spec.type === 'canvas' && spec.canvas) {
      drawGridAveraged(
        spec.canvas,
        spec.canvas.width,
        spec.canvas.height,
        layer.avgCanvas,
        layer.scratchA,
        layer.scratchB,
      );
      layer.ready = true;
      uploadTexture(layer);
    } else if (spec.type === 'image' && spec.src) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (destroyed) return;
        drawGridAveraged(
          img,
          img.naturalWidth,
          img.naturalHeight,
          layer.avgCanvas,
          layer.scratchA,
          layer.scratchB,
        );
        layer.ready = true;
        uploadTexture(layer);
        renderOnce();
      };
      img.src = spec.src;
      layer.img = img;
    } else if (spec.type === 'video' && spec.src) {
      const entry = acquireSharedVideo(spec.src, spec.loop !== false);
      layer.videoEntry = entry;
      const syncFirst = () => {
        if (destroyed || entry.el.readyState < 2) return;
        drawGridAveraged(
          entry.el,
          entry.el.videoWidth,
          entry.el.videoHeight,
          layer.avgCanvas,
          layer.scratchA,
          layer.scratchB,
        );
        layer.ready = true;
        layer.lastVideoTime = entry.el.currentTime;
        uploadTexture(layer);
        renderOnce();
      };
      if (entry.el.readyState >= 2) {
        syncFirst();
      } else {
        entry.el.addEventListener('loadeddata', syncFirst, { once: true });
      }
    }

    return layer;
  });

  let cssW = canvas.clientWidth || 1;
  let cssH = canvas.clientHeight || 1;
  let glW = 1;
  let glH = 1;

  const resize = () => {
    if (destroyed) return;
    const rect = canvas.getBoundingClientRect();
    cssW = Math.max(1, rect.width);
    cssH = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    glW = Math.max(1, Math.round(cssW * dpr));
    glH = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== glW || canvas.height !== glH) {
      canvas.width = glW;
      canvas.height = glH;
    }
    gl.viewport(0, 0, glW, glH);
  };

  const renderOnce = () => {
    if (destroyed) return;
    gl.useProgram(program);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(loc.uCanvasSize, glW, glH);
    gl.uniform3f(loc.uBgColor, bgRgb[0], bgRgb[1], bgRgb[2]);
    gl.uniform3f(loc.uFillColor, fillRgb[0], fillRgb[1], fillRgb[2]);

    const scaleX = glW / cssW;
    const scaleY = glH / cssH;

    for (let i = 0; i < internalLayers.length; i++) {
      const layer = internalLayers[i];
      const { spec } = layer;

      // Refresh video texture only when currentTime changes
      if (spec.type === 'video' && layer.videoEntry) {
        const v = layer.videoEntry.el;
        if (v.readyState >= 2 && v.videoWidth > 0) {
          if (!layer.ready || (!reducedMotion && v.currentTime !== layer.lastVideoTime)) {
            drawGridAveraged(
              v,
              v.videoWidth,
              v.videoHeight,
              layer.avgCanvas,
              layer.scratchA,
              layer.scratchB,
            );
            layer.ready = true;
            layer.lastVideoTime = v.currentTime;
            uploadTexture(layer);
          }
        }
      }

      if (!layer.ready || !layer.tex) continue;

      const cfg = spec.config;
      const rxCss = resolveDim(cfg.x ?? 0, cssW, cssW);
      const ryCss = resolveDim(cfg.y ?? 0, cssH, cssW);
      const rwCss = resolveDim(cfg.width ?? '100%', cssW, cssW);
      const rhCss = resolveDim(cfg.height ?? '100%', cssH, cssW);

      const gx = cfg.xSquares ?? 100;
      const gy = cfg.ySquares ?? 100;

      const rx = rxCss * scaleX;
      const rw = rwCss * scaleX;
      const rh = rhCss * scaleY;
      // Flip top-down CSS y into bottom-up GL y
      const by = glH - ryCss * scaleY - rh;

      const cut =
        spec.cut !== undefined
          ? spec.cut
          : spec.type === 'video'
            ? 0.01
            : spec.type === 'canvas'
              ? 0.0
              : 0.035;

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, layer.tex);
      gl.uniform1i(loc.uTex, 0);
      gl.uniform4f(loc.uRect, rx, by, rw, rh);
      gl.uniform2f(loc.uGrid, gx, gy);
      gl.uniform2f(
        loc.uTexStep,
        1.0 / layer.avgCanvas.width,
        1.0 / layer.avgCanvas.height,
      );
      gl.uniform2f(loc.uFlip, spec.flipX ? 1.0 : 0.0, spec.flipY ? 1.0 : 0.0);
      gl.uniform4f(
        loc.uLevels,
        cfg.gamma ?? 1.0,
        cfg.blackPoint ?? 0.0,
        cfg.whitePoint ?? 255.0,
        cfg.threshold ?? 255.0,
      );
      gl.uniform2f(
        loc.uBarRange,
        (cfg.minSquareWidth ?? -2) / 100,
        (cfg.maxSquareWidth ?? 102) / 100,
      );
      gl.uniform2f(loc.uOpacity, cfg.bgOpacity ?? 1.0, cfg.fillOpacity ?? 1.0);
      gl.uniform2f(loc.uCutFade, cut, spec.fade ?? 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
  };

  const loopFrame = () => {
    if (destroyed || !visible) {
      rafId = 0;
      return;
    }
    renderOnce();
    rafId = window.requestAnimationFrame(loopFrame);
  };

  let videoPlayCounted = false;
  const setVideosActive = (active: boolean) => {
    if (active === videoPlayCounted) return;
    videoPlayCounted = active;
    internalLayers.forEach((l) => {
      if (l.videoEntry) {
        setSharedVideoPlaying(l.videoEntry, active && !reducedMotion ? 1 : -1);
      }
    });
  };

  resize();

  const ro = new ResizeObserver(() => {
    resize();
    renderOnce();
  });
  ro.observe(canvas);

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      visible = entry.isIntersecting;
      if (visible) {
        if (!reducedMotion) {
          setVideosActive(true);
        }
        renderOnce();
        if (!rafId) {
          rafId = window.requestAnimationFrame(loopFrame);
        }
      } else {
        setVideosActive(false);
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    },
    { rootMargin: '20% 0px 20% 0px' },
  );
  io.observe(canvas);

  return {
    layers: layerSpecs,
    setColors: (bg: string, fill: string) => {
      bgRgb = parseHexRGB(bg);
      fillRgb = parseHexRGB(fill);
      renderOnce();
    },
    setReducedMotion: (r: boolean) => {
      reducedMotion = r;
      if (r && videoPlayCounted) {
        setVideosActive(false);
      }
      renderOnce();
    },
    destroy: () => {
      destroyed = true;
      setVideosActive(false);
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      internalLayers.forEach((l) => {
        if (l.tex) gl.deleteTexture(l.tex);
        if (l.spec.type === 'video' && l.spec.src) {
          releaseSharedVideo(l.spec.src);
        }
      });
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

/* ============================================================================
   Offscreen Texture Generators: Syncopate Drip Wordmark & Wavy Band Strip
   ============================================================================ */
export function buildSlatWordmarkCanvas(
  text: string,
  cols: number,
): HTMLCanvasElement {
  const W = 2400;
  const H = 440;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return c;

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  // Draw text in white Syncopate 700 scaled horizontally to ~94% width & 1.08x vertically
  ctx.save();
  ctx.font = '700 280px "Syncopate", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const measured = Math.max(1, ctx.measureText(text).width);
  const scaleX = Math.min(1.12, (W * 0.94) / measured);
  ctx.translate(W * 0.5, 344);
  ctx.scale(scaleX, 1.08);
  ctx.fillStyle = '#fff';
  ctx.fillText(text, 0, 0);
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, W, H);
  const data = imgData.data;

  // Seeded LCG (seed 7, * 16807 mod 2147483647) matching Savarra §7
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const colW = W / cols;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const oCtx = out.getContext('2d');
  if (!oCtx) return c;
  oCtx.fillStyle = '#000';
  oCtx.fillRect(0, 0, W, H);

  for (let col = 0; col < cols; col++) {
    const x0 = Math.floor(col * colW);
    const x1 = Math.min(W, Math.ceil((col + 1) * colW));
    const midX = Math.min(W - 1, Math.floor((x0 + x1) * 0.5));
    const colBright = 0.7 + rand() * 0.2;
    const upDrip = Math.floor(60 * rand() * rand());
    const downDrip = Math.floor(90 * rand() * rand());

    let topY = H;
    let botY = -1;
    for (let y = 0; y < H; y++) {
      if (data[(y * W + midX) * 4] > 40) {
        if (y < topY) topY = y;
        if (y > botY) botY = y;
      }
    }

    if (botY >= topY) {
      const tone = Math.round(colBright * 255);
      oCtx.fillStyle = `rgb(${tone},${tone},${tone})`;

      // Paint letter pixels inside column modulated by colBright
      for (let y = topY; y <= botY; y++) {
        if (data[(y * W + midX) * 4] > 40) {
          oCtx.fillRect(x0, y, Math.max(1, x1 - x0), 1);
        }
      }

      // Vertical drips above top-most & below bottom-most letter pixel (34% column width)
      const dripW = Math.max(1, (x1 - x0) * 0.34);
      const dripX = x0 + (x1 - x0 - dripW) * 0.5;
      if (upDrip > 2) {
        const yStart = Math.max(0, topY - upDrip);
        oCtx.fillRect(dripX, yStart, dripW, topY - yStart);
      }
      if (downDrip > 2) {
        const yEnd = Math.min(H, botY + downDrip);
        oCtx.fillRect(dripX, botY, dripW, yEnd - botY);
      }
    }
  }

  return out;
}

export function buildSlatBandCanvas(): HTMLCanvasElement {
  const W = 600;
  const H = 200;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  let seed = 11;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < W; i++) {
    const lift = 0.5 + 0.3 * Math.sin((i / W) * 2.2 * Math.PI + 1.3) + rand() * 0.12;
    const midStop = Math.max(0.08, Math.min(0.88, 0.6 - lift * 0.4));
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgb(4,4,4)');
    grad.addColorStop(midStop, 'rgb(60,60,60)');
    grad.addColorStop(1, 'rgb(255,255,255)');
    ctx.fillStyle = grad;
    ctx.fillRect(i, 0, 1, H);
  }
  return c;
}
