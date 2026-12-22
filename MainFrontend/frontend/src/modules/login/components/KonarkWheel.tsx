import React, { useMemo } from 'react';

interface SparkConfig {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  driftX: string;
  driftY: string;
  opacity: number;
}

const MAJOR_SPOKE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const MINOR_SPOKE_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
const OUTER_BEADS = 96;
const RIM_MEDALLIONS = 32;
const INNER_BEADS = 72;
const HUB_PETALS = 16;
const HUB_BEADS = 28;
const MEDALLION_PETALS = 10;

export const KonarkWheel: React.FC = () => {
  const sparks = useMemo<SparkConfig[]>(() => {
    const items: SparkConfig[] = [];
    const total = 26;
    for (let i = 0; i < total; i++) {
      // Cluster sparks organically around the visible left & upper-left arc
      const angleDeg = 105 + ((i * 19.3) % 165);
      const rad = (angleDeg * Math.PI) / 180;
      const dist = 46 + ((i * 7.1) % 17);
      const left = 50 + Math.cos(rad) * dist;
      const top = 50 + Math.sin(rad) * dist;
      items.push({
        id: i,
        left: `${left.toFixed(2)}%`,
        top: `${top.toFixed(2)}%`,
        size: 1.8 + ((i * 1.37) % 3.2),
        delay: `-${((i * 1.7) % 9).toFixed(2)}s`,
        duration: `${(5.5 + ((i * 1.13) % 5.5)).toFixed(2)}s`,
        driftX: `${(-14 + ((i * 5) % 28)).toFixed(0)}px`,
        driftY: `${(-26 - ((i * 4) % 26)).toFixed(0)}px`,
        opacity: 0.45 + ((i * 0.13) % 0.5),
      });
    }
    return items;
  }, []);

  return (
    <div className="konark-wheel-anchor" aria-hidden="true">
      {/* Stationary ambient golden halo behind the wheel */}
      <div className="konark-wheel-halo" />
      <div className="konark-wheel-rim-bloom" />

      {/* Stationary sweeping orbital light trails matching reference */}
      <svg
        className="konark-orbital-trails"
        viewBox="0 0 920 920"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="trailArcOuter" x1="120" y1="740" x2="540" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffba42" stopOpacity="0" />
            <stop offset="28%" stopColor="#ffd375" stopOpacity="0.62" />
            <stop offset="56%" stopColor="#fff2c2" stopOpacity="0.92" />
            <stop offset="82%" stopColor="#f5a733" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#f5a733" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="trailArcSweep" x1="60" y1="490" x2="640" y2="290" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffb940" stopOpacity="0" />
            <stop offset="26%" stopColor="#ffd26e" stopOpacity="0.78" />
            <stop offset="50%" stopColor="#fff3cb" stopOpacity="0.9" />
            <stop offset="78%" stopColor="#e5972a" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#e5972a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="trailArcFine" x1="200" y1="150" x2="210" y2="790" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffc85c" stopOpacity="0" />
            <stop offset="35%" stopColor="#ffe599" stopOpacity="0.68" />
            <stop offset="68%" stopColor="#ffba42" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#ffba42" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g className="orbital-ring-a">
          <ellipse
            cx="458"
            cy="462"
            rx="392"
            ry="332"
            transform="rotate(-24 458 462)"
            stroke="url(#trailArcOuter)"
            strokeWidth="2.2"
          />
          <ellipse
            cx="458"
            cy="462"
            rx="392"
            ry="332"
            transform="rotate(-24 458 462)"
            stroke="url(#trailArcOuter)"
            strokeWidth="8"
            strokeOpacity="0.2"
          />
        </g>

        <g className="orbital-ring-b">
          <ellipse
            cx="446"
            cy="468"
            rx="418"
            ry="198"
            transform="rotate(-31 446 468)"
            stroke="url(#trailArcSweep)"
            strokeWidth="1.9"
          />
          <ellipse
            cx="446"
            cy="468"
            rx="418"
            ry="198"
            transform="rotate(-31 446 468)"
            stroke="url(#trailArcSweep)"
            strokeWidth="7"
            strokeOpacity="0.16"
          />
        </g>

        <g className="orbital-ring-c">
          <ellipse
            cx="462"
            cy="460"
            rx="368"
            ry="398"
            transform="rotate(14 462 460)"
            stroke="url(#trailArcFine)"
            strokeWidth="1.2"
            strokeDasharray="160 44 28 36 220 90"
          />
        </g>
      </svg>

      {/* ONLY this wheel layer rotates smoothly clockwise (infinite 75s cycle) */}
      <div className="konark-wheel-rotor">
        <svg
          className="konark-wheel-svg"
          viewBox="0 0 800 800"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Rich antique gold & temple sandstone metallic gradients */}
            <linearGradient id="rimGoldBevel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff0bd" />
              <stop offset="22%" stopColor="#e6b04d" />
              <stop offset="48%" stopColor="#9c6821" />
              <stop offset="72%" stopColor="#e8ba5f" />
              <stop offset="100%" stopColor="#694214" />
            </linearGradient>

            <linearGradient id="rimGoldSoft" x1="10%" y1="0%" x2="90%" y2="100%">
              <stop offset="0%" stopColor="#f8d88a" />
              <stop offset="35%" stopColor="#b88435" />
              <stop offset="68%" stopColor="#724b1c" />
              <stop offset="100%" stopColor="#d8a346" />
            </linearGradient>

            <radialGradient id="rimRecessBed" cx="50%" cy="50%" r="50%">
              <stop offset="76%" stopColor="#091020" />
              <stop offset="81%" stopColor="#261c15" />
              <stop offset="87%" stopColor="#1c2233" />
              <stop offset="93%" stopColor="#3c2914" />
              <stop offset="100%" stopColor="#121828" />
            </radialGradient>

            <linearGradient id="spokeBodyMetal" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2e241b" />
              <stop offset="18%" stopColor="#9d6d2b" />
              <stop offset="42%" stopColor="#ecc36e" />
              <stop offset="52%" stopColor="#fff0bd" />
              <stop offset="64%" stopColor="#b98333" />
              <stop offset="84%" stopColor="#563c20" />
              <stop offset="100%" stopColor="#191e2c" />
            </linearGradient>

            <linearGradient id="spokeInnerRib" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#46331b" />
              <stop offset="30%" stopColor="#c79545" />
              <stop offset="50%" stopColor="#ffe59f" />
              <stop offset="70%" stopColor="#a7742b" />
              <stop offset="100%" stopColor="#2e2114" />
            </linearGradient>

            <linearGradient id="minorSpokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1f2535" />
              <stop offset="28%" stopColor="#856537" />
              <stop offset="50%" stopColor="#e8c26d" />
              <stop offset="72%" stopColor="#77582c" />
              <stop offset="100%" stopColor="#1a202f" />
            </linearGradient>

            <radialGradient id="medallionGoldFace" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#fff1c4" />
              <stop offset="32%" stopColor="#e6b04b" />
              <stop offset="64%" stopColor="#8f5f1e" />
              <stop offset="100%" stopColor="#2c1d0d" />
            </radialGradient>

            <radialGradient id="medallionRecess" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1c2233" />
              <stop offset="68%" stopColor="#0f1524" />
              <stop offset="100%" stopColor="#080c17" />
            </radialGradient>

            <radialGradient id="hubDomeGrad" cx="40%" cy="38%" r="64%">
              <stop offset="0%" stopColor="#fff4ce" />
              <stop offset="24%" stopColor="#f1c568" />
              <stop offset="52%" stopColor="#a97125" />
              <stop offset="80%" stopColor="#462d13" />
              <stop offset="100%" stopColor="#161b28" />
            </radialGradient>

            <radialGradient id="stoneSlateBlend" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#353f57" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#1a243a" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#080e1c" stopOpacity="0.72" />
            </radialGradient>

            <radialGradient id="centerSpokeShade" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#000000" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>

            {/* Subtle stone bevel mask */}
            <mask id="rimBandMask">
              <circle cx="400" cy="400" r="372" fill="#fff" />
              <circle cx="400" cy="400" r="298" fill="#000" />
            </mask>
          </defs>

          {/* Subtle dark translucent backing ring strictly behind carved outer tire */}
          <circle cx="400" cy="400" r="372" fill="none" stroke="#0c1528" strokeWidth="148" opacity="0.28" mask="url(#rimBandMask)" />

          {/* Deep carved outer tire band */}
          <g mask="url(#rimBandMask)">
            <circle cx="400" cy="400" r="335" fill="none" stroke="url(#rimRecessBed)" strokeWidth="76" />
            <circle cx="400" cy="400" r="335" fill="none" stroke="url(#stoneSlateBlend)" strokeWidth="76" />
          </g>

          {/* Outermost dentil lotus petals (96 carved teeth) */}
          <g>
            {Array.from({ length: OUTER_BEADS }).map((_, idx) => {
              const angle = (idx * 360) / OUTER_BEADS;
              return (
                <g key={`dentil-${idx}`} transform={`rotate(${angle} 400 400)`}>
                  <path
                    d="M396.5 29 L400 22 L403.5 29 Z"
                    fill={idx % 2 === 0 ? '#f6d27a' : '#ba8635'}
                    opacity={idx % 2 === 0 ? 0.94 : 0.72}
                  />
                </g>
              );
            })}
          </g>

          {/* Concentric sculpted outer stone moldings */}
          <circle cx="400" cy="400" r="370" fill="none" stroke="url(#rimGoldBevel)" strokeWidth="6.5" />
          <circle cx="400" cy="400" r="362" fill="none" stroke="#181b28" strokeWidth="3.2" />
          <circle cx="400" cy="400" r="356" fill="none" stroke="url(#rimGoldSoft)" strokeWidth="3.6" />
          <circle cx="400" cy="400" r="351" fill="none" stroke="#0c101b" strokeWidth="2.8" />

          {/* Carved frieze band: 32 alternating antique circular lotus medallions & scroll arches */}
          <g>
            {Array.from({ length: RIM_MEDALLIONS }).map((_, idx) => {
              const angle = (idx * 360) / RIM_MEDALLIONS;
              const isMajor = idx % 2 === 0;
              return (
                <g key={`frieze-${idx}`} transform={`rotate(${angle} 400 400)`}>
                  {isMajor ? (
                    <g>
                      <circle cx="400" cy="67.5" r="14.2" fill="#0d1322" stroke="#b98739" strokeWidth="1.5" />
                      <circle cx="400" cy="67.5" r="11.2" fill="none" stroke="#f0c86d" strokeWidth="1.3" strokeDasharray="2.4 1.9" />
                      <circle cx="400" cy="67.5" r="6.4" fill="url(#medallionGoldFace)" stroke="#2f200e" strokeWidth="0.9" />
                      <circle cx="400" cy="67.5" r="2.1" fill="#fff0c0" />
                    </g>
                  ) : (
                    <g>
                      <path
                        d="M391.5 67.5 C391.5 58.5, 408.5 58.5, 408.5 67.5 C408.5 76.5, 391.5 76.5, 391.5 67.5 Z"
                        fill="#121a2d"
                        stroke="#9f7432"
                        strokeWidth="1.3"
                      />
                      <path
                        d="M394 67.5 L400 60.5 L406 67.5 L400 74.5 Z"
                        fill="#e2b45a"
                        fillOpacity="0.82"
                        stroke="#3c2610"
                        strokeWidth="0.8"
                      />
                      <circle cx="400" cy="67.5" r="1.9" fill="#171d2e" />
                    </g>
                  )}
                  {/* Tiny carved vertical divider beads between frieze blocks */}
                  <g transform={`rotate(${360 / (RIM_MEDALLIONS * 2)} 400 400)`}>
                    <line x1="400" y1="53" x2="400" y2="82" stroke="#5c4221" strokeWidth="1" opacity="0.7" />
                    <circle cx="400" cy="67.5" r="1.6" fill="#d9a84f" opacity="0.8" />
                  </g>
                </g>
              );
            })}
          </g>

          {/* Secondary carved recessed rings framing the inner edge of the tire */}
          <circle cx="400" cy="400" r="315" fill="none" stroke="#0c111e" strokeWidth="3.5" />
          <circle cx="400" cy="400" r="311" fill="none" stroke="url(#rimGoldBevel)" strokeWidth="4.2" />
          <circle cx="400" cy="400" r="304" fill="none" stroke="#181c29" strokeWidth="5.2" />

          {/* 72 carved golden beads lining the inner rim */}
          <g>
            {Array.from({ length: INNER_BEADS }).map((_, idx) => {
              const angle = (idx * 360) / INNER_BEADS;
              return (
                <circle
                  key={`bead-${idx}`}
                  cx="400"
                  cy="96"
                  r="2.15"
                  fill={idx % 2 === 0 ? '#f6cf78' : '#b78233'}
                  transform={`rotate(${angle} 400 400)`}
                />
              );
            })}
          </g>
          <circle cx="400" cy="400" r="298" fill="none" stroke="url(#rimGoldSoft)" strokeWidth="2.1" />

          {/* 8 MINOR SLIM CARVED SPOKES (behind major medallions for clean overlap) */}
          <g>
            {MINOR_SPOKE_ANGLES.map((angle) => (
              <g key={`minor-${angle}`} transform={`rotate(${angle} 400 400)`}>
                {/* Subtle carved stone outer shadow frame */}
                <path
                  d="M392 104 L394.5 294 L405.5 294 L408 104 Z"
                  fill="#0b1220"
                  stroke="#3b2d1b"
                  strokeWidth="1"
                />
                {/* Main slender tapered metallic bar */}
                <path
                  d="M394 104 L396.5 294 L403.5 294 L406 104 Z"
                  fill="url(#minorSpokeGrad)"
                />
                {/* Engraved golden vertical highlights */}
                <line x1="400" y1="106" x2="400" y2="292" stroke="#f5d484" strokeWidth="1.25" opacity="0.88" />
                <line x1="396" y1="108" x2="397.8" y2="290" stroke="#1f2536" strokeWidth="0.8" opacity="0.7" />
                <line x1="404" y1="108" x2="402.2" y2="290" stroke="#1f2536" strokeWidth="0.8" opacity="0.7" />

                {/* Carved lotus diamond node along minor spoke */}
                <g transform="translate(400 200)">
                  <circle cx="0" cy="0" r="9.5" fill="#131b2d" stroke="#d9a64c" strokeWidth="1.3" />
                  <path d="M0 -6.8 L6.2 0 L0 6.8 L-6.2 0 Z" fill="url(#medallionGoldFace)" />
                  <circle cx="0" cy="0" r="2.1" fill="#181f30" />
                </g>

                {/* Base and rim collar rings */}
                <rect x="391" y="120" width="18" height="4.2" rx="1.6" fill="#d9a74c" stroke="#2c1d0d" strokeWidth="0.8" />
                <rect x="392.5" y="274" width="15" height="4" rx="1.6" fill="#c79540" stroke="#2c1d0d" strokeWidth="0.8" />

                {/* Flanking stone bead details */}
                {[142, 160, 178, 222, 240, 258].map((yPos) => (
                  <circle key={`mb-${yPos}`} cx="400" cy={yPos} r="1.55" fill="#ffe094" opacity="0.78" />
                ))}
              </g>
            ))}
          </g>

          {/* 8 MAJOR WIDE SCULPTED KONARK SPOKES */}
          <g>
            {MAJOR_SPOKE_ANGLES.map((angle) => (
              <g key={`major-${angle}`} transform={`rotate(${angle} 400 400)`}>
                {/* Deep dark temple stone outer flare framing spoke */}
                <path
                  d="M380 100 L385.5 292 L414.5 292 L420 100 Z"
                  fill="#0b111f"
                  stroke="#5b4120"
                  strokeWidth="1.4"
                />
                {/* Primary sculpted bronze-gold tapered spoke */}
                <path
                  d="M383 102 L388 290 L412 290 L417 102 Z"
                  fill="url(#spokeBodyMetal)"
                />
                {/* Dark recessed twin flutes on either side of central ridge */}
                <path d="M388.5 110 L392 282 L396 282 L393.5 110 Z" fill="#171f31" fillOpacity="0.82" />
                <path d="M411.5 110 L408 282 L404 282 L406.5 110 Z" fill="#171f31" fillOpacity="0.82" />
                {/* Raised fluted golden center spine */}
                <path d="M396.5 104 L398 288 L402 288 L403.5 104 Z" fill="url(#spokeInnerRib)" />

                {/* Upper & lower carved architectural base capitals */}
                <path
                  d="M377 102 C384 114, 416 114, 423 102 L425 99 L375 99 Z"
                  fill="url(#rimGoldBevel)"
                  stroke="#26190c"
                  strokeWidth="1"
                />
                <rect x="380.5" y="122" width="39" height="7" rx="2.5" fill="url(#rimGoldBevel)" stroke="#23160b" strokeWidth="1" />
                <rect x="384.5" y="264" width="31" height="6.5" rx="2.2" fill="url(#rimGoldBevel)" stroke="#23160b" strokeWidth="1" />

                {/* Secondary small lotus ovals on outer & inner spoke shafts */}
                <circle cx="400" cy="147" r="7.5" fill="#161f32" stroke="#eab95a" strokeWidth="1.3" />
                <circle cx="400" cy="147" r="3.4" fill="url(#medallionGoldFace)" />
                <circle cx="400" cy="249" r="6.8" fill="#161f32" stroke="#dfa94c" strokeWidth="1.2" />
                <circle cx="400" cy="249" r="3" fill="url(#medallionGoldFace)" />

                {/* Raised Iconic Konark Circular Medallion Boss */}
                <g transform="translate(400 198)">
                  {/* Cast dark carved halo */}
                  <circle cx="0" cy="0" r="31.5" fill="#090e1a" stroke="#c8943c" strokeWidth="2.2" />
                  <circle cx="0" cy="0" r="27.5" fill="url(#medallionRecess)" stroke="#f5ce75" strokeWidth="1.4" />
                  {/* Ring of 10 sculpted golden rosette petals */}
                  {Array.from({ length: MEDALLION_PETALS }).map((_, pIdx) => (
                    <path
                      key={`mp-${pIdx}`}
                      d="M0 -24 C4.6 -18.5, 4.6 -11.5, 0 -9 C-4.6 -11.5, -4.6 -18.5, 0 -24 Z"
                      fill={pIdx % 2 === 0 ? '#efc162' : '#c68f38'}
                      stroke="#2a1b0b"
                      strokeWidth="0.7"
                      transform={`rotate(${(pIdx * 360) / MEDALLION_PETALS})`}
                    />
                  ))}
                  {/* Inner beaded collar & protruding golden boss */}
                  <circle cx="0" cy="0" r="12.2" fill="#141a2b" stroke="#f6d17a" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="8.2" fill="url(#medallionGoldFace)" stroke="#38230f" strokeWidth="0.9" />
                  <circle cx="-2" cy="-2" r="2.2" fill="#fff6d6" opacity="0.88" />
                </g>

                {/* Carved side beading along upper & lower major spoke edges */}
                {[115, 134, 159, 236, 258, 276].map((yPos) => (
                  <g key={`sb-${yPos}`}>
                    <circle cx="386.5" cy={yPos} r="1.45" fill="#f3cb74" opacity="0.85" />
                    <circle cx="413.5" cy={yPos} r="1.45" fill="#f3cb74" opacity="0.85" />
                  </g>
                ))}
              </g>
            ))}
          </g>

          {/* Subtle recessed shadow ring just behind central hub */}
          <circle cx="400" cy="400" r="124" fill="url(#centerSpokeShade)" />

          {/* CENTRAL HUB / AXLE (Konark lotus corona + metallic boss) */}
          <g>
            <circle cx="400" cy="400" r="112" fill="#0d1424" stroke="url(#rimGoldBevel)" strokeWidth="4.6" />
            <circle cx="400" cy="400" r="103" fill="none" stroke="#1d2436" strokeWidth="5.5" />
            <circle cx="400" cy="400" r="99" fill="none" stroke="url(#rimGoldSoft)" strokeWidth="2.4" />

            {/* 16-petal carved temple lotus ring */}
            {Array.from({ length: HUB_PETALS }).map((_, idx) => {
              const angle = (idx * 360) / HUB_PETALS;
              return (
                <path
                  key={`hp-${idx}`}
                  d="M393 305 C395 292, 405 292, 407 305 L410 326 C404 330, 396 330, 390 326 Z"
                  fill={idx % 2 === 0 ? 'url(#spokeInnerRib)' : '#8d6126'}
                  stroke="#1c1614"
                  strokeWidth="0.9"
                  transform={`rotate(${angle} 400 400)`}
                />
              );
            })}

            {/* Concentric hub collars */}
            <circle cx="400" cy="400" r="78" fill="#121829" stroke="url(#rimGoldBevel)" strokeWidth="4" />
            {Array.from({ length: HUB_BEADS }).map((_, idx) => {
              const angle = (idx * 360) / HUB_BEADS;
              return (
                <circle
                  key={`hb-${idx}`}
                  cx="400"
                  cy="322"
                  r="1.95"
                  fill={idx % 2 === 0 ? '#ffe49e' : '#bf8935'}
                  transform={`rotate(${angle} 400 400)`}
                />
              );
            })}

            {/* Sculpted metallic axle dome */}
            <circle cx="400" cy="400" r="64" fill="url(#hubDomeGrad)" stroke="#301f0e" strokeWidth="2" />
            <circle cx="400" cy="400" r="48" fill="none" stroke="#301f0e" strokeWidth="1.6" opacity="0.65" />
            <circle cx="400" cy="400" r="44" fill="none" stroke="#ffebae" strokeWidth="1" opacity="0.55" />

            {/* Fine radial sunburst engraving inside hub dome */}
            {Array.from({ length: 16 }).map((_, idx) => (
              <line
                key={`sun-${idx}`}
                x1="400"
                y1="357"
                x2="400"
                y2="375"
                stroke="#2c1d0d"
                strokeWidth="1.6"
                opacity="0.55"
                transform={`rotate(${idx * 22.5} 400 400)`}
              />
            ))}

            {/* Center boss finial */}
            <circle cx="400" cy="400" r="24" fill="#181f30" stroke="#f0c567" strokeWidth="2.4" />
            <circle cx="400" cy="400" r="16" fill="url(#medallionGoldFace)" />
            <circle cx="395" cy="395" r="4.8" fill="#fff8de" opacity="0.82" />
          </g>
        </svg>
      </div>

      {/* Stationary dramatic left-edge golden rim highlight (keeps light direction realistic during rotation) */}
      <div className="konark-wheel-lighting-overlay" />

      {/* Stationary floating golden sparks radiating off the wheel */}
      <div className="konark-sparks-layer">
        {sparks.map((s) => (
          <span
            key={s.id}
            className="konark-spark"
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay,
              animationDuration: s.duration,
              opacity: s.opacity,
              ['--drift-x' as string]: s.driftX,
              ['--drift-y' as string]: s.driftY,
            }}
          />
        ))}
      </div>
    </div>
  );
};
