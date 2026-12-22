import '../../modules/login/module.css';
import { KonarkWheel } from '../../modules/login/components/KonarkWheel.tsx';
import { ParticleWaves } from '../../modules/login/components/ParticleWaves.tsx';

/**
 * Preserves the original Konark login composition (wheel + particle waves +
 * glass card) while hosting the unified auth content.
 */
export default function AuthLayout({ children }) {
  return (
    <div className="module-login">
      <main className="konark-page">
        <div className="konark-vignette" aria-hidden="true" />
        <ParticleWaves />
        <div className="konark-stage">
          <KonarkWheel />
          {children}
        </div>
      </main>
    </div>
  );
}
