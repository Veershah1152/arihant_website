import { Link } from 'react-router-dom';

export default function BrandLogo({ variant = 'dark', size = 'md', to = '/' }) {
  const textColor = variant === 'light' ? 'text-ivory' : 'text-emeraldDeep';
  const subColor = variant === 'light' ? 'text-goldLight/85' : 'text-goldDark';
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  const titleSize =
    size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-3xl' : 'text-2xl';

  const content = (
    <div className="inline-flex items-center gap-2.5 select-none group">
      <svg
        viewBox="0 0 48 48"
        className={`${iconSize} shrink-0 transition-transform duration-500 group-hover:scale-105`}
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="42"
          height="42"
          rx="12"
          fill={variant === 'light' ? '#162620' : '#162620'}
          stroke="#B89352"
          strokeWidth="1.5"
        />
        <path
          d="M24 10L34 36H29.6L27.4 30H20.6L18.4 36H14L24 10ZM24 17.4L21.7 26H26.3L24 17.4Z"
          fill="#D4B57E"
        />
        <path d="M16 14C19 12 22 10.5 24 8C26 10.5 29 12 32 14" stroke="#B89352" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-serif font-semibold tracking-[0.18em] uppercase ${titleSize} ${textColor}`}>
          Arihant
        </span>
        <span className={`text-[9px] font-semibold uppercase tracking-[0.28em] mt-0.5 ${subColor}`}>
          Luxury Gifting
        </span>
      </div>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}
