export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="ETHOS INSURANCE Cooperative Investment logo">
      <defs>
        <linearGradient id="plBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#14407a" /><stop offset="1" stopColor="#0b8f84" /></linearGradient>
        <linearGradient id="plGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8dc8a" /><stop offset="1" stopColor="#e8a317" /></linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill="url(#plBg)" />
      <path d="M24 10 L39 25 L33.5 30.5 L24 21 L14.5 30.5 L9 25 Z" fill="url(#plGold)" />
      <path d="M24 25 L33.5 34.5 L28.5 39.5 L24 35 L19.5 39.5 L14.5 34.5 Z" fill="#fff" fillOpacity=".92" />
    </svg>
  );
}

export default function Logo({ size = 36, wide = false }: { size?: number; wide?: boolean }) {
  return (
    <span className={"brandlogo" + (wide ? " wide" : "")}>
      <LogoMark size={size} />
      <span className="wm">
        <b style={{ fontSize: wide ? Math.max(17, size * 0.4) : Math.max(12.5, size * 0.37), letterSpacing: wide ? ".09em" : ".05em", whiteSpace: "nowrap" }}>ETHOS INSURANCE</b>
        <i style={{ fontSize: wide ? Math.max(9.6, size * 0.215) : Math.max(8.2, size * 0.2), letterSpacing: wide ? ".2em" : ".16em", whiteSpace: "nowrap" }}>COOPERATIVE INVESTMENT</i>
      </span>
    </span>
  );
}
