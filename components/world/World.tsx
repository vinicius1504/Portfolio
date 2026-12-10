"use client";

import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Clone, OrbitControls, useCursor, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";
import type { Lang } from "@/content/types";
import { pt } from "@/content/pt";
import { en } from "@/content/en";
import { site, skillRows } from "@/content/site";
import { worldText, type StopId } from "@/content/world";
import { boatPath, hexToWorld, modelNames, spots, tiles, type Spot, type Tile } from "./map";

modelNames.forEach((n) => useGLTF.preload(`/models/${n}.glb`));

/* ───────── terreno estático (instanciado) ───────── */

function InstMesh({ mesh, items }: { mesh: THREE.Mesh; items: Tile[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const inst = ref.current;
    if (!inst) return;
    const t = new THREE.Object3D();
    const m = new THREE.Matrix4();
    items.forEach((it, i) => {
      t.position.set(it.x, 0, it.z);
      t.rotation.set(0, it.rot, 0);
      t.updateMatrix();
      m.multiplyMatrices(t.matrix, mesh.matrixWorld);
      inst.setMatrixAt(i, m);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [items, mesh]);
  return (
    <instancedMesh
      ref={ref}
      args={[mesh.geometry, mesh.material, items.length]}
      castShadow
      receiveShadow
      frustumCulled={false}
    />
  );
}

function Instanced({ name, items }: { name: string; items: Tile[] }) {
  const { scene } = useGLTF(`/models/${name}.glb`);
  const meshes = useMemo(() => {
    scene.updateMatrixWorld(true);
    const out: THREE.Mesh[] = [];
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh);
    });
    return out;
  }, [scene]);
  return (
    <>
      {meshes.map((m, i) => (
        <InstMesh key={i} mesh={m} items={items} />
      ))}
    </>
  );
}

function Terrain() {
  const groups = useMemo(() => {
    const g = new Map<string, Tile[]>();
    tiles.forEach((t) => g.set(t.model, [...(g.get(t.model) ?? []), t]));
    return [...g.entries()];
  }, []);
  return (
    <>
      {groups.map(([name, items]) => (
        <Instanced key={name} name={name} items={items} />
      ))}
    </>
  );
}

/* ───────── bolinha ───────── */

let orbTexture: THREE.CanvasTexture | null = null;
function getOrbTexture() {
  if (orbTexture) return orbTexture;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.22, "rgba(190,215,255,.95)");
  grad.addColorStop(0.5, "rgba(130,160,255,.28)");
  grad.addColorStop(1, "rgba(130,160,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  orbTexture = new THREE.CanvasTexture(c);
  orbTexture.colorSpace = THREE.SRGBColorSpace;
  return orbTexture;
}

function Orb({ y, active, phase }: { y: number; active: boolean; phase: number }) {
  const ref = useRef<THREE.Sprite>(null);
  const tex = useMemo(() => getOrbTexture(), []);
  useFrame(({ clock }) => {
    const s = ref.current;
    if (!s) return;
    const t = clock.elapsedTime * 2 + phase;
    s.position.y = y + Math.sin(t) * 0.06;
    const k = (active ? 0.5 : 0.36) + Math.sin(t * 1.3) * 0.04;
    s.scale.set(k, k, 1);
  });
  return (
    <sprite ref={ref} position={[0, y, 0]} renderOrder={10}>
      <spriteMaterial map={tex} transparent depthTest={false} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}

/* ───────── casinha clicável ───────── */

function SpotBuilding({
  spot,
  label,
  selected,
  onSelect,
}: {
  spot: Spot;
  label: string;
  selected: boolean;
  onSelect: (id: StopId) => void;
}) {
  const { scene } = useGLTF(`/models/${spot.model}.glb`);
  const [hover, setHover] = useState(false);
  useCursor(hover);
  const ref = useRef<THREE.Group>(null);
  const { x, z } = hexToWorld(spot.q, spot.r);
  const phase = useMemo(() => (x * 3.1 + z * 1.7) % 6, [x, z]);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const up = hover || selected ? 0.09 : 0;
    g.position.y += (up - g.position.y) * Math.min(1, dt * 9);
    const sc = hover ? 1.04 : 1;
    g.scale.x += (sc - g.scale.x) * Math.min(1, dt * 9);
    g.scale.y = g.scale.z = g.scale.x;
  });
  return (
    <group position={[x, 0, z]} rotation={[0, spot.rot, 0]}>
      <group
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(spot.id);
        }}
      >
        <Clone object={scene} castShadow receiveShadow />
      </group>
      <Orb y={spot.orb} active={hover || selected} phase={phase} />
      {(hover || selected) && <LabelSprite text={label} y={spot.orb + 0.32} />}
    </group>
  );
}

