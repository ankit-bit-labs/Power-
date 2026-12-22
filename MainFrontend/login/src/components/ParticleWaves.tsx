import React, { useEffect, useRef } from 'react';

interface AmbientStar {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speedX: number;
  speedY: number;
  phase: number;
  warm: boolean;
}

interface RibbonLayer {
  color: string;
  coreColor: string;
  rows: number;
  cols: number;
  baseY: number;
  amp1: number;
  amp2: number;
  freq1: number;
  freq2: number;
  speed: number;
  slope: number;
  spread: number;
  dotScale: number;
  phase: number;
}

const BLUE_RIBBONS: RibbonLayer[] = [
  // Primary sweeping blue crest rising gracefully on left & right sides
  {
    color: '38, 146, 255',
    coreColor: '158, 226, 255',
    rows: 11,
    cols: 120,
    baseY: 0.72,
    amp1: 0.145,
    amp2: 0.055,
    freq1: 1.85,
    freq2: 3.4,
    speed: 0.36,
    slope: -0.14,
    spread: 0.0115,
    dotScale: 1.35,
    phase: 0.6,
  },
  // Secondary wide electric cyan-blue underwave across lower screen
  {
    color: '22, 118, 245',
    coreColor: '115, 206, 255',
    rows: 9,
    cols: 110,
    baseY: 0.85,
    amp1: 0.095,
    amp2: 0.048,
    freq1: 2.35,
    freq2: 4.1,
    speed: -0.28,
    slope: -0.05,
    spread: 0.013,
    dotScale: 1.15,
    phase: 2.4,
  },
  // Right-side elevated shimmering sapphire stream
  {
    color: '56, 168, 255',
    coreColor: '190, 238, 255',
    rows: 7,
    cols: 96,
    baseY: 0.61,
    amp1: 0.12,
    amp2: 0.036,
    freq1: 1.55,
    freq2: 3.1,
    speed: 0.24,
    slope: -0.22,
    spread: 0.0105,
    dotScale: 1.05,
    phase: 4.1,
  },
];

const GOLD_RIBBONS: RibbonLayer[] = [
  // Iconic diagonal golden particle wave flowing left-to-right beneath wheel & card
  {
    color: '245, 173, 56',
    coreColor: '255, 241, 188',
    rows: 8,
    cols: 120,
    baseY: 0.81,
    amp1: 0.115,
    amp2: 0.038,
    freq1: 1.72,
    freq2: 2.9,
    speed: 0.32,
    slope: -0.11,
    spread: 0.0085,
    dotScale: 1.28,
    phase: 1.15,
  },
  // Fine secondary amber trailing thread
  {
    color: '225, 146, 38',
    coreColor: '255, 224, 142',
    rows: 5,
    cols: 90,
    baseY: 0.86,
    amp1: 0.088,
    amp2: 0.042,
    freq1: 2.15,
    freq2: 3.8,
    speed: -0.21,
    slope: -0.09,
    spread: 0.01,
    dotScale: 0.96,
    phase: 3.6,
  },
];

