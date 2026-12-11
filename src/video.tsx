import React from 'react';
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import content from './scenes.json';

type Scene = (typeof content.scenes)[number];
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const YELLOW = '#FFD21F';
const TEAL = '#1FA3A0';
const FONT = '"Noto Kufi Arabic", "Noto Sans Arabic", sans-serif';

// Props unlocked by each scene, so the camp visibly "builds up" with the story.
const unlockedAt = (prop: string) => {
  const i = content.scenes.findIndex(s => s.prop === prop);
  return i === -1 ? Infinity : i;
};

const Pop: React.FC<{show: boolean; isNew: boolean; children: React.ReactNode; x?: number; y?: number}> = ({show, isNew, children, x = 0, y = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!show) return null;
  const k = isNew ? spring({frame: frame - 8, fps, config: {damping: 11, stiffness: 120}}) : 1;
  return <g transform={`translate(${x} ${y + (1 - k) * -260}) scale(${Math.max(k, 0.001)})`} opacity={Math.min(1, k * 1.5)}>{children}</g>;
};

const Person: React.FC<{x: number; y: number; hoodie?: boolean; s?: number}> = ({x, y, hoodie, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-20} y={-12} width={40} height={46} rx={16} fill={hoodie ? '#2E8B3E' : '#F7F7F2'} />
    <circle cy={-34} r={22} fill="#E8B98A" />
    {hoodie
      ? <path d="M -22 -38 A 22 22 0 0 1 22 -38 L 22 -44 A 22 24 0 0 0 -22 -44 Z" fill="#1d1d1d" />
      : <path d="M -27 -36 Q 0 -72 27 -36 L 30 -6 L 18 -30 L -18 -30 L -30 -6 Z" fill="#F4F4F4" stroke="#C9302C" strokeWidth={2} strokeDasharray="4 4" />}
  </g>
);

