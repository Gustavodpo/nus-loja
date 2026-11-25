/** Ícones de traço do mockup (24x24, stroke = currentColor). */
const paths = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  left: <path d="M19 12H5M11 6l-6 6 6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  truck: (<><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" /></>),
  pix: (<><path d="M12 3l9 9-9 9-9-9z" /><path d="M8 12l4-4 4 4-4 4z" /></>),
  card: (<><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></>),
  swap: <path d="M4 9h13l-3-3M20 15H7l3 3" />,
  lock: (<><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>),
  bag: (<><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 016 0v2" /></>),
  menu: <path d="M4 8h16M4 16h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  search: (<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></>),
  check: <path d="M5 12l5 5 9-10" />,
};
export type IconName = keyof typeof paths;

export function Icon({ name, style }: { name: IconName; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={style}>
      {paths[name]}
    </svg>
  );
}

export const Logo = ({ style }: { style?: React.CSSProperties }) => <span className="logo" style={style} />;
export const Sun = ({ className = "", style }: { className?: string; style?: React.CSSProperties }) => (
  <span className={`sun ${className}`} aria-hidden="true" style={style} />
);