function LabelSprite({ text, y }: { text: string; y: number }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const g = c.getContext("2d")!;
    g.fillStyle = "rgba(10,12,24,.82)";
    g.beginPath();
    g.roundRect(4, 8, 248, 48, 24);
    g.fill();
    g.strokeStyle = "rgba(150,170,255,.7)";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#fff";
    g.font = "600 26px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 128, 33);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text]);
  return (
    <sprite position={[0, y, 0]} scale={[1.1, 0.275, 1]} renderOrder={11}>
      <spriteMaterial map={tex} transparent depthTest={false} />
    </sprite>
  );
}

/* ───────── barcos ───────── */

const BOAT_YAW = Math.PI; // ajuste fino da orientação do modelo
const BOAT_Y = 0.07;

function Boat({ introT, running }: { introT: React.RefObject<number>; running: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const { scene } = useGLTF("/models/unit-ship.glb");
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(boatPath.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "catmullrom", 0.3),
    [],
  );
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const p = Math.max(0, Math.min(1, introT.current ?? 0));
    const raw = running ? 1 - Math.pow(1 - p, 2.2) : 1;
    const u = Number.isFinite(raw) ? Math.min(0.9999, Math.max(0, raw)) : 0;
    curve.getPointAt(u, g.position);
    curve.getTangentAt(Math.min(u, 0.999), tmp);
    g.rotation.y = Math.atan2(-tmp.z, tmp.x) * 1 + BOAT_YAW;
    g.position.y = BOAT_Y + Math.sin(clock.elapsedTime * 2) * 0.012;
    g.rotation.z = Math.sin(clock.elapsedTime * 1.6) * 0.04;
  });
  return (
    <group ref={ref} scale={1.5}>
      <Clone object={scene} castShadow />
    </group>
  );
}

function SeaShip() {
  const ref = useRef<THREE.Group>(null);
  const { scene } = useGLTF("/models/unit-ship-large.glb");
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const a = clock.elapsedTime * 0.05 + 1;
    const R = 10.2;
    g.position.set(Math.cos(a) * R, 0.02, Math.sin(a) * R * 0.9);
    g.rotation.y = -a - Math.PI / 2 + BOAT_YAW;
  });
  return (
    <group ref={ref} scale={1.4}>
      <Clone object={scene} castShadow />
    </group>
  );
}

/* ───────── câmera ───────── */

type CamGoal = { target: THREE.Vector3; dist: number } | null;

function Rig({
  introT: introTRef,
  intro,
  goal: goalRef,
  mobile,
}: {
  introT: React.RefObject<number>;
  intro: boolean;
  goal: React.RefObject<CamGoal>;
  mobile: boolean;
}) {
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const overview = useMemo(() => new THREE.Vector3(5, 9.5, 11).multiplyScalar(mobile ? 1.45 : 1.05), [mobile]);
  const boat = useMemo(
    () => new THREE.CatmullRomCurve3(boatPath.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "catmullrom", 0.3),
    [],
  );
  const a = useMemo(() => new THREE.Vector3(), []);
  const b = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useLayoutEffect(() => {
    if (!intro) {
      camera.position.copy(overview);
      controls.current?.target.set(0, 0, -0.2);
      controls.current?.update();
    }
  }, [intro, camera, overview]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (intro) {
      const p = Math.max(0, Math.min(1, introTRef.current ?? 0));
      const u = Math.min(0.9999, 1 - Math.pow(1 - p, 2.2));
      boat.getPointAt(u, a);
      boat.getPointAt(Math.min(0.9999, u + 0.06), b);
      // câmera atrás/acima do barco → panorama
      const chase = a.clone().add(new THREE.Vector3(-1.6, 1.4, 1.9));
      const w = THREE.MathUtils.smoothstep(p, 0.62, 1);
      camera.position.lerpVectors(chase, overview, w);
      look.lerpVectors(b, new THREE.Vector3(0, 0, -0.2), w);
      camera.lookAt(look);
      return;
    }
    if (!c) return;
    const g = goalRef.current;
    if (g) {
      const k = 1 - Math.exp(-4.5 * dt);
      c.target.lerp(g.target, k);
      a.copy(camera.position).sub(c.target);
      const len = a.length();
      a.setLength(len + (g.dist - len) * k);
      camera.position.copy(c.target).add(a);
      if (c.target.distanceTo(g.target) < 0.01 && Math.abs(len - g.dist) < 0.05) goalRef.current = null;
    }
    c.update();
  });

  return (
    <OrbitControls
      ref={controls}
      enabled={!intro}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={4.5}
      maxDistance={mobile ? 26 : 22}
      minPolarAngle={0.25}
      maxPolarAngle={1.25}
      rotateSpeed={0.7}
    />
  );
}

