
import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, PerspectiveCamera, Grid, ContactShadows } from '@react-three/drei';
import { Box, Lightbulb, Ruler, Maximize } from 'lucide-react';

const EventVignette = ({ isWireframe, lightIntensity }: { isWireframe: boolean, lightIntensity: number }) => {
  return (
    <group position={[0, -1, 0]}>
      {/* The Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial 
          color={isWireframe ? "#1e293b" : "#ffffff"} 
          wireframe={isWireframe}
        />
      </mesh>

      {/* The Main Table / Centerpiece Sculpture */}
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.8, 0.6, 1.5, 32]} />
          <meshStandardMaterial 
            color={isWireframe ? "#3b82f6" : "#ffffff"} 
            wireframe={isWireframe}
            metalness={0.8}
            roughness={0.2}
            emissive={isWireframe ? "#3b82f6" : "#ffffff"}
            emissiveIntensity={lightIntensity * 0.2}
          />
        </mesh>
        
        {/* Decorative "Crystals" on the table */}
        {[...Array(6)].map((_, i) => (
          <mesh 
            key={i} 
            position={[
              Math.sin((i / 6) * Math.PI * 2) * 0.5,
              1.6,
              Math.cos((i / 6) * Math.PI * 2) * 0.5
            ]}
          >
            <octahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="white" wireframe={isWireframe} transparent opacity={0.6} />
          </mesh>
        ))}
      </Float>

      {/* Decorative Drapes / Pillars */}
      {[[-2, 0, -2], [2, 0, -2], [-2, 0, 2], [2, 0, 2]].map((pos, i) => (
        <mesh key={i} position={[pos[0], 2, pos[2]]}>
          <boxGeometry args={[0.1, 4, 0.5]} />
          <meshStandardMaterial 
            color={isWireframe ? "#3b82f6" : "#ffffff"} 
            wireframe={isWireframe}
            transparent 
            opacity={0.3}
          />
        </mesh>
      ))}

      {/* Ambient Lighting Visualizer */}
      <pointLight position={[0, 3, 0]} intensity={lightIntensity * 2} color="#ffffff" />
      <spotLight position={[5, 5, 5]} intensity={lightIntensity} angle={0.15} penumbra={1} />
    </group>
  );
};

const Centerpiece3D: React.FC = () => {
  const [isWireframe, setIsWireframe] = useState(false);
  const [lightMode, setLightMode] = useState<'Day' | 'Night'>('Day');

  return (
    <div className="relative w-full h-[500px] md:h-[700px] bg-[#0a0a0a] rounded-xl overflow-hidden shadow-2xl group">
      {/* Interactive Toolset */}
      <div className="absolute top-6 left-6 right-6 z-20 flex flex-wrap gap-3 pointer-events-none">
        <button 
          onClick={() => setIsWireframe(!isWireframe)}
          className="pointer-events-auto flex items-center space-x-2 bg-white/10 backdrop-blur-md text-white border border-white/20 px-4 py-2 rounded-full text-[9px] uppercase tracking-widest font-bold hover:bg-white hover:text-black transition-all"
        >
          {isWireframe ? <Box size={14} /> : <Ruler size={14} />}
          <span>{isWireframe ? 'View Textures' : 'View Structure'}</span>
        </button>

        <button 
          onClick={() => setLightMode(lightMode === 'Day' ? 'Night' : 'Day')}
          className="pointer-events-auto flex items-center space-x-2 bg-white/10 backdrop-blur-md text-white border border-white/20 px-4 py-2 rounded-full text-[9px] uppercase tracking-widest font-bold hover:bg-white hover:text-black transition-all"
        >
          <Lightbulb size={14} />
          <span>Mood: {lightMode}</span>
        </button>
      </div>

      {/* The Description Overlay */}
      <div className="absolute bottom-10 left-6 z-20 max-w-[280px] pointer-events-none">
        <div className="bg-black/60 backdrop-blur-xl p-5 border border-white/10 rounded-lg">
          <p className="text-[10px] text-white/50 uppercase tracking-[0.2em] mb-2 font-bold">Live Simulation</p>
          <h4 className="text-white text-lg font-light mb-2">Digital Event Twin</h4>
          <p className="text-[11px] text-white/60 leading-relaxed">
            {isWireframe 
              ? "Mapping spatial geometry to ensure the room flows perfectly for your guests." 
              : `Simulating ${lightMode} lighting to verify the 'Ambient Glow' matches your vision.`}
          </p>
        </div>
      </div>

      <Canvas dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[5, 4, 8]} fov={35} />
        <Suspense fallback={null}>
          <EventVignette 
            isWireframe={isWireframe} 
            lightIntensity={lightMode === 'Day' ? 1.5 : 0.4} 
          />
          <ContactShadows position={[0, -1, 0]} opacity={0.4} scale={10} blur={2.5} far={2} />
          <OrbitControls 
            enableZoom={false} 
            autoRotate={!isWireframe} 
            autoRotateSpeed={0.5} 
            maxPolarAngle={Math.PI / 2.1} 
          />
        </Suspense>
      </Canvas>
      
      {/* Interaction Hint */}
      <div className="absolute bottom-6 right-6 flex items-center space-x-2 text-white/30">
        <Maximize size={12} />
        <span className="text-[8px] uppercase tracking-widest font-bold">Rotate Space</span>
      </div>
    </div>
  );
};

export default Centerpiece3D;
