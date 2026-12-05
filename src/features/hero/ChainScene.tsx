"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  Color,
  MathUtils,
  Quaternion,
  Vector3,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
} from "three";

/**
 * "The causal chain": four linked nodes, line a at the top down to the underlying cause on line
 * d. Starting from the underlying cause, each node and link lights in turn, slowly, then the
 * chain dims and begins again. Calm on purpose: the subject is death. Decorative only
 * (aria-hidden); the hero copy carries the meaning.
 */

const PERIOD = 11; // seconds per full cycle
const NODES: readonly [number, number, number][] = [
  [-1.25, 1.65, 0],
  [-0.42, 0.55, 0.25],
  [0.42, -0.55, 0],
  [1.25, -1.65, 0.25],
];

function css(name: string, fallback: string): Color {
  if (typeof window === "undefined") return new Color(fallback);
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? new Color(`rgb(${v.split(/\s+/).join(",")})`) : new Color(fallback);
}

/** 0..1 brightness of chain position `i` (0 = line a, 3 = line d) at time `t`. */
function litAt(i: number, t: number): number {
  const p = (t % PERIOD) / PERIOD;
  // The underlying cause (i = 3) lights first, then each line above it.
  const start = 0.06 + (3 - i) * 0.13;
  const rise = MathUtils.smoothstep(p, start, start + 0.1);
  const fall = 1 - MathUtils.smoothstep(p, 0.84, 0.98);
  return rise * fall;
}

interface LinkGeo {
  position: Vector3;
  quaternion: Quaternion;
  length: number;
}

function buildLinks(): LinkGeo[] {
  const up = new Vector3(0, 1, 0);
  const links: LinkGeo[] = [];
  for (let i = 0; i < NODES.length - 1; i++) {
    const a = new Vector3(...(NODES[i] ?? [0, 0, 0]));
    const b = new Vector3(...(NODES[i + 1] ?? [0, 0, 0]));
    const dir = b.clone().sub(a);
    links.push({
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new Quaternion().setFromUnitVectors(up, dir.clone().normalize()),
      length: dir.length(),
    });
  }
  return links;
}

function Chain({ animate }: { animate: boolean }) {
  const links = useMemo(() => buildLinks(), []);
  const palette = useMemo(
    () => ({
      dim: css("--c-navy", "#2a1e42"),
      violet: css("--c-electric", "#7054c8"),
      sun: css("--c-sun", "#c9a227"),
      slate: css("--c-pop", "#4a5568"),
    }),
    [],
  );
  const group = useRef<Group>(null);
  const nodes = useRef<(Mesh | null)[]>([]);
  const halos = useRef<(Mesh | null)[]>([]);
  const rods = useRef<(Mesh | null)[]>([]);
  const tmp = useMemo(() => new Color(), []);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    NODES.forEach((_, i) => {
      const k = animate ? litAt(i, t) : 1;
      const lit = i === NODES.length - 1 ? palette.sun : palette.violet;
      const node = nodes.current[i];
      if (node) {
        const m = node.material as MeshStandardMaterial;
        m.color.copy(tmp.lerpColors(palette.dim, lit, 0.25 + 0.75 * k));
        m.emissive.copy(lit);
        m.emissiveIntensity = 0.15 + 0.85 * k;
        const s = 1 + 0.05 * k;
        node.scale.setScalar(s);
      }
      const halo = halos.current[i];
      if (halo) {
        (halo.material as MeshBasicMaterial).opacity = 0.05 + 0.22 * k;
        halo.scale.setScalar(1 + 0.25 * k);
      }
    });
    links.forEach((_, i) => {
      // A link glows once the node below it (its cause) has lit.
      const k = animate ? litAt(i + 1, t - 0.6) : 1;
      const rod = rods.current[i];
      if (rod) {
        const m = rod.material as MeshStandardMaterial;
        m.emissiveIntensity = 0.1 + 0.7 * k;
      }
    });
    if (group.current && animate) {
      group.current.rotation.y = MathUtils.lerp(group.current.rotation.y, pointer.x * 0.2, 0.03);
      group.current.rotation.x = MathUtils.lerp(group.current.rotation.x, -pointer.y * 0.12, 0.03);
      group.current.position.y = Math.sin(t * 0.35) * 0.06;
    }
  });

  return (
    <group ref={group} rotation={[0, 0, 0]}>
      {links.map((link, i) => (
        <group key={`link-${i}`} position={link.position} quaternion={link.quaternion}>
          <mesh
            ref={(el: Mesh | null) => {
              rods.current[i] = el;
            }}
          >
            <cylinderGeometry args={[0.07, 0.07, link.length - 0.7, 16]} />
            <meshStandardMaterial
              color={palette.violet}
              emissive={palette.violet}
              emissiveIntensity={0.3}
              roughness={0.35}
            />
          </mesh>
          {/* A chain link around the rod; the middle one is slate for a quiet accent. */}
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.2, 0.045, 12, 40]} />
            <meshStandardMaterial
              color={i === 1 ? palette.slate : palette.dim}
              roughness={0.4}
              metalness={0.3}
            />
          </mesh>
        </group>
      ))}
      {NODES.map((pos, i) => (
        <group key={`node-${i}`} position={pos}>
          <mesh
            ref={(el: Mesh | null) => {
              nodes.current[i] = el;
            }}
          >
            <sphereGeometry args={[i === NODES.length - 1 ? 0.42 : 0.34, 40, 40]} />
            <meshStandardMaterial roughness={0.3} metalness={0.1} />
          </mesh>
          <mesh
            ref={(el: Mesh | null) => {
              halos.current[i] = el;
            }}
          >
            <sphereGeometry args={[i === NODES.length - 1 ? 0.7 : 0.58, 32, 32]} />
            <meshBasicMaterial
              color={i === NODES.length - 1 ? palette.sun : palette.violet}
              transparent
              opacity={0.1}
              depthWrite={false}
              blending={AdditiveBlending}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function ChainScene({ animate }: { animate: boolean }) {
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      frameloop={animate ? "always" : "demand"}
      camera={{ position: [0, 0, 6.6], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={1.3} />
      <directionalLight position={[-4, -2, 3]} intensity={0.35} color="#c8b8f0" />
      <Chain animate={animate} />
    </Canvas>
  );
}
