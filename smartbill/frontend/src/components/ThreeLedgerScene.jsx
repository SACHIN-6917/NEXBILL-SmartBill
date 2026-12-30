import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

function LedgerFlow({ mouse }) {
  const groupRef = useRef();
  const sheetRef = useRef();
  const boxRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += (mouse.current.x * 0.3 - groupRef.current.rotation.y) * 0.04;
      groupRef.current.rotation.x += (-mouse.current.y * 0.15 - groupRef.current.rotation.x) * 0.04;
    }
    if (sheetRef.current) {
      sheetRef.current.position.x = -1.6 + ((t * 0.45) % 1.6);
      sheetRef.current.position.y = Math.sin(t * 2) * 0.15 + 0.3;
    }
    if (boxRef.current) {
      boxRef.current.position.x = -1.4 + (((t + 0.8) * 0.4) % 1.4);
      boxRef.current.position.y = Math.cos(t * 1.8) * 0.15 - 0.35;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Glowing Ledger Core */}
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.3}>
        <mesh position={[0.7, 0, 0]} rotation={[0.1, -0.25, 0]}>
          <boxGeometry args={[1.1, 1.5, 0.28]} />
          <meshStandardMaterial color="#D6A756" emissive="#701C35" emissiveIntensity={0.35} roughness={0.25} metalness={0.4} />
        </mesh>
      </Float>

      {/* Flowing Invoice Sheet */}
      <mesh ref={sheetRef} position={[-1.2, 0.3, 0.3]} rotation={[0.15, 0.3, -0.05]}>
        <boxGeometry args={[0.75, 1.0, 0.04]} />
        <meshStandardMaterial color="#FFF8F0" roughness={0.3} />
      </mesh>

      {/* Flowing Product Box */}
      <mesh ref={boxRef} position={[-1.0, -0.35, 0.2]} rotation={[0.3, 0.5, 0.1]}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#B45365" roughness={0.3} metalness={0.25} />
      </mesh>
    </group>
  );
}

export default function ThreeLedgerScene({ className = 'w-full h-full' }) {
  const [supported] = useState(() => hasWebGL());
  const [visible, setVisible] = useState(true);
  const ref = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  if (!supported) {
    return (
      <div className={`${className} bg-gradient-to-br from-navy via-[#132E54] to-teal/60`} />
    );
  }

  return (
    <div
      ref={ref}
      className={`${className} bg-gradient-to-br from-[#701C35] via-[#8E2A48] to-[#D6A756]/40`}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouse.current = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: -(((e.clientY - rect.top) / rect.height) * 2 - 1),
        };
      }}
    >
      <Canvas frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0, 4.5], fov: 45 }}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 5, 4]} intensity={1.2} />
        <pointLight position={[1, 0, 2]} intensity={0.8} color="#14B8A6" />
        <LedgerFlow mouse={mouse} />
      </Canvas>
    </div>
  );
}
