"use client";

import { useEffect, useRef } from "react";

// Fundo em canvas: malha com brilho que segue o mouse e, de vez em quando, um bloquinho
// cai na malha ("bug"), chove código estilo Matrix, uma IA aparece, conserta e tudo volta ao normal.

const CELL = 64;
const ACCENT = "0, 245, 138";
const BUG = "255, 93, 108";

const LOGOS = [
  { name: "Claude", color: "217, 119, 87", path: "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z" },
  { name: "ChatGPT", color: "255, 255, 255", path: "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" },
  { name: "Gemini", color: "120, 160, 255", path: "M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81" },
];

type Stream = { x: number; y: number; speed: number; len: number };
type Pt = { x: number; y: number };
type Phase = "fall" | "impact" | "inspect" | "fix" | "fade";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const GLYPHS = "0123456789ABCDEF<>/{}=;";
const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

export function Background() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const logos = LOGOS.map((l) => ({ ...l, p: new Path2D(l.path) }));

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Só mouse/caneta; no toque o brilho não faz sentido.
    const mouse = { x: -999, y: -999, tx: -999, ty: -999, on: false, a: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      if (!mouse.on) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }
      mouse.on = true;
    };
    const onLeave = () => {
      mouse.on = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    let phase: Phase = "fall";
    let phaseT = 0;
    let idle = 2.5;
    let active = false;
    let col = 0;
    let row = 0;
    let by = 0;
    let vy = 0;
    let logo = logos[0];
    let streams: Stream[] = [];
    let rain = 0; // abertura do buraco, 0..1
    let hole: Pt[] = []; // contorno irregular, relativo ao centro
    let cracks: Pt[][] = [];
    let holeR = CELL * 1.4;

    const start = () => {
      const cols = Math.floor(w / CELL);
      const rows = Math.floor(h / CELL);
      // Em telas largas cai nas laterais, onde há menos conteúdo por cima.
      const side = Math.random() < 0.5;
      col = w > 1250 ? (side ? 1 + Math.floor(Math.random() * 2) : cols - 3 - Math.floor(Math.random() * 2)) : Math.floor(Math.random() * Math.max(1, cols - 1));
      col = clamp(col, 0, Math.max(0, cols - 1));
      row = Math.max(3, rows - 2); // cai até perto do chão da tela
      by = -CELL;
      vy = 0;
      logo = logos[Math.floor(Math.random() * logos.length)];
      streams = [];
      // Buraco irregular na "parede", centrado onde o bloco vai bater.
      holeR = CELL * 2;
      hole = [];
      const n = 16;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2;
        const r = holeR * (0.72 + Math.random() * 0.4);
        hole.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.9 });
      }
      // Rachaduras que saem do buraco pela parede.
      cracks = [];
      for (let i = 0; i < 9; i++) {
        const ang = Math.random() * Math.PI * 2;
        let px = Math.cos(ang) * holeR * 0.7;
        let py = Math.sin(ang) * holeR * 0.7;
        const line: Pt[] = [{ x: px, y: py }];
        const steps = 3 + Math.floor(Math.random() * 3);
        for (let k = 0; k < steps; k++) {
          const a2 = ang + (Math.random() - 0.5) * 0.9;
          const len = 24 + Math.random() * 40;
          px += Math.cos(a2) * len;
          py += Math.sin(a2) * len;
          line.push({ x: px, y: py });
        }
        cracks.push(line);
      }
      // Fios de código dentro do buraco (16px por coluna de caractere).
      for (let x = -holeR * 1.2; x <= holeR * 1.2; x += 16) {
        streams.push({
          x,
          y: -holeR - Math.random() * holeR * 2,
          speed: 140 + Math.random() * 240,
          len: 6 + Math.floor(Math.random() * 10),
        });
      }
      phase = "fall";
      phaseT = 0;
      active = true;
    };

    const drawGrid = () => {
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.045)";
      ctx.beginPath();
      for (let x = 0; x <= w; x += CELL) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y <= h; y += CELL) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      if (mouse.a < 0.01) return;

      const R = 280;
      const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, R);
      g.addColorStop(0, `rgba(${ACCENT}, ${0.55 * mouse.a})`);
      g.addColorStop(1, `rgba(${ACCENT}, 0)`);
      ctx.strokeStyle = g;
      ctx.beginPath();
      const x0 = Math.floor((mouse.x - R) / CELL) * CELL;
      const y0 = Math.floor((mouse.y - R) / CELL) * CELL;
      for (let x = x0; x <= mouse.x + R; x += CELL) {
        ctx.moveTo(x + 0.5, mouse.y - R);
        ctx.lineTo(x + 0.5, mouse.y + R);
      }
      for (let y = y0; y <= mouse.y + R; y += CELL) {
        ctx.moveTo(mouse.x - R, y + 0.5);
        ctx.lineTo(mouse.x + R, y + 0.5);
      }
      ctx.stroke();

      const glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, R);
      glow.addColorStop(0, `rgba(${ACCENT}, ${0.12 * mouse.a})`);
      glow.addColorStop(1, `rgba(${ACCENT}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(mouse.x - R, mouse.y - R, R * 2, R * 2);
      ctx.fillStyle = `rgba(${ACCENT}, ${0.07 * mouse.a})`;
      ctx.fillRect(Math.floor(mouse.x / CELL) * CELL, Math.floor(mouse.y / CELL) * CELL, CELL, CELL);
    };

    const drawHole = (dt: number) => {
      if (rain <= 0.01) return;
      const cx = col * CELL + CELL / 2;
      const cy = row * CELL + CELL / 2;
      const path = () => {
        ctx.beginPath();
        hole.forEach((p, i) => {
          const x = cx + p.x * rain;
          const y = cy + p.y * rain;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
      };

      // rachaduras na parede
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = `rgba(255,255,255,${0.22 * rain})`;
      for (const line of cracks) {
        ctx.beginPath();
        line.forEach((p, i) => {
          const x = cx + p.x * rain;
          const y = cy + p.y * rain;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }

      // o buraco: fundo escuro cortando a malha, com o código dentro
      path();
      ctx.fillStyle = "rgba(5,4,12,0.96)";
      ctx.fill();
      ctx.save();
      path();
      ctx.clip();
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, holeR);
      g.addColorStop(0, `rgba(${ACCENT},${0.16 * rain})`);
      g.addColorStop(1, `rgba(${ACCENT},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(cx - holeR * 1.5, cy - holeR * 1.5, holeR * 3, holeR * 3);
      ctx.font = "14px ui-monospace, Menlo, monospace";
      ctx.textAlign = "center";
      for (const s of streams) {
        s.y += s.speed * dt;
        if (s.y - s.len * 16 > holeR) s.y = -holeR - Math.random() * 120;
        for (let i = 0; i < s.len; i++) {
          const y = s.y - i * 16;
          if (y < -holeR - 16 || y > holeR + 16) continue;
          const a = (i === 0 ? 0.95 : 0.7 * (1 - i / s.len)) * rain;
          ctx.fillStyle = i === 0 ? `rgba(220,255,236,${a})` : `rgba(${ACCENT},${a})`;
          ctx.fillText(glyph(), cx + s.x, cy + y);
        }
      }
      ctx.restore();

      // borda quebrada
      path();
      ctx.lineWidth = 2;
      ctx.strokeStyle = `rgba(${ACCENT},${0.7 * rain})`;
      ctx.stroke();
    };

    const drawBlock = () => {
      const x = col * CELL;
      const fixed = phase === "fix" || phase === "fade";
      const c = fixed ? ACCENT : BUG;
      const shake = phase === "impact" ? Math.sin(phaseT * 70) * 3 * (1 - phaseT / 0.45) : 0;
      const y = by;
      if (phase === "fall") {
        const g = ctx.createLinearGradient(0, y - CELL * 2.5, 0, y);
        g.addColorStop(0, `rgba(${c},0)`);
        g.addColorStop(1, `rgba(${c},0.18)`);
        ctx.fillStyle = g;
        ctx.fillRect(x + 8, y - CELL * 2.5, CELL - 16, CELL * 2.5);
      }
      const k = phase === "fade" ? clamp(1 - phaseT / 0.9, 0, 1) : 1;
      ctx.fillStyle = `rgba(${c},${0.16 * k})`;
      ctx.strokeStyle = `rgba(${c},${0.9 * k})`;
      ctx.lineWidth = 2;
      ctx.fillRect(x + 5 + shake, y + 5, CELL - 10, CELL - 10);
      ctx.strokeRect(x + 5 + shake, y + 5, CELL - 10, CELL - 10);
      if (!fixed && phase !== "fall") {
        ctx.beginPath();
        ctx.moveTo(x + 14, y + 12);
        ctx.lineTo(x + 30, y + 30);
        ctx.lineTo(x + 24, y + 40);
        ctx.lineTo(x + 46, y + 54);
        ctx.stroke();
      }
      if (phase === "impact" && phaseT < 0.35) {
        ctx.fillStyle = `rgba(${BUG},${0.35 * (1 - phaseT / 0.35)})`;
        ctx.fillRect(x - CELL, y + CELL - 2, CELL * 3, 3);
      }
    };

    const drawLogo = () => {
      const x = col * CELL;
      const y = row * CELL;
      const t = phase === "inspect" ? phaseT : phase === "fix" || phase === "fade" ? 99 : 0;
      const appear = clamp(t / 0.5, 0, 1);
      const out = phase === "fade" ? clamp(1 - phaseT / 0.6, 0, 1) : 1;
      if (appear <= 0 || out <= 0) return;
      const a = appear * out;
      const size = 40 * (0.6 + 0.4 * appear);
      const bw = 156;
      const bx = clamp(x + CELL / 2 - bw / 2, 8, w - bw - 8);
      const cy = y - 42 - 5 * Math.sin(performance.now() / 260);

      ctx.fillStyle = `rgba(21,20,38,${0.94 * a})`;
      ctx.strokeStyle = `rgba(${logo.color},${0.6 * a})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, cy - 34, bw, 68, 14);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(bx + 14, cy - size / 2);
      ctx.scale(size / 24, size / 24);
      ctx.fillStyle = `rgba(${logo.color},${a})`;
      ctx.fill(logo.p);
      ctx.restore();

      const tx = bx + 14 + size + 12;
      ctx.font = "600 12px ui-monospace, Menlo, monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fillText(logo.name, tx, cy - 3);
      ctx.fillStyle = `rgba(${phase === "inspect" ? BUG : ACCENT},${a})`;
      ctx.fillText(phase === "inspect" ? "fixing..." : "fixed", tx, cy + 14);

      if (phase === "inspect") {
        const sy = y + 6 + ((phaseT * 1.6) % 1) * (CELL - 12);
        ctx.fillStyle = `rgba(${ACCENT},0.55)`;
        ctx.fillRect(x + 6, sy, CELL - 12, 2);
      }
    };

    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);

      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 10);
      mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 10);
      mouse.a += ((mouse.on ? 1 : 0) - mouse.a) * Math.min(1, dt * 6);
      drawGrid();

      if (!active) {
        idle -= dt;
        if (idle <= 0) start();
        return;
      }

      phaseT += dt;
      if (phase === "fall") {
        vy += 1500 * dt;
        by += vy * dt;
        if (by >= row * CELL) {
          by = row * CELL;
          phase = "impact";
          phaseT = 0;
        }
      } else if (phase === "impact") {
        rain = clamp(phaseT / 0.3, 0, 1);
        if (phaseT > 0.45) {
          phase = "inspect";
          phaseT = 0;
        }
      } else if (phase === "inspect") {
        rain = 1;
        if (phaseT > 2.6) {
          phase = "fix";
          phaseT = 0;
        }
      } else if (phase === "fix") {
        if (phaseT > 1.1) {
          phase = "fade";
          phaseT = 0;
        }
      } else {
        rain = clamp(1 - phaseT / 1.0, 0, 1);
        if (phaseT > 1.2) {
          active = false;
          rain = 0;
          idle = 7 + Math.random() * 6;
        }
      }
      drawHole(dt);
      drawBlock();
      drawLogo();
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    if (reduce) drawGrid();
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="bg-canvas" aria-hidden />;
}
