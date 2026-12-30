import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

function SpinningCube() {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.6;
      ref.current.rotation.x += delta * 0.25;
    }
  });
  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[1.1, 0]} />
      <meshStandardMaterial color="#701C35" roughness={0.25} metalness={0.5} />
    </mesh>
  );
}

export default function ThreeDashboardBadge() {
  const [supported] = useState(() => hasWebGL());
  const [visible, setVisible] = useState(true);
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  if (!supported) {
    return <div className="w-12 h-12 rounded-card bg-gradient-to-br from-primary to-teal" />;
  }

  return (
    <div ref={ref} className="w-14 h-14 rounded-card overflow-hidden bg-navy/5 dark:bg-white/5">
      <Canvas frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0, 3.2], fov: 40 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[2, 3, 2]} intensity={1.2} />
        <SpinningCube />
      </Canvas>
    </div>
  );
}