/* ───────── cena ───────── */

function Scene({
  lang,
  selected,
  onSelect,
  introT,
  intro,
  goal,
  mobile,
}: {
  lang: Lang;
  selected: StopId | null;
  onSelect: (id: StopId) => void;
  introT: React.RefObject<number>;
  intro: boolean;
  goal: React.RefObject<CamGoal>;
  mobile: boolean;
}) {
  const t = worldText[lang];
  return (
    <>
      <fog attach="fog" args={["#bfe3f5", 22, 44]} />
      <ambientLight intensity={1.05} />
      <directionalLight
        position={[9, 15, 7]}
        intensity={1.45}
        castShadow
        shadow-mapSize={[mobile ? 1024 : 2048, mobile ? 1024 : 2048]}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial color="#7fc4e6" />
      </mesh>
      <Terrain />
      {spots.map((s) => (
        <SpotBuilding key={s.id} spot={s} label={t.stops[s.id]} selected={selected === s.id} onSelect={onSelect} />
      ))}
      <Boat introT={introT} running={intro || (introT.current ?? 0) < 1} />
      <SeaShip />
      <Rig introT={introT} intro={intro} goal={goal} mobile={mobile} />
    </>
  );
}

/* ───────── painel (HTML) ───────── */

function Panel({
  lang,
  id,
  onClose,
  onGo,
}: {
  lang: Lang;
  id: StopId;
  onClose: () => void;
  onGo: (id: StopId) => void;
}) {
  const c = lang === "pt" ? pt : en;
  const t = worldText[lang];
  const home = lang === "pt" ? "/" : "/en";
  let body: React.ReactNode = null;
  switch (id) {
    case "welcome":
      body = (
        <>
          <p>{t.welcomeText}</p>
          <button className="btn btn-primary" onClick={() => onGo("about")}>
            {t.start}
          </button>
        </>
      );
      break;
    case "about":
      body = (
        <>
          <p className="w-role">{c.hero.role}</p>
          <p>{c.hero.description}</p>
          <p className="w-muted">{c.hero.location}</p>
        </>
      );
      break;
    case "tech":
      body = (
        <ul className="w-chips">
          {skillRows.flat().map((s) => (
            <li key={s.name}>{s.name}</li>
          ))}
        </ul>
      );
      break;
    case "exp":
      body = (
        <ul className="w-list">
          {c.experience.items.slice(0, 5).map((e) => (
            <li key={e.company + e.period}>
              <strong>{e.company}</strong>
              <span>{e.position}</span>
              <small>{e.period}</small>
            </li>
          ))}
        </ul>
      );
      break;
    case "edu":
      body = (
        <>
          <ul className="w-list">
            {c.education.degrees.map((d) => (
              <li key={d.title}>
                <strong>{d.title}</strong>
                <span>{d.school}</span>
                <small>{d.status}</small>
              </li>
            ))}
          </ul>
          <p className="w-muted">{c.education.languages}</p>
        </>
      );
      break;
    case "projects":
      body = (
        <ul className="w-list">
          {c.projects.items.slice(0, 5).map((p) => (
            <li key={p.title}>
              <strong>
                <a href={p.link.href} target="_blank" rel="noopener noreferrer">
                  {p.title} ↗
                </a>
              </strong>
              <span>{p.description}</span>
              <small>{p.technologies.slice(0, 5).join(" · ")}</small>
            </li>
          ))}
        </ul>
      );
      break;
    case "contact":
      body = (
        <ul className="w-links">
          <li>
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </li>
          <li>
            <a href={`mailto:${site.email}`}>E-mail</a>
          </li>
          <li>
            <a href={site.social.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={site.social.discord} target="_blank" rel="noopener noreferrer">
              Discord
            </a>
          </li>
        </ul>
      );
      break;
  }
  return (
    <aside className="w-panel" role="dialog" aria-label={t.stops[id]}>
      <button className="w-close" onClick={onClose} aria-label={t.close}>
        ×
      </button>
      <h2>{id === "welcome" ? t.welcomeTitle : t.stops[id]}</h2>
      {body}
      {id === "contact" || id === "projects" ? null : <span className="w-sp" />}
      <a className="w-classic-link" href={home}>
        ← {t.classic}
      </a>
    </aside>
  );
}

/* ───────── componente principal ───────── */

const INTRO_SECONDS = 9;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function World({ lang }: { lang: Lang }) {
  const t = worldText[lang];
  const home = lang === "pt" ? "/" : "/en";
  const other = lang === "pt" ? "/en/3d" : "/3d";
  const [ok, setOk] = useState<boolean | null>(null);
  const [mobile, setMobile] = useState(false);
  const [touch, setTouch] = useState(false);
  const [selected, setSelected] = useState<StopId | null>(null);
  const [intro, setIntro] = useState(true);
  const introT = useRef(0);
  const goal = useRef<CamGoal>(null);
  const { progress, active } = useProgress();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOk(hasWebGL());
    setMobile(window.matchMedia("(max-width: 800px)").matches);
    setTouch(window.matchMedia("(hover: none)").matches);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      introT.current = 1;
      setIntro(false);
    }
  }, []);

  useEffect(() => {
    if (!active && progress >= 100) {
      const id = setTimeout(() => setReady(true), 250);
      return () => clearTimeout(id);
    }
  }, [active, progress]);

  const skipIntro = useCallback(() => {
    introT.current = 1;
    setIntro(false);
  }, []);

  const raf = useRef<number>(0);
  useEffect(() => {
    if (!ready || !intro) return;
    let last = performance.now();
    const step = (now: number) => {
      introT.current += Math.max(0, now - last) / 1000 / INTRO_SECONDS;
      last = now;
      if (introT.current >= 1) {
        setIntro(false);
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [ready, intro]);

  // abre o painel de boas-vindas quando o barco atraca
  const welcomed = useRef(false);
  useEffect(() => {
    if (!intro && ready && !welcomed.current) {
      welcomed.current = true;
      setSelected("welcome");
    }
  }, [intro, ready]);

  const select = useCallback(
    (id: StopId | null) => {
      setSelected(id);
      if (!id) return;
      const s = spots.find((x) => x.id === id)!;
      const { x, z } = hexToWorld(s.q, s.r);
      const target = new THREE.Vector3(x, 0.4, z);
      if (!mobile) target.x += 1.1; // deixa espaço para o painel
      else target.z += 0.9;
      goal.current = { target, dist: mobile ? 9 : 7.5 };
      if (intro) skipIntro();
    },
    [mobile, intro, skipIntro],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (ok === false) {
    return (
      <div className="world-boot world-fallback">
        <p>{t.noWebgl}</p>
        <a className="btn btn-primary" href={home}>
          {t.classic}
        </a>
      </div>
    );
  }

  return (
    <div className="world">
      {ok && (
        <Canvas
          flat
          shadows
          dpr={[1, mobile ? 1.5 : 1.75]}
          camera={{ position: [-13, 2.2, 3], fov: 42, near: 0.1, far: 120 }}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          onPointerMissed={() => setSelected(null)}
        >
          <color attach="background" args={["#bfe3f5"]} />
          <Suspense fallback={null}>
            <Scene
              lang={lang}
              selected={selected}
              onSelect={select}
              introT={introT}
              intro={intro && ready}
              goal={goal}
              mobile={mobile}
            />
          </Suspense>
        </Canvas>
      )}

      <header className="w-top">
        <a className="w-btn" href={home}>
          ← {t.classic}
        </a>
        <div className="w-top-right">
          {intro && ready && (
            <button className="w-btn" onClick={skipIntro}>
              {t.skip}
            </button>
          )}
          <a className="w-btn" href={other} hrefLang={lang === "pt" ? "en" : "pt-BR"}>
            {lang === "pt" ? "EN" : "PT"}
          </a>
        </div>
      </header>

      {!intro && (
        <nav className="w-stops" aria-label={t.stopsLabel}>
          {spots.map((s) => (
            <button key={s.id} className={selected === s.id ? "on" : ""} onClick={() => select(s.id)}>
              {t.stops[s.id]}
            </button>
          ))}
        </nav>
      )}

      {!intro && !selected && <p className="w-hint">{touch ? t.hintTouch : t.hint}</p>}

      {selected && !intro && <Panel lang={lang} id={selected} onClose={() => setSelected(null)} onGo={select} />}

      {!ready && (
        <div className="world-boot">
          <div className="w-spin" />
          <p>
            {t.loading} {Math.round(progress)}%
          </p>
        </div>
      )}
    </div>
  );
}