export const ParticleWaves: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    // Seed ambient floating specks (mix of cool blue & warm gold)
    const stars: AmbientStar[] = Array.from({ length: 78 }, (_, idx) => {
      const warm = idx % 3 !== 0;
      return {
        x: ((idx * 173.3) % 1000) / 1000,
        y: ((idx * 291.7) % 1000) / 1000,
        r: 0.65 + ((idx * 0.43) % 1.55),
        alpha: 0.18 + ((idx * 0.19) % 0.52),
        speedX: 0.002 + ((idx * 0.0011) % 0.004),
        speedY: -0.0015 - ((idx * 0.0009) % 0.0035),
        phase: idx * 0.85,
        warm,
      };
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(window.innerWidth, document.documentElement.clientWidth);
      height = Math.max(
        window.innerHeight,
        document.documentElement.clientHeight,
        window.visualViewport ? window.visualViewport.height : 0
      );
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawRibbonGlow = (ribbon: RibbonLayer, t: number, lineAlpha: number) => {
      ctx.beginPath();
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const nx = i / steps;
        const x = nx * width;
        const wave =
          Math.sin(nx * Math.PI * ribbon.freq1 + t * ribbon.speed + ribbon.phase) * ribbon.amp1 +
          Math.cos(nx * Math.PI * ribbon.freq2 - t * ribbon.speed * 0.68 + ribbon.phase) * ribbon.amp2;
        const y = (ribbon.baseY + (nx - 0.5) * ribbon.slope + wave) * height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${ribbon.color}, ${lineAlpha})`;
      ctx.lineWidth = Math.max(1.2, width * 0.0024);
      ctx.stroke();

      ctx.strokeStyle = `rgba(${ribbon.coreColor}, ${lineAlpha * 0.72})`;
      ctx.lineWidth = 1.05;
      ctx.stroke();
    };

    const drawRibbonParticles = (ribbon: RibbonLayer, t: number, isMobile: boolean) => {
      const cols = isMobile ? Math.round(ribbon.cols * 0.58) : ribbon.cols;
      const rows = isMobile ? Math.max(4, ribbon.rows - 2) : ribbon.rows;
      const midRow = (rows - 1) / 2;

      for (let c = 0; c < cols; c++) {
        const nx = c / (cols - 1);
        const xBase = nx * width;

        const baseWave =
          Math.sin(nx * Math.PI * ribbon.freq1 + t * ribbon.speed + ribbon.phase) * ribbon.amp1 +
          Math.cos(nx * Math.PI * ribbon.freq2 - t * ribbon.speed * 0.68 + ribbon.phase) * ribbon.amp2;

        // Taper edge brightness gently near screen borders while staying rich on sides
        const edgeFade = Math.min(1, nx * 4.5) * Math.min(1, (1 - nx) * 4.5);
        const sparkle = 0.72 + 0.28 * Math.sin(nx * 24 + t * 1.4 + ribbon.phase);

        for (let r = 0; r < rows; r++) {
          const rNorm = midRow === 0 ? 0 : (r - midRow) / midRow; // -1 .. 1
          const rowTwist =
            Math.sin(nx * Math.PI * 2.4 + r * 0.48 + t * ribbon.speed * 0.85) * ribbon.spread * 1.65;
          const jitterX = Math.sin(c * 1.9 + r * 3.1) * 3.2;
          const jitterY = Math.cos(c * 2.3 - r * 2.7) * 2.4;

          const x = xBase + jitterX;
          const y =
            (ribbon.baseY +
              (nx - 0.5) * ribbon.slope +
              baseWave +
              rNorm * ribbon.spread * (rows * 0.68) +
              rowTwist) *
              height +
            jitterY;

          const centerWeight = 1 - Math.abs(rNorm) * 0.68;
          const alpha = Math.max(0.06, Math.min(0.95, centerWeight * (0.4 + 0.6 * edgeFade) * sparkle * 0.78));
          const radius = ribbon.dotScale * (0.62 + centerWeight * 0.88) * (isMobile ? 0.85 : 1);

          // Luminous inner core dots right on the crest line
          if (Math.abs(rNorm) < 0.28 && (c + r) % 2 === 0) {
            ctx.fillStyle = `rgba(${ribbon.coreColor}, ${alpha * 0.95})`;
          } else {
            ctx.fillStyle = `rgba(${ribbon.color}, ${alpha})`;
          }

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const renderFrame = (timeMs: number) => {
      const t = timeMs * 0.001;
      const isMobile = width < 700;

      ctx.clearRect(0, 0, width, height);

      // Soft additive glow pass for wave ribbon crests
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (const ribbon of BLUE_RIBBONS) {
        drawRibbonGlow(ribbon, t, 0.14);
        drawRibbonParticles(ribbon, t, isMobile);
      }

      for (const ribbon of GOLD_RIBBONS) {
        drawRibbonGlow(ribbon, t, 0.2);
        drawRibbonParticles(ribbon, t, isMobile);
      }

      // Floating ambient background particles (cool blue & warm amber)
      for (const s of stars) {
        const px = ((s.x + t * s.speedX) % 1) * width;
        const py = (((s.y + t * s.speedY) % 1) + 1) % 1 * height;
        const twinkle = 0.5 + 0.5 * Math.sin(t * 1.6 + s.phase);
        const a = s.alpha * twinkle;
        ctx.fillStyle = s.warm ? `rgba(255, 210, 120, ${a})` : `rgba(110, 195, 255, ${a})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    resize();
    window.addEventListener('resize', resize);
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', resize);
    }

    if (prefersReduced) {
      renderFrame(2800);
      return () => {
        window.removeEventListener('resize', resize);
        if (vv) {
          vv.removeEventListener('resize', resize);
        }
      };
    }

    const loop = (now: number) => {
      renderFrame(now);
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (vv) {
        vv.removeEventListener('resize', resize);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-waves-canvas" aria-hidden="true" />;
};
