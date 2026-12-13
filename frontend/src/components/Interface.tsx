import type { ReactNode } from 'react';

const paths = {
  car: 'M5 17H3v-4l2-2 2-5h10l2 5 2 2v4h-2M5 17h14M5 17v2m14-2v2M5 11h14M7 14h1m8 0h1',
  bell: 'M18 8a6 6 0 0 0-12 0c0 8-3 8-3 9h18c0-1-3-1-3-9m-8 12a2 2 0 0 0 4 0',
  phone: 'M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a13 13 0 0 1-7-7l2-2-2-5Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  qr: 'M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12 0v6m0-3h6m0-3v6',
  link: 'M9 15l6-6m-7 9-1 1a4.2 4.2 0 0 1-6-6l4-4a4.2 4.2 0 0 1 6 0m2-3 1-1a4.2 4.2 0 0 1 6 6l-4 4a4.2 4.2 0 0 1-6 0',
  plus: 'M12 5v14M5 12h14',
  lock: 'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm2 0V7a4 4 0 1 1 8 0v3m-4 5v2',
  users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-2-3.5M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-7.7a4 4 0 0 1 0 7.4',
  check: 'm5 12 4 4L19 6',
  close: 'm6 6 12 12M6 18 18 6',
  down: 'M12 3v12m-5-5 5 5 5-5M4 18v3h16v-3',
  more: 'M5 12h.01m7 0h.01m7 0h.01',
  alert: 'M12 8v5m0 3h.01M11 4 3 18a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1L13 4a1.2 1.2 0 0 0-2 0Z',
} as const;

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

export function Brand() {
  return <div className="brand"><span className="brand-mark"><Icon name="car" size={23} /></span><span>挪一下<span className="brand-en">MOVE MY CAR</span></span></div>;
}

export function Plate({ children }: { children: ReactNode }) {
  return <span className="plate"><span aria-hidden="true" className="plate-pin" />{children}<span aria-hidden="true" className="plate-pin" /></span>;
}

export function Feedback({ children, tone = 'info' }: { children: ReactNode; tone?: 'error' | 'success' | 'info' }) {
  return <div className={`feedback feedback-${tone}`} role={tone === 'error' ? 'alert' : 'status'}><Icon name={tone === 'success' ? 'check' : 'alert'} size={17} />{children}</div>;
}

export function ParkingArt() {
  return (
    <svg className="parking-art" viewBox="0 0 520 330" fill="none" aria-hidden="true">
      <defs>
        <pattern id="parking-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0v25" stroke="#6986FF" strokeOpacity=".25" /></pattern>
      </defs>
      <path d="M0 0h520v330H0z" fill="url(#parking-grid)" />
      <path d="M46 329V113h390v216M176 113v216m130-216v216" stroke="#89A0FF" strokeWidth="2" />
      <path d="M176 329V113h130v216" stroke="#D7FA5A" strokeWidth="3" />
      <path d="M0 75h510" stroke="#89A0FF" strokeWidth="2" strokeDasharray="18 13" />
      <path d="M360 52h77m-14-13 14 13-14 13" stroke="#D7FA5A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(192 121)">
        <rect x="2" y="11" width="90" height="178" rx="29" fill="#14296A" />
        <path d="M8 45V28C8 12 19 4 33 4h28c14 0 25 8 25 24v133c0 16-10 25-26 25H34c-16 0-26-9-26-25V45Z" fill="#D7FA5A" stroke="#F0FFB1" strokeWidth="2" />
        <path d="M17 57l5-25c14-8 36-8 50 0l5 25c-18-3-42-3-60 0Zm2 85c18 3 38 3 56 0l-5 16c-13 5-33 5-46 0Z" fill="#192F62" />
        <path d="M17 68v60m60-60v60" stroke="#526B2D" strokeWidth="3" />
        <path d="M17 26l11-9m49 9-11-9M17 166l10 8m50-8-10 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <path d="M0 64h8m78 0h8" stroke="#D7FA5A" strokeWidth="5" strokeLinecap="round" />
      </g>
      <text x="73" y="307" fill="#9CB2FF" fontFamily="monospace" fontSize="16" letterSpacing="2">A–01</text>
      <text x="333" y="307" fill="#9CB2FF" fontFamily="monospace" fontSize="16" letterSpacing="2">A–03</text>
      <rect x="57" y="22" width="35" height="35" rx="7" stroke="#AFC0FF" /><text x="67" y="47" fill="#D7FA5A" fontFamily="monospace" fontWeight="bold" fontSize="23">P</text>
    </svg>
  );
}
