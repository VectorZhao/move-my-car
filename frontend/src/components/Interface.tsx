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
    <svg className="parking-art" viewBox="0 0 520 340" fill="none" aria-hidden="true">
      <defs>
        <pattern id="parking-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" stroke="#B3D0BC" strokeOpacity=".11"/></pattern>
      </defs>
      <rect width="520" height="340" rx="24" fill="url(#parking-grid)"/>
      <path d="M-8 74h536M-8 91h536" stroke="#9ABAA7" strokeOpacity=".28"/>
      <path d="M0 82h520" stroke="#C8DCCB" strokeOpacity=".55" strokeDasharray="22 15"/>
      <path d="M50 340V112h420v228M190 112v228m140-228v228" stroke="#A7C7B4" strokeOpacity=".42" strokeWidth="1.6"/>
      <path d="M190 340V112h140v228" stroke="#B4E2A9" strokeWidth="2.5" strokeLinecap="round"/>
      <g transform="translate(214 132)">
        <rect x="4" y="8" width="88" height="180" rx="29" fill="#112720" opacity=".8"/>
        <rect x="5" y="2" width="85" height="178" rx="27" fill="#B8DBAD" stroke="#E3F2D7" strokeWidth="2"/>
        <path d="M14 55l8-29c14-7 39-7 52 0l7 29c-19-4-48-4-67 0Zm3 85c19 4 43 4 60 0l-4 15c-14 7-39 7-52 0Z" fill="#203C32"/>
        <path d="M13 68v60m69-60v60" stroke="#709E76" strokeWidth="3"/>
        <path d="M14 23l10-8m49 8-10-8M14 163l10 8m49-8-10 8" stroke="#EAF7DE" strokeWidth="3" strokeLinecap="round"/>
        <path d="M0 63h7m79 0h8" stroke="#B8DBAD" strokeWidth="5" strokeLinecap="round"/>
      </g>
      <text x="84" y="311" fill="#8FAE9A" fontFamily="monospace" fontSize="13" letterSpacing="2">A / 01</text>
      <text x="364" y="311" fill="#8FAE9A" fontFamily="monospace" fontSize="13" letterSpacing="2">A / 03</text>
      <g transform="translate(53 19)"><rect width="36" height="36" rx="9" stroke="#A2CDB0"/><text x="11" y="26" fontFamily="system-ui" fontWeight="700" fontSize="24" fill="#B8DBAD">P</text></g>
      <path d="M410 37h48m-10-10 10 10-10 10" stroke="#B8DBAD" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
