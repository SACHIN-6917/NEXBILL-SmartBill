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

function FloatingObjects({ mouse }) {
  const groupRef = useRef();

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += (mouse.current.x * 0.35 - groupRef.current.rotation.y) * 0.04;
    groupRef.current.rotation.x += (-mouse.current.y * 0.2 - groupRef.current.rotation.x) * 0.04;
  });

  return (
    <group ref={groupRef}>
      {/* Floating Invoice Sheet */}
      <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.8}>
        <mesh position={[-1.1, 0.5, 0]} rotation={[0.1, 0.3, -0.1]}>
          <boxGeometry args={[1.2, 1.6, 0.06]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.3} metalness={0.1} />
        </mesh>
      </Float>

      {/* Gold / Teal Coins */}
      <Float speed={2} rotationIntensity={0.8} floatIntensity={1}>
        <mesh position={[1.2, 0.8, 0.4]} rotation={[Math.PI / 3, 0.2, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.1, 24]} />
          <meshStandardMaterial color="#D6A756" roughness={0.25} metalness={0.65} />
        </mesh>
      </Float>

      <Float speed={1.8} rotationIntensity={0.6} floatIntensity={0.9}>
        <mesh position={[0.4, -0.9, 0.6]} rotation={[Math.PI / 4, -0.3, 0.2]}>
          <cylinderGeometry args={[0.28, 0.28, 0.08, 24]} />
          <meshStandardMaterial color="#B45365" roughness={0.25} metalness={0.6} />
        </mesh>
      </Float>

      {/* Stock Box */}
      <Float speed={1.3} rotationIntensity={0.5} floatIntensity={0.7}>
        <mesh position={[1.1, -0.4, -0.3]} rotation={[0.3, 0.6, 0.1]}>
          <boxGeometry args={[0.85, 0.85, 0.85]} />
          <meshStandardMaterial color="#701C35" roughness={0.35} metalness={0.2} />
        </mesh>
      </Float>
    </group>
  );
}

export default function ThreeLoginScene() {
  const [supported] = useState(() => hasWebGL());
  const [visible, setVisible] = useState(true);
  const containerRef = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!supported) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-navy via-[#132E54] to-teal/60 flex items-center justify-center p-8">
        <div className="text-white/80 text-center max-w-sm">
          <p className="font-heading text-2xl font-bold mb-2">SmartBill Admin</p>
          <p className="text-sm">GST Billing, Accounting & Inventory Control</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-gradient-to-br from-navy via-[#102A4C] to-[#0B3B3C]"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouse.current = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: -(((e.clientY - rect.top) / rect.height) * 2 - 1),
        };
      }}
    >
      <Canvas frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 5, 4]} intensity={1.2} />
        <pointLight position={[-3, -2, 2]} intensity={0.6} color="#0F766E" />
        <FloatingObjects mouse={mouse} />
      </Canvas>
    </div>
  );
}
