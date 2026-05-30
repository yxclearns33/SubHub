import { useEffect, useRef } from "react";

interface Props {
  deals?: any[];
}

export function LiquidHero({ deals = [] }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    canvas.width = W * devicePixelRatio;
    canvas.height = H * devicePixelRatio;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(devicePixelRatio, devicePixelRatio);

    let mx = W / 2, my = H / 2;
    let tmx = W / 2, tmy = H / 2;
    let t = 0;

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const onLeave = () => { mx = W / 2; my = H / 2; };
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);

    // Wave config — 8 layers for depth
    const waves = [
      { amp: 0.13, freq: 2.1, speed: 0.55, phase: 0, y: 0.48, hue: 210 },
      { amp: 0.10, freq: 2.8, speed: 0.75, phase: 1.1, y: 0.52, hue: 220 },
      { amp: 0.09, freq: 3.4, speed: 0.60, phase: 2.3, y: 0.46, hue: 230 },
      { amp: 0.08, freq: 2.4, speed: 0.85, phase: 3.5, y: 0.50, hue: 245 },
      { amp: 0.07, freq: 3.8, speed: 0.50, phase: 4.2, y: 0.54, hue: 255 },
      { amp: 0.06, freq: 4.2, speed: 0.95, phase: 5.1, y: 0.49, hue: 200 },
      { amp: 0.05, freq: 5.0, speed: 0.40, phase: 0.8, y: 0.47, hue: 265 },
      { amp: 0.11, freq: 1.8, speed: 0.65, phase: 2.0, y: 0.53, hue: 215 },
    ];

    // Floating orbs
    const orbs = Array.from({ length: 6 }, (_, i) => ({
      x: W * (0.15 + i * 0.14),
      y: H * (0.3 + Math.sin(i * 1.3) * 0.2),
      r: 40 + Math.random() * 60,
      phase: i * 1.1,
      speed: 0.3 + Math.random() * 0.3,
      hue: 200 + i * 15,
    }));

    // Particles (floating chrome flecks)
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(Math.random() * 0.4 + 0.1),
      phase: Math.random() * Math.PI * 2,
      hue: 200 + Math.random() * 60,
    }));

    function getWaveY(wave: typeof waves[0], x: number, tLocal: number, mouseInfluence: number) {
      const base = H * wave.y;
      const primary = Math.sin(x / W * Math.PI * wave.freq + tLocal * wave.speed + wave.phase) * H * wave.amp;
      const secondary = Math.sin(x / W * Math.PI * wave.freq * 1.7 + tLocal * wave.speed * 0.6 + wave.phase) * H * wave.amp * 0.35;
      const mouseDist = Math.abs(x - tmx) / W;
      const mouseWarp = Math.sin(mouseDist * Math.PI * 3 - tLocal * 2) * mouseInfluence * (1 - mouseDist) * 0.5;
      return base + primary + secondary + mouseWarp;
    }

    function draw() {
      t += 0.008;
      tmx += (mx - tmx) * 0.04;
      tmy += (my - tmy) * 0.04;

      const mouseInfluence = ((tmy - H / 2) / H) * 30;

      // Background — deep dark
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#04060F");
      bg.addColorStop(0.4, "#060812");
      bg.addColorStop(1, "#080A16");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Mouse atmosphere glow
      const mg = ctx.createRadialGradient(tmx, tmy, 0, tmx, tmy, 280);
      mg.addColorStop(0, "rgba(99,102,241,0.06)");
      mg.addColorStop(0.5, "rgba(139,92,246,0.03)");
      mg.addColorStop(1, "transparent");
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);

      // Floating orbs (deep glow)
      orbs.forEach(orb => {
        const ox = orb.x + Math.sin(t * orb.speed + orb.phase) * 30 + (tmx - W / 2) * 0.03;
        const oy = orb.y + Math.cos(t * orb.speed * 0.7 + orb.phase) * 20 + (tmy - H / 2) * 0.02;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, orb.r * 2.5);
        g.addColorStop(0, `hsla(${orb.hue + Math.sin(t) * 20},70%,60%,0.06)`);
        g.addColorStop(0.5, `hsla(${orb.hue},60%,50%,0.03)`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      });

      // Draw waves back to front
      [...waves].reverse().forEach((wave, ri) => {
        const i = waves.length - 1 - ri;
        const brightness = 40 + i * 8;
        const alpha = 0.06 + i * 0.015;
        const lineAlpha = 0.08 + i * 0.04;

        // Wave fill
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 2) {
          const y = getWaveY(wave, x, t, mouseInfluence);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();

        const fillGrad = ctx.createLinearGradient(0, H * 0.2, 0, H * 0.8);
        fillGrad.addColorStop(0, `hsla(${wave.hue + Math.sin(t * 0.5 + i) * 15},65%,${brightness}%,${alpha})`);
        fillGrad.addColorStop(0.5, `hsla(${wave.hue},55%,${brightness - 10}%,${alpha * 0.5})`);
        fillGrad.addColorStop(1, `hsla(${wave.hue},50%,${brightness - 20}%,0.01)`);
        ctx.fillStyle = fillGrad;
        ctx.fill();

        // Wave crest line — chrome shimmer
        ctx.beginPath();
        for (let x = 0; x <= W; x += 2) {
          const y = getWaveY(wave, x, t, mouseInfluence);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }

        const lineGrad = ctx.createLinearGradient(0, 0, W, 0);
        const shimmerPos = (Math.sin(t * 0.8 + i) + 1) / 2;
        lineGrad.addColorStop(0, `hsla(${wave.hue},70%,80%,0.02)`);
        lineGrad.addColorStop(Math.max(0, shimmerPos - 0.15), `hsla(${wave.hue},70%,80%,0.04)`);
        lineGrad.addColorStop(shimmerPos, `hsla(${wave.hue},90%,95%,${lineAlpha})`);
        lineGrad.addColorStop(Math.min(1, shimmerPos + 0.15), `hsla(${wave.hue},70%,80%,0.04)`);
        lineGrad.addColorStop(1, `hsla(${wave.hue},70%,80%,0.02)`);
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1 + i * 0.2;
        ctx.stroke();

        // Reflection highlight on crest
        for (let x = 0; x < W; x += 60) {
          const rx = x + Math.sin(t * 2 + i + x) * 20;
          const ry = getWaveY(wave, rx, t, mouseInfluence);
          const rg = ctx.createRadialGradient(rx, ry, 0, rx, ry, 18);
          rg.addColorStop(0, `hsla(${wave.hue},100%,95%,${0.05 + i * 0.015})`);
          rg.addColorStop(1, "transparent");
          ctx.fillStyle = rg;
          ctx.fillRect(rx - 18, ry - 18, 36, 36);
        }
      });

      // Horizontal scan lines (chrome texture)
      ctx.save();
      ctx.globalAlpha = 0.015;
      for (let y = 0; y < H; y += 3) {
        ctx.fillStyle = `rgba(180,200,255,1)`;
        ctx.fillRect(0, y, W, 0.5);
      }
      ctx.restore();

      // Floating chrome particles
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
        if (p.x < 0 || p.x > W) p.vx *= -1;

        const pulse = 0.3 + Math.sin(t * 2 + p.phase) * 0.3;
        const pg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        pg.addColorStop(0, `hsla(${p.hue},80%,85%,${pulse * 0.8})`);
        pg.addColorStop(0.4, `hsla(${p.hue},70%,70%,${pulse * 0.2})`);
        pg.addColorStop(1, "transparent");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Mouse spotlight — chrome glare
      const spot = ctx.createRadialGradient(tmx, tmy, 0, tmx, tmy, 160);
      spot.addColorStop(0, "rgba(200,220,255,0.05)");
      spot.addColorStop(0.5, "rgba(150,180,255,0.02)");
      spot.addColorStop(1, "transparent");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, W, H);

      // Top vignette
      const topVig = ctx.createLinearGradient(0, 0, 0, H * 0.3);
      topVig.addColorStop(0, "rgba(4,6,15,0.6)");
      topVig.addColorStop(1, "transparent");
      ctx.fillStyle = topVig;
      ctx.fillRect(0, 0, W, H);

      // Edge vignette
      const edgeVig = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.9);
      edgeVig.addColorStop(0, "transparent");
      edgeVig.addColorStop(1, "rgba(3,4,12,0.7)");
      ctx.fillStyle = edgeVig;
      ctx.fillRect(0, 0, W, H);

      animRef.current = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute", inset: 0,
        width: "100%", height: "100%",
        display: "block",
      }}
    />
  );
}