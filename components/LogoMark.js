// I drew this logo for the project, a taped up picture.
export default function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="5" y="7" width="22" height="21" rx="3" fill="#147f53" transform="rotate(-7 16 17)" />
      <g transform="rotate(4 16 16)">
        <rect x="6.5" y="5.5" width="19" height="21" rx="2.2" fill="#fffdf7" stroke="#0c3f2d" strokeWidth="1.8" />
        <rect x="9" y="8" width="14" height="12.5" rx="1" fill="#d8f3e4" />
        <path d="M9 18.5 13.2 14l3.1 3.1 2.2-2.2L23 19.3v1.2H9z" fill="#147f53" />
        <circle cx="19.4" cy="11.4" r="1.6" fill="#f59e0b" />
      </g>
      <rect x="10.5" y="2.6" width="11" height="4.4" rx="0.6" fill="#fcd34d" opacity="0.92" transform="rotate(-9 16 4.8)" />
    </svg>
  );
}