const Camp: React.FC<{index: number}> = ({index}) => {
  const frame = useCurrentFrame();
  const has = (p: string) => unlockedAt(p) <= index;
  const isNew = (p: string) => unlockedAt(p) === index;
  return <>
    {/* tent */}
    <Pop show={has('tent')} isNew={isNew('tent')}>
      <rect x={-458} y={-330} width={14} height={330} fill="#d9d9d9" />
      <rect x={444} y={-330} width={14} height={330} fill="#d9d9d9" />
      <path d="M -510 -318 L -300 -470 L 300 -470 L 510 -318 Z" fill="#FBFBF8" />
      {[-3, -2, -1, 0, 1, 2, 3].map(i => <path key={i} d={`M ${i * 62 - 14} -470 L ${i * 62 + 14} -470 L ${i * 98 + 18} -318 L ${i * 98 - 18} -318 Z`} fill={TEAL} opacity={0.85} />)}
      <rect x={-510} y={-322} width={1020} height={18} fill={TEAL} />
      <rect x={-444} y={-304} width={888} height={304} fill="#ffffff" opacity={0.16} />
    </Pop>
    {/* big screen with a pitch */}
    <Pop show={has('screen')} isNew={isNew('screen')}>
      <rect x={-240} y={-300} width={480} height={262} rx={10} fill="#111" />
      <rect x={-226} y={-286} width={452} height={234} fill="#2FA84F" />
      {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={-226 + i * 75.3} y={-286} width={37.6} height={234} fill="#38B85A" />)}
      <rect x={-210} y={-272} width={420} height={206} fill="none" stroke="#fff" strokeWidth={3} />
      <line x1={0} y1={-272} x2={0} y2={-66} stroke="#fff" strokeWidth={3} />
      <circle cx={0} cy={-169} r={32} fill="none" stroke="#fff" strokeWidth={3} />
      <circle cx={Math.sin(frame / 12) * 120} cy={-169 + Math.cos(frame / 9) * 50} r={7} fill="#fff" />
      <rect x={-12} y={-38} width={24} height={38} fill="#333" />
    </Pop>
    {/* mist fans */}
    <Pop show={has('mist_fans')} isNew={isNew('mist_fans')}>
      {[-1, 1].map(d => <g key={d} transform={`translate(${d * 400} -170)`}>
        <rect x={-5} y={0} width={10} height={170} fill="#888" />
        <circle r={40} fill="#e8eef0" stroke="#7a8a90" strokeWidth={5} />
        <g transform={`rotate(${frame * 25})`}>{[0, 120, 240].map(a => <ellipse key={a} rx={9} ry={32} fill="#9fb0b6" transform={`rotate(${a}) translate(0 -18)`} />)}</g>
        {[0, 1, 2, 3, 4].map(i => { const t = ((frame * 2 + i * 23) % 110) / 110; return <circle key={i} cx={-d * (40 + t * 220)} cy={-10 + Math.sin(i + t * 6) * 22} r={10 + t * 26} fill="#dff4ff" opacity={0.55 * (1 - t)} />; })}
      </g>)}
    </Pop>
    {/* tiered sofas */}
    <Pop show={has('sofas')} isNew={isNew('sofas')}>
      {[0, 1, 2].map(r => <g key={r}>
        <rect x={-170 - r * 70} y={-10 + r * 62} width={340 + r * 140} height={44} rx={18} fill={['#8C5A3C', '#A0694A', '#B27A57'][r]} />
        <rect x={-170 - r * 70} y={-26 + r * 62} width={340 + r * 140} height={22} rx={10} fill={['#734A31', '#85573D', '#966549'][r]} />
      </g>)}
    </Pop>
    {/* crowd */}
    <Pop show={has('crowd') || has('sofas')} isNew={isNew('crowd') || (isNew('sofas') && !has('crowd'))}>
      {(has('crowd') ? [[-130, 0], [-40, 0], [50, 0], [140, 0], [-220, 62], [-90, 62], [40, 62], [170, 62], [-280, 124], [-140, 124], [0, 124], [140, 124], [280, 124]] : [[-90, 62], [40, 62], [170, 62]])
        .map(([x, y], i) => <Person key={i} x={x} y={y - 4} hoodie={i % 3 === 1} s={0.8 + y / 600} />)}
    </Pop>
    {/* tea tables */}
    <Pop show={has('tea')} isNew={isNew('tea')}>
      {[-1, 1].map(d => <g key={d} transform={`translate(${d * 210} 235)`}>
        <ellipse rx={60} ry={14} fill="#6b4226" /><rect x={-6} y={0} width={12} height={40} fill="#6b4226" />
        {[-28, 0, 28].map(x => <rect key={x} x={x - 7} y={-24} width={14} height={20} rx={3} fill="#C0392B" opacity={0.85} />)}
        <path d="M 30 -44 q 8 -10 0 -20" stroke="#fff" strokeWidth={3} fill="none" opacity={0.5 + 0.4 * Math.sin(frame / 6)} />
      </g>)}
    </Pop>
    {/* generator */}
    <Pop show={has('generator')} isNew={isNew('generator')} x={400} y={300}>
      <rect x={-70} y={-70} width={140} height={80} rx={10} fill="#E0A21B" stroke="#333" strokeWidth={4} transform={`translate(${Math.sin(frame * 2.2) * 2} 0)`} />
      <rect x={-50} y={-55} width={60} height={30} fill="#333" />
      {[0, 1, 2].map(i => { const t = ((frame + i * 15) % 45) / 45; return <circle key={i} cx={50 + t * 30} cy={-80 - t * 90} r={10 + t * 18} fill="#666" opacity={0.5 * (1 - t)} />; })}
    </Pop>
    {/* starting point: two plastic chairs and a phone */}
    {!has('sofas') && <g transform="translate(0 240)">
      {[-1, 1].map(d => <g key={d} transform={`translate(${d * 90} 0)`}>
        <rect x={-30} y={-40} width={60} height={12} rx={4} fill="#ECECEC" stroke="#bbb" />
        <rect x={-30} y={-90} width={60} height={50} rx={6} fill="#ECECEC" stroke="#bbb" />
        <rect x={-26} y={-28} width={6} height={30} fill="#ddd" /><rect x={20} y={-28} width={6} height={30} fill="#ddd" />
      </g>)}
      {!has('screen') && <g transform="translate(0 -70)"><rect x={-14} y={-24} width={28} height={48} rx={5} fill="#222" /><rect x={-11} y={-20} width={22} height={38} fill="#2FA84F" /></g>}
      <Person x={-90} y={-60} /><Person x={90} y={-60} hoodie />
    </g>}
  </>;
};

