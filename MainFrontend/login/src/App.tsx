import React from 'react';
import { KonarkWheel } from './components/KonarkWheel';
import { LoginCard } from './components/LoginCard';
import { ParticleWaves } from './components/ParticleWaves';
import './styles/konark.css';

export default function App() {
  return (
    <main className="konark-page">
      <div className="konark-vignette" aria-hidden="true" />
      <ParticleWaves />

      <div className="konark-stage">
        <KonarkWheel />
        <LoginCard />
      </div>
    </main>
  );
}
