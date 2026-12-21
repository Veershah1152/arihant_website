import { Link } from 'react-router-dom';
import { Gift } from 'lucide-react';

export default function BrandLogo({ variant = 'dark', size = 'md', to = '/' }) {
  const isLight = variant === 'light';
  const textColor = isLight ? 'text-light-inverse-on-surface' : 'text-light-on-surface';
  const subColor = isLight ? 'text-accent' : 'text-light-secondary';
  const circleSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-[18px] w-[18px]';
  const titleSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-[28px]' : 'text-[22px]';

  const content = (
    <div className="inline-flex items-center gap-2.5 shrink-0 select-none group">
      <span
        className={`${circleSize} rounded-full bg-light-primary text-light-on-primary flex items-center justify-center transition-transform duration-state-change group-hover:scale-105 ${
          isLight ? 'ring-1 ring-accent/50' : ''
        }`}
      >
        <Gift className={iconSize} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="flex flex-col leading-none">
        <span
          className={`font-headline font-semibold tracking-wider uppercase ${titleSize} ${textColor}`}
        >
          Arihant
        </span>
        <span
          className={`font-label text-[10px] font-bold uppercase tracking-[0.2em] mt-1 ${subColor}`}
        >
          Atelier of Gifting
        </span>
      </div>
    </div>
  );

  return to ? (
    <Link
      to={to}
      className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
    >
      {content}
    </Link>
  ) : (
    content
  );
}