const MatchTentScene: React.FC<{scene: Scene; index: number}> = ({scene, index}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const vertical = height > width;
  const groundY = height * (vertical ? 0.6 : 0.64);
  const s = Math.min(width, height * 0.75) / 1000;
  const zoom = interpolate(frame, [0, scene.frames], [1, 1.05], clamp);
  const pop = spring({frame: frame - 4, fps, config: {damping: 9, stiffness: 160, mass: 0.8}});
  const wobble = Math.sin(frame / 5) * interpolate(frame, [0, 30], [4, 0], clamp);
  const fadeOut = interpolate(frame, [scene.frames - 8, scene.frames], [1, 0], clamp);
  const captionIn = interpolate(frame, [6, 18], [0, 1], clamp);
  const keyColor = scene.color === 'yellow' ? YELLOW : '#FFFFFF';
  return <AbsoluteFill style={{overflow: 'hidden', fontFamily: FONT}}>
    <AbsoluteFill style={{transform: `scale(${zoom})`}}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7EC8F2" /><stop offset="1" stopColor="#F9E4B7" /></linearGradient>
          <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9BF7A" /><stop offset="1" stopColor="#D49A52" /></linearGradient>
        </defs>
        <rect width={width} height={height} fill="url(#sky)" />
        <circle cx={width * 0.82} cy={height * 0.1} r={Math.min(width, height) * 0.07} fill="#FFF3B0" />
        <path d={`M 0 ${groundY - 60} Q ${width * 0.25} ${groundY - 140} ${width * 0.5} ${groundY - 50} T ${width} ${groundY - 80} L ${width} ${height} L 0 ${height} Z`} fill="#E3B26C" />
        <path d={`M 0 ${groundY} Q ${width * 0.5} ${groundY - 40} ${width} ${groundY + 10} L ${width} ${height} L 0 ${height} Z`} fill="url(#sand)" />
        <g transform={`translate(${width / 2} ${groundY}) scale(${s})`}><Camp index={index} /></g>
      </svg>
    </AbsoluteFill>
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: vertical ? height * 0.12 : height * 0.06, opacity: fadeOut}}>
      <div dir="rtl" lang="ar" style={{
        color: keyColor, fontWeight: 900, fontSize: vertical ? 150 : 120, lineHeight: 1.35, textAlign: 'center', maxWidth: '92%',
        transform: `scale(${pop}) rotate(${wobble}deg)`,
        WebkitTextStroke: `${vertical ? 12 : 10}px #111`, paintOrder: 'stroke fill',
        textShadow: '0 10px 0 #0006, 0 18px 40px #0008',
      }}>{scene.heading}</div>
    </AbsoluteFill>
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: vertical ? 110 : 36, opacity: Math.min(captionIn, fadeOut)}}>
      <div dir="rtl" lang="ar" style={{
        background: '#000000b8', color: '#fff', borderRadius: 26, padding: vertical ? '22px 34px' : '14px 30px',
        fontSize: vertical ? 50 : 40, fontWeight: 700, lineHeight: 1.6, textAlign: 'center', maxWidth: vertical ? '88%' : '75%',
        transform: `translateY(${(1 - captionIn) * 40}px)`,
      }}>{scene.subheading}</div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

export const Video: React.FC = () => {
  let offset = 0;
  return <AbsoluteFill style={{background: '#000'}}>{content.scenes.map((scene, i) => {
    const from = offset; offset += scene.frames;
    return <Sequence key={i} from={from} durationInFrames={scene.frames}><MatchTentScene scene={scene} index={i} /></Sequence>;
  })}</AbsoluteFill>;
};
