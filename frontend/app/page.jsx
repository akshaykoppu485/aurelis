"use client";
import { useState, Suspense, useEffect, useRef } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
const units = [
  {
    name: "A · The Corner",
    area: 1840,
    beds: 3,
    baths: 3,
    balconies: 2,
    available: true,
  },
  {
    name: "B · The Vista",
    area: 1420,
    beds: 2,
    baths: 2,
    balconies: 1,
    available: true,
  },
  {
    name: "C · The Garden",
    area: 1420,
    beds: 2,
    baths: 2,
    balconies: 1,
    available: false,
  },
  {
    name: "D · The Signature",
    area: 1840,
    beds: 3,
    baths: 3,
    balconies: 2,
    available: true,
  },
];
function Box({ p, s, c, onClick, onPointerOver, onPointerOut }) {
  return (
    <mesh
      position={p}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      castShadow
      receiveShadow
    >
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={0.55} />
    </mesh>
  );
}
function Building({ level, setLevel, tower, setTower, light, hover, H }) {
  const night = light === "Night",
    sunset = light === "Sunset";
  const stone = "#e8dfcb",
    bronze = "#9b8055";
  function Tree({ x, z, i = 0 }) {
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.16, 1.7, 8]} />
          <meshStandardMaterial color="#796044" />
        </mesh>
        {[0, 1, 2].map((k) => (
          <mesh
            key={k}
            position={[
              Math.sin(k * 2) * 0.38,
              1.65 + k * 0.25,
              Math.cos(k * 2) * 0.35,
            ]}
            castShadow
          >
            <icosahedronGeometry args={[0.72 - k * 0.08, 1]} />
            <meshStandardMaterial
              color={["#385a3b", "#53734b", "#71864e"][(i + k) % 3]}
            />
          </mesh>
        ))}
      </group>
    );
  }
  return (
    <>
      <hemisphereLight
        args={[night ? "#7798c9" : "#e7f5ff", "#75634c", night ? 0.65 : 1.8]}
      />
      <directionalLight
        position={sunset ? [-16, 9, 12] : [12, 24, 15]}
        intensity={night ? 0.55 : 3.1}
        color={sunset ? "#ffb174" : "#fff3dc"}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-normalBias={0.04}
      />
      <Box
        p={[0, -0.65, 0]}
        s={[100, 0.5, 100]}
        c={night ? "#29343c" : "#b0b9a7"}
      />
      <Box p={[0, -0.24, 0]} s={[34, 0.55, 25]} c="#536c48" />
      <Box p={[0, 0.08, 0]} s={[25, 0.22, 15]} c={stone} />
      <Box p={[0, 0.22, 0]} s={[21, 0.25, 10]} c="#b5a58c" />
      {[-6, 6].map((x, t) => (
        <group key={t} position={[x, 0, t === 0 ? -1 : 1]}>
          <Box p={[0, 0.75, 0]} s={[7, 1.1, 6.5]} c="#b3a48b" />
          <Box p={[0, 0.85, 3.28]} s={[3.4, 1.15, 0.08]} c="#324c50" />
          <Box p={[0, 1.43, 3.55]} s={[4.8, 0.15, 1.5]} c={bronze} />
          {Array.from({ length: 20 }, (_, i) => {
            const y = 1.65 + i * 0.72,
              active = level === i + 1 && tower === t,
              hot = hover?.level === i + 1 && hover?.tower === t,
              selected = active || hot;
            const pick = (e) => {
              e.stopPropagation();
              setLevel(i + 1);
              setTower(t);
            };
            return (
              <group
                key={i}
                onClick={pick}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  H({ level: i + 1, tower: t });
                  document.body.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  H(null);
                  document.body.style.cursor = "";
                }}
              >
                <mesh position={[0, y, 0]} castShadow receiveShadow>
                  <boxGeometry args={[5.45, 0.62, 5.05]} />
                  <meshPhysicalMaterial
                    color={selected ? "#d9a74f" : night ? "#273f58" : "#638b98"}
                    metalness={0.48}
                    roughness={0.23}
                    clearcoat={0.8}
                    emissive={
                      selected ? "#bd791c" : night ? "#182c42" : "#000000"
                    }
                    emissiveIntensity={selected ? 0.5 : 0.15}
                  />
                </mesh>
                <Box
                  p={[0, y - 0.34, 0]}
                  s={[6.45, 0.12, 6.05]}
                  c={selected ? "#ffda83" : stone}
                />
                {[0, 1, 2, 3].map((side) => (
                  <group key={side} rotation={[0, (side * Math.PI) / 2, 0]}>
                    <mesh position={[0, y - 0.12, side % 2 ? 3.15 : 2.95]}>
                      <boxGeometry args={[side % 2 ? 5.9 : 6.3, 0.32, 0.045]} />
                      <meshPhysicalMaterial
                        color={selected ? "#eac479" : "#a4c6cc"}
                        transparent
                        opacity={0.55}
                        roughness={0.18}
                        metalness={0.2}
                      />
                    </mesh>
                    {[-2.2, 0, 2.2].map((a, j) => (
                      <Box
                        key={j}
                        p={[a, y, side % 2 ? 2.76 : 2.56]}
                        s={[0.065, 0.62, 0.07]}
                        c={bronze}
                      />
                    ))}
                    {night && (i + side + t) % 3 === 0 && (
                      <mesh position={[1.1, y, side % 2 ? 2.74 : 2.54]}>
                        <planeGeometry args={[0.85, 0.43]} />
                        <meshStandardMaterial
                          color="#ffe1a1"
                          emissive="#ffba61"
                          emissiveIntensity={1.5}
                        />
                      </mesh>
                    )}
                  </group>
                ))}
              </group>
            );
          })}
          {[-2.8, 2.8].map((a) => (
            <Box key={a} p={[a, 8.5, 2.62]} s={[0.18, 14.8, 0.25]} c={bronze} />
          ))}
          <Box p={[0, 15.85, 0]} s={[6.6, 0.25, 6.2]} c={stone} />
          <Box p={[0, 16.1, 0]} s={[5.8, 0.25, 5.4]} c="#55734b" />
          <Box p={[0, 16.65, -0.8]} s={[3.4, 1, 2.3]} c="#a89c85" />
          {[-2, 2].map((a) => (
            <Box key={a} p={[a, 16.5, 1.7]} s={[1.1, 0.55, 1.1]} c="#476441" />
          ))}
          <Box p={[0, 17.25, -0.8]} s={[4, 0.16, 2.9]} c={bronze} />
        </group>
      ))}
      <Box p={[0, 0.12, 8.6]} s={[13, 0.22, 5.7]} c="#ded3bb" />
      <mesh position={[0, 0.26, 8.6]} receiveShadow>
        <boxGeometry args={[10.5, 0.12, 3.8]} />
        <meshPhysicalMaterial
          color="#359da9"
          roughness={0.12}
          metalness={0.25}
          clearcoat={1}
        />
      </mesh>
      {[-1, 1].map((sign) => (
        <group key={sign}>
          {Array.from({ length: 5 }, (_, i) => (
            <group key={i} position={[sign * (7.5 + i * 0.95), 0.22, 8.5]}>
              <Box p={[0, 0.15, 0]} s={[0.65, 0.22, 1.65]} c="#b18b57" />
              <Box p={[0, 0.29, 0]} s={[0.56, 0.13, 1.5]} c="#f5ead5" />
            </group>
          ))}
        </group>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <Tree key={i} x={-15 + i * 2.7} z={-10} i={i} />
      ))}
      {[-14, 14].map((x) => (
        <group key={x}>
          {[-6, -1, 4, 9].map((z, i) => (
            <Tree key={z} x={x} z={z} i={i} />
          ))}
        </group>
      ))}
      {[-10, 10].map((x) => (
        <group key={x}>
          <Box p={[x, 0.12, 4.8]} s={[4, 0.25, 1.6]} c="#8b9770" />
          <Box p={[x, 0.3, 4.8]} s={[3.6, 0.35, 1.2]} c="#4a7047" />
        </group>
      ))}
      <Box p={[0, 0.13, 5.3]} s={[2.4, 0.12, 4]} c={stone} />
      {[-1, 1].map((a) => (
        <group key={a} position={[a * 2, 0, 5]}>
          <Box p={[0, 0.6, 0]} s={[0.12, 1.2, 0.12]} c={bronze} />
          <mesh position={[0, 1.25, 0]}>
            <sphereGeometry args={[0.14, 12, 8]} />
            <meshStandardMaterial
              color="#fff0c2"
              emissive="#ffce80"
              emissiveIntensity={night ? 3 : 0.3}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}
function CameraRig({ spin, view, reset }) {
  const ref = useRef();
  const { camera } = useThree();
  const moving = useRef(false);
  useEffect(() => {
    moving.current = true;
  }, [view, reset]);
  useFrame((_, dt) => {
    if (!moving.current || !ref.current) return;
    const dest =
      view === "Front"
        ? [0, 13, 42]
        : view === "Aerial"
          ? [26, 38, 26]
          : view === "Garden"
            ? [19, 7, 30]
            : view === "Entrance"
              ? [0, 5, 27]
              : [30, 23, 35];
    const k = 1 - Math.exp(-5 * dt);
    camera.position.x += (dest[0] - camera.position.x) * k;
    camera.position.y += (dest[1] - camera.position.y) * k;
    camera.position.z += (dest[2] - camera.position.z) * k;
    ref.current.update();
    if (
      camera.position.distanceTo({ x: dest[0], y: dest[1], z: dest[2] }) < 0.1
    )
      moving.current = false;
  });
  return (
    <OrbitControls
      ref={ref}
      target={[0, 8, 0]}
      autoRotate={spin}
      autoRotateSpeed={0.65}
      enableDamping
      minDistance={15}
      maxDistance={65}
      maxPolarAngle={Math.PI / 2.05}
      onStart={() => {
        moving.current = false;
      }}
    />
  );
}
function Room({ room }) {
  return (
    <>
      <ambientLight intensity={1.8} />
      <directionalLight position={[2, 3, 2]} intensity={2} />
      <Box p={[0, -0.1, 0]} s={[10, 0.2, 8]} c="#b6a28b" />
      <Box p={[0, 3.1, 0]} s={[10, 0.2, 8]} c="#f3eee5" />
      <Box p={[-5, 1.5, 0]} s={[0.2, 3, 8]} c="#e4d9c7" />
      <Box p={[5, 1.5, 0]} s={[0.2, 3, 8]} c="#ded3c1" />
      <Box p={[0, 1.5, -4]} s={[10, 3, 0.2]} c="#b4d4dc" />
      <Box p={[0, 1.5, 4]} s={[10, 3, 0.2]} c="#e8dfd2" />
      {room === "Bedroom" ? (
        <>
          <Box p={[0, 0.45, -2]} s={[2.5, 0.9, 3]} c="#d8c4ac" />
          <Box p={[0, 1, -3.5]} s={[2.7, 1.6, 0.2]} c="#806a55" />
          <Box p={[0, 0.95, -2.9]} s={[2, 0.2, 0.7]} c="#fff7e9" />
        </>
      ) : (
        <>
          <Box p={[-3, 0.5, -1]} s={[1.3, 1, 3.5]} c="#d6c5ae" />
          <Box p={[-3.55, 1, -1]} s={[0.3, 1, 3.5]} c="#b5a18a" />
          <Box p={[-1, 0.35, -1]} s={[1.5, 0.7, 2]} c="#806b54" />
          <Box p={[3, 0.55, -2.8]} s={[3, 1.1, 1.2]} c="#a18e76" />
          <Box p={[3, 1.15, -2.8]} s={[3.2, 0.12, 1.4]} c="#f8f1e5" />
        </>
      )}
      <Box p={[0, 0.02, 0]} s={[4, 0.04, 3]} c="#c8bba9" />
      {[-3, -1, 1, 3].map((x) => (
        <group key={x}>
          <Box p={[x, 1.5, -3.85]} s={[0.07, 3, 0.1]} c="#8c795d" />
          <Box p={[x, 2.93, 0]} s={[0.12, 0.08, 7.6]} c="#d0b994" />
        </group>
      ))}
      <Box p={[0, 2.8, 0]} s={[2, 0.06, 0.8]} c="#fff4ce" />
      <Box p={[4.7, 1.1, 2]} s={[0.35, 2.2, 2.5]} c="#9a795a" />
      {room === "Bedroom" ? (
        <>
          {[-1.8, 1.8].map((x) => (
            <group key={x}>
              <Box p={[x, 0.35, -2.8]} s={[0.65, 0.7, 0.65]} c="#917353" />
              <Box p={[x, 0.95, -2.8]} s={[0.35, 0.45, 0.35]} c="#f5dfb5" />
            </group>
          ))}
        </>
      ) : (
        <>
          <Box p={[-2.4, 0.95, -1.8]} s={[0.5, 0.25, 0.65]} c="#b49a73" />
          <Box p={[-2.4, 0.95, -0.4]} s={[0.5, 0.25, 0.65]} c="#e8d8bb" />
          <Box p={[4, 1.1, -0.4]} s={[0.8, 2.2, 1.1]} c="#a58b6d" />
        </>
      )}
    </>
  );
}
function LookAround() {
  const { camera, gl } = useThree();
  useEffect(() => {
    let yaw = 0,
      pitch = 0,
      last = null;
    const el = gl.domElement;
    camera.rotation.order = "YXZ";
    camera.rotation.set(0, 0, 0);
    const down = (e) => {
      last = [e.clientX, e.clientY];
      el.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!last) return;
      yaw -= (e.clientX - last[0]) * 0.005;
      pitch = Math.max(
        -1.45,
        Math.min(1.45, pitch - (e.clientY - last[1]) * 0.005),
      );
      camera.rotation.set(pitch, yaw, 0);
      last = [e.clientX, e.clientY];
    };
    const up = () => {
      last = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [camera, gl]);
  return null;
}
function ApartmentPlan({ unit }) {
  const three = unit.beds === 3;
  const rooms = [
    ["Primary bedroom", 20, 20, 160, 125],
    ["Bath 1", 180, 20, 75, 65],
    ["Bedroom 2", 255, 20, 145, 125],
    ["Bath 2", 180, 85, 75, 60],
    ["Living / Dining", 20, 145, 235, 155],
    ["Kitchen", 255, 145, 145, 75],
    ...(three
      ? [
          ["Bedroom 3", 255, 220, 145, 80],
          ["Bath 3", 400, 220, 75, 80],
          ["Balcony 2", 400, 20, 75, 125],
        ]
      : [["Utility", 255, 220, 145, 80]]),
    ["Balcony", 20, 300, 235, 45],
  ];
  return (
    <svg
      className="blueprint"
      viewBox="0 0 500 370"
      role="img"
      aria-label="Conceptual furnished apartment floor plan"
    >
      {" "}
      <rect width="500" height="370" fill="#eae2d2" />
      {rooms.map(([name, x, y, w, h]) => (
        <g key={name}>
          <rect
            x={x}
            y={y}
            width={w}
            height={h}
            fill={name.includes("Balcony") ? "#b9c6ad" : "#f8f3e9"}
            stroke="#34443b"
            strokeWidth="4"
          />
          {name.includes("bedroom") || name.includes("Bedroom") ? (
            <>
              <rect
                x={x + 12}
                y={y + 10}
                width={Math.min(75, w - 24)}
                height={Math.min(48, h - 20)}
                rx="3"
                fill="#b9a58b"
              />
              <rect x={x + 16} y={y + 14} width="24" height="13" fill="#fff" />
            </>
          ) : name.includes("Living") ? (
            <>
              <rect
                x={x + 15}
                y={y + 15}
                width="100"
                height="28"
                rx="5"
                fill="#b9a58b"
              />
              <rect
                x={x + 40}
                y={y + 55}
                width="65"
                height="30"
                rx="8"
                fill="#a28a6c"
              />
            </>
          ) : name.includes("Kitchen") ? (
            <rect
              x={x + 8}
              y={y + 8}
              width={w - 16}
              height="18"
              fill="#b9a58b"
            />
          ) : null}
          <text
            x={x + w / 2}
            y={y + h - 9}
            textAnchor="middle"
            fontSize="10"
            fill="#25372c"
          >
            {name}
          </text>
        </g>
      ))}
      <text x="420" y="350" fontSize="11" fill="#34443b">
        N ↑
      </text>
    </svg>
  );
}
export default function Page() {
  const [level, L] = useState(10),
    [tower, T] = useState(0),
    [light, S] = useState("Day"),
    [step, V] = useState("building"),
    [unit, U] = useState(0),
    [room, R] = useState("Living + Kitchen"),
    [booking, B] = useState(false),
    [status, Q] = useState("");
  const [receipt, Receipt] = useState(null);
  const [hover, H] = useState(null),
    [spin, Spin] = useState(false),
    [view, View] = useState("Perspective"),
    [reset, Reset] = useState(0),
    [filter, Filter] = useState(false);
  const stageRef = useRef(null);
  const a = units[unit];
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") B(false);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.cursor = "";
    };
  }, []);
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stageRef.current.requestFullscreen();
    } catch {}
  }
  async function submit(e) {
    e.preventDefault();
    Q("Sending…");
    try {
      const data = Object.fromEntries(new FormData(e.currentTarget));
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/book`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...data,
            property: `Tower ${tower + 1}, Level ${level}, ${a.name}`,
          }),
        },
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw Error(
          typeof err.error === "string"
            ? err.error
            : `Request failed (${res.status})`,
        );
      }
      const result = await res.json();
      Receipt({
        ...data,
        ...result,
        property: `Tower ${tower + 1}, Level ${level}, ${a.name}`,
      });
      Q("");
    } catch (error) {
      Q(
        error.message === "Failed to fetch"
          ? "Cannot reach booking server. Check the connection."
          : error.message || "Unable to send. Please try again later.",
      );
    }
  }
  return (
    <main>
      <header>
        <div className="brand">
          AURELIS<small>THE RESIDENCES</small>
        </div>
        <nav>
          <button onClick={() => V("about")}>About</button>
          <button
            onClick={() => {
              Receipt(null);
              Q("");
              B(true);
            }}
          >
            Contact
          </button>
          <button
            className="gold"
            onClick={() => {
              Receipt(null);
              Q("");
              B(true);
            }}
          >
            Book a viewing ↗
          </button>
        </nav>
      </header>
      <section className="stage" ref={stageRef}>
        {step === "building" || step === "tour" ? (
          <Canvas
            key={step === "tour" ? `tour-${reset}` : step}
            shadows
            dpr={[1, 1.5]}
            camera={{
              position: step === "tour" ? [0, 1.6, 0.1] : [30, 23, 35],
              fov: step === "tour" ? 85 : 42,
            }}
          >
            <color
              attach="background"
              args={[
                step === "tour"
                  ? "#e5d9c8"
                  : light === "Night"
                    ? "#101c30"
                    : light === "Sunset"
                      ? "#c98d73"
                      : "#b9d0db",
              ]}
            />
            <Suspense fallback={null}>
              {step === "building" ? (
                <>
                  <Building
                    level={level}
                    setLevel={L}
                    tower={tower}
                    setTower={T}
                    light={light}
                    hover={hover}
                    H={H}
                  />
                  <CameraRig spin={spin} view={view} reset={reset} />
                </>
              ) : (
                <>
                  <Room room={room} />
                  <LookAround />
                </>
              )}
            </Suspense>
          </Canvas>
        ) : (
          <div className="content">
            {step === "floor" ? (
              <>
                <p className="eyebrow">
                  TOWER {tower + 1} / LEVEL {level}
                </p>
                <h1>Find your residence.</h1>
                <label className="filter">
                  <input
                    type="checkbox"
                    checked={filter}
                    onChange={(e) => {
                      Filter(e.target.checked);
                      if (e.target.checked && !a.available) U(0);
                    }}
                  />{" "}
                  Available residences only
                </label>
                <div className="floor">
                  {units.map((u, i) => (
                    <button
                      disabled={filter && !u.available}
                      key={i}
                      className={"unit " + (unit === i ? "selected" : "")}
                      onMouseEnter={() => U(i)}
                      onFocus={() => U(i)}
                      onClick={() => U(i)}
                    >
                      <span className="unit-mark">0{i + 1}</span>
                      {u.name}
                      <small>
                        {u.area} sq ft ·{" "}
                        {u.available ? "Available" : "Reserved"}
                      </small>
                    </button>
                  ))}
                  <span className="core">LIFT / LOBBY · N ↑</span>
                </div>
                <h2>{a.name}</h2>
                <div className="metrics">
                  {[
                    [a.area, "SQ FT"],
                    [a.beds, "BEDROOMS"],
                    [a.baths, "BATHROOMS"],
                    [a.balconies, "BALCONIES"],
                  ].map(([v, k]) => (
                    <div key={k}>
                      <strong>{v}</strong>
                      <small>{k}</small>
                    </div>
                  ))}
                </div>
                <p className="availability">
                  {a.available ? "● Available" : "● Reserved"}
                </p>
                <button className="gold" onClick={() => V("plan")}>
                  Open apartment plan
                </button>
              </>
            ) : step === "plan" ? (
              <>
                <p className="eyebrow">
                  LEVEL {level} / {a.name}
                </p>
                <h1>Your private sanctuary.</h1>
                <ApartmentPlan unit={a} />
                <p className="note">Conceptual layout · Not to scale</p>
                <p>
                  {a.area} sq ft · {a.beds} beds · {a.baths} baths ·{" "}
                  {a.balconies} balconies
                </p>
                <button
                  className="gold"
                  disabled={!a.available}
                  onClick={() => {
                    Receipt(null);
                    Q("");
                    B(true);
                  }}
                >
                  Book a viewing
                </button>{" "}
                <button onClick={() => V("tour")}>Explore 360° tour →</button>
              </>
            ) : (
              <>
                <p className="eyebrow">THE ART OF LIVING</p>
                <h1>Above the ordinary.</h1>
                <p>
                  Two towers. Twenty levels. A collection of thoughtfully
                  designed residences surrounded by gardens and open skies.
                </p>
                <button className="gold" onClick={() => V("building")}>
                  Explore residences
                </button>
              </>
            )}
          </div>
        )}
        {step === "building" && (
          <>
            <div className="intro">
              <p className="eyebrow">AN EXTRAORDINARY ADDRESS</p>
              <h1>
                Life, <em>elevated.</em>
              </h1>
              <p>Extraordinary perspectives. Exceptional living.</p>
              <div className="hero-facts">
                <span>
                  <b>02</b> TOWERS
                </span>
                <span>
                  <b>20</b> LEVELS
                </span>
                <span>
                  <b>160</b> RESIDENCES
                </span>
              </div>
            </div>
            <aside>
              <p className="eyebrow">EXPLORE THE TOWERS</p>
              <h2>Find your view.</h2>
              <div className="tabs">
                {[0, 1].map((t) => (
                  <button
                    className={tower === t ? "active" : ""}
                    key={t}
                    onClick={() => T(t)}
                  >
                    Tower {t + 1}
                  </button>
                ))}
              </div>
              <div className="level-title">
                <button
                  aria-label="Previous floor"
                  onClick={() => L(Math.max(1, level - 1))}
                >
                  −
                </button>
                <strong>Level {level}</strong>
                <button
                  aria-label="Next floor"
                  onClick={() => L(Math.min(20, level + 1))}
                >
                  +
                </button>
              </div>
              <div className="level-grid">
                {Array.from({ length: 20 }, (_, i) => 20 - i).map((n) => (
                  <button
                    key={n}
                    className={level === n ? "active" : ""}
                    onClick={() => L(n)}
                  >
                    {String(n).padStart(2, "0")}
                  </button>
                ))}
              </div>
              <label className="range-label">
                Floor level
                <input
                  aria-label="Floor level"
                  type="range"
                  min="1"
                  max="20"
                  value={level}
                  onChange={(e) => L(+e.target.value)}
                />
              </label>
              <button className="gold" onClick={() => V("floor")}>
                View floor plan →
              </button>
            </aside>
            <div className="scene-tools">
              <span>
                {hover
                  ? `Tower ${hover.tower + 1} · Level ${hover.level}`
                  : "Drag to orbit · Scroll to zoom"}
              </span>
              <div>
                {["Perspective", "Front", "Aerial", "Garden", "Entrance"].map(
                  (v) => (
                    <button
                      key={v}
                      className={view === v ? "active" : ""}
                      onClick={() => {
                        View(v);
                        Reset((x) => x + 1);
                      }}
                    >
                      {v}
                    </button>
                  ),
                )}
              </div>
              <div>
                <button onClick={() => Spin(!spin)}>
                  {spin ? "Pause rotation" : "Auto rotate"}
                </button>
                <button onClick={() => Reset((x) => x + 1)}>Reset</button>
                <button onClick={fullscreen}>Fullscreen</button>
              </div>
            </div>
            <div className="lighting">
              {["Day", "Sunset", "Night"].map((l) => (
                <button
                  key={l}
                  className={light === l ? "active" : ""}
                  onClick={() => S(l)}
                >
                  {l}
                </button>
              ))}
            </div>
          </>
        )}
        {step === "tour" && (
          <div className="lighting">
            {["Living + Kitchen", "Bedroom"].map((r) => (
              <button
                key={r}
                className={r === room ? "active" : ""}
                onClick={() => R(r)}
              >
                {r}
              </button>
            ))}
            <button onClick={() => Reset((x) => x + 1)}>Reset view</button>
            <button onClick={fullscreen}>Fullscreen</button>
            <span>Drag to look around</span>
          </div>
        )}
      </section>
      <footer>
        {[
          ["building", "01 Building"],
          ["floor", "02 Floor"],
          ["plan", "03 Apartment"],
          ["tour", "04 Virtual tour"],
        ].map(([k, n]) => (
          <button
            key={k}
            className={step === k ? "active" : ""}
            onClick={() => V(k)}
          >
            {n}
          </button>
        ))}
      </footer>
      {booking && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Book a viewing"
          onClick={() => B(false)}
        >
          <form onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <button type="button" className="close" onClick={() => B(false)}>
              ×
            </button>
            {receipt ? (
              <div className="receipt">
                <div className="receipt-check">✓</div>
                <p className="eyebrow">REQUEST RECEIVED</p>
                <h2>Your private viewing awaits.</h2>
                <p>Reference: {receipt.reference}</p>
                <p>{receipt.property}</p>
                <p>Preferred date: {receipt.date}</p>
                <p className="pending">Awaiting confirmation</p>
                <p>
                  {receipt.confirmationSent
                    ? "An acknowledgement email has been sent."
                    : "Our team will contact you to confirm availability."}
                </p>
                <button type="button" className="gold" onClick={() => B(false)}>
                  Continue exploring
                </button>
              </div>
            ) : (
              <>
                <p className="eyebrow">BY APPOINTMENT</p>
                <h2>Experience AURELIS.</h2>
                <p className="booking-property">
                  Tower {tower + 1} · Level {level} · {a.name}
                </p>
                {[
                  ["name", "Full name", "text"],
                  ["email", "Email", "email"],
                  ["phone", "Phone", "tel"],
                  ["date", "Preferred date", "date"],
                ].map(([n, l, t]) => (
                  <label key={n}>
                    {l}
                    <input
                      name={n}
                      type={t}
                      required
                      maxLength={120}
                      min={
                        t === "date"
                          ? new Date().toISOString().slice(0, 10)
                          : undefined
                      }
                    />
                  </label>
                ))}
                <label>
                  Message
                  <textarea name="message" maxLength={1000} />
                </label>
                <button className="gold" disabled={status === "Sending…"}>
                  Request a viewing
                </button>
                <p role="status">{status}</p>
              </>
            )}
          </form>
        </div>
      )}
    </main>
  );
}
