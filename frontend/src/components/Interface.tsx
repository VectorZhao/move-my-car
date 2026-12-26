import type { ReactNode } from 'react';

const paths = {
  grid: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  logout: 'M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4m4-12 4 4-4 4m-6-4h14',
  chevron: 'm9 5 7 7-7 7',
  search: 'M16 16l4 4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  eyeOff: 'm3 3 18 18M10 6a11 11 0 0 1 12 6 14 14 0 0 1-3 4m-3 2a12 12 0 0 1-4 1c-6.5 0-10-7-10-7a15 15 0 0 1 4-4m4 2a3 3 0 0 0 4 4',
  edit: 'm4 16-1 5 5-1L20 8l-4-4L4 16Zm9-9 4 4',
  car: 'M5 17H3v-4l2-2 2-5h10l2 5 2 2v4h-2M5 17h14M5 17v2m14-2v2M5 11h14M7 14h1m8 0h1',
  bell: 'M18 8a6 6 0 0 0-12 0c0 8-3 8-3 9h18c0-1-3-1-3-9m-8 12a2 2 0 0 0 4 0',
  phone: 'M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a13 13 0 0 1-7-7l2-2-2-5Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  qr: 'M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12 0v6m0-3h6m0-3v6',
  link: 'M9 15l6-6m-7 9-1 1a4.2 4.2 0 0 1-6-6l4-4a4.2 4.2 0 0 1 6 0m2-3 1-1a4.2 4.2 0 0 1 6 6l-4 4a4.2 4.2 0 0 1-6 0',
  plus: 'M12 5v14M5 12h14',
  lock: 'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm2 0V7a4 4 0 1 1 8 0v3m-4 5v2',
  user: 'M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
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
  return <div className="brand"><img className="brand-mark" src="/parking-mark.svg" alt="" /><span>挪一下<span className="brand-en">MOVE MY CAR</span></span></div>;
}

export function Plate({ children }: { children: ReactNode }) {
  return <span className="plate"><span aria-hidden="true" className="plate-pin" />{children}<span aria-hidden="true" className="plate-pin" /></span>;
}

export function Feedback({ children, tone = 'info' }: { children: ReactNode; tone?: 'error' | 'success' | 'info' }) {
  return <div className={`feedback feedback-${tone}`} role={tone === 'error' ? 'alert' : 'status'}><Icon name={tone === 'success' ? 'check' : 'alert'} size={17} />{children}</div>;
}

export function ParkingArt() {
  return (
    <svg className="parking-art" viewBox="0 0 580 360" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bay" x2=".75" y2="1">
          <stop stopColor="#fff" stopOpacity=".8"/><stop offset=".52" stopColor="#79c6be" stopOpacity=".4"/><stop offset="1" stopColor="#fff" stopOpacity=".74"/>
        </linearGradient>
        <linearGradient id="pearl">
          <stop stopColor="#9baeb5"/><stop offset=".04" stopColor="#fff"/><stop offset=".1" stopColor="#c4d6d9"/><stop offset=".16" stopColor="#fff"/>
          <stop offset=".6" stopColor="#f0f7f8"/><stop offset=".85" stopColor="#c1d0d7"/><stop offset=".95" stopColor="#f3fdff"/><stop offset="1" stopColor="#7c919e"/>
        </linearGradient>
        <linearGradient id="windshield" x2=".85" y2=".45">
          <stop stopColor="#102d39"/><stop offset=".27" stopColor="#386472"/><stop offset=".28" stopColor="#4e7881"/><stop offset=".51" stopColor="#29515e"/><stop offset=".52" stopColor="#193946"/><stop offset="1" stopColor="#081e27"/>
        </linearGradient>
        <filter id="lift" x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#104b4c" floodOpacity=".26"/>
          <feDropShadow dx="5" dy="14" stdDeviation="11" floodColor="#164d56" floodOpacity=".3"/>
        </filter>
        <g id="car-side">
          <path d="M-63-66Q-59-96-50-113L-57-71Q-58-16-49 53L-57 104Q-66 74-63-66" fill="#fbffff"/>
          <path d="M-59-60Q-58-39-48-12L-48 17H-59ZM-59 22H-48L-49 55L-58 94Z" fill="url(#windshield)" stroke="#102633" strokeWidth="2"/>
          <path d="M-60-62L-64-52L-64 67M-57 20H-68M-56 84L-66 79M-36-137L-47-84" stroke="#698793" strokeWidth=".8"/>
          <path d="M-64 4V14M-64 60V70" stroke="#708994" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M-63-42Q-86-52-80-33Q-76-31-62-37Z" fill="url(#pearl)" stroke="#30505d" strokeWidth="1.6"/>
          <path d="M-59-114Q-57-142-30-141L-42-132Z" fill="#486076"/>
          <path d="M-55-126Q-53-136-35-139" stroke="#fff" strokeWidth="3"/>
          <path d="M-60 119L-47 136L-20 142Q-61 143-60 119" fill="#dc4b37"/>
        </g>
      </defs>
      <g transform="translate(260 186) rotate(-21)">
        <rect x="-195" y="-94" width="390" height="194" rx="32" fill="#6ab6b4" opacity=".48"/>
        <rect x="-195" y="-97" width="390" height="194" rx="32" fill="url(#bay)" stroke="#fff" strokeWidth="2"/>
        <path d="M-142-82h-26q-12 0-12 12V70q0 12 12 12h26m284 0h26q12 0 12-12V-70q0-12-12-12h-26" stroke="white" strokeWidth="4"/>
        <path d="M-253-112H170m-350 224h441" stroke="white" strokeOpacity=".76" strokeWidth="4" strokeDasharray="30 12"/>
      </g>
      <g filter="url(#lift)">
        <g transform="translate(260 186) rotate(69)">
          <rect x="-67" y="-145" width="137" height="297" rx="44" fill="#41616b"/>
          <path d="M0-150Q58-150 64-117Q69-94 68-16V95Q67 140 46 144Q0 155-46 144Q-67 140-68 95V-16Q-69-94-64-117Q-58-150 0-150Z" fill="url(#pearl)" stroke="#efffff"/>
          <path d="M-56-72Q0-94 56-72L44-15Q0-24-44-15ZM-43 64Q0 70 43 64L52 107Q0 126-52 107Z" fill="url(#windshield)" stroke="#122733" strokeWidth="3"/>
          <rect x="-39" y="-11" width="78" height="68" rx="10" fill="url(#windshield)" stroke="#526573" strokeWidth="2"/>
          <path d="M-52 122Q0 142 52 122M-43-142Q0-151 43-142" stroke="#859ca5"/>
          <use href="#car-side"/><use href="#car-side" transform="scale(-1 1)"/>
        </g>
      </g>
      <g stroke="white" strokeWidth="2.5">
        <path d="M313 188h83l44-44"/>
        <circle cx="313" cy="188" r="13" fill="#47ebc7" fillOpacity=".38"/>
        <circle cx="313" cy="188" r="6" fill="#00a184"/>
      </g>
      <g transform="translate(421 57)" filter="url(#lift)">
        <rect width="102" height="102" rx="29" fill="#e8fffc" stroke="#fff" strokeWidth="2"/>
        <path d="M21 21h23v23H21zm37 0h23v23H58zM21 58h23v23H21zM58 55v14h11v12m1-23h11v11m-23 9v5m23-5v5M32 29v7m37-7v7M32 66v7" stroke="#006c59" strokeWidth="7" strokeLinejoin="round"/>
      </g>
    </svg>
  );
}
