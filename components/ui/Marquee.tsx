import { Sparkle } from 'lucide-react';
import { SITE } from '@/data/site';

const SEPARATOR = (
  <span className="px-4 md:px-7" aria-hidden>
    <Sparkle className="h-4 w-4 fill-current" strokeWidth={0} />
  </span>
);

/**
 * Full-bleed black ticker strip. The track renders two identical runs and
 * translates by -50%, producing a seamless infinite horizontal loop.
 * Pass `items` to override the default brand marquee copy.
 */
export function Marquee({ className, items }: { className?: string; items?: string[] }) {
  const phrases = items && items.length > 0 ? items : Array.from({ length: 6 }, () => SITE.marquee);

  const run = (key: string) => (
    <>
      {phrases.map((phrase, i) => (
        <span key={`${key}-${i}`} className="flex shrink-0 items-center">
          <span className="px-4 md:px-7">{phrase}</span>
          {SEPARATOR}
        </span>
      ))}
    </>
  );

  return (
    <div
      className={`relative overflow-hidden bg-ink py-3 text-paper md:py-4 ${className ?? ''}`}
      role="marquee"
      aria-label={`${phrases.join(', ')} — repeating`}
    >
      <div className="marquee-track animate-marquee font-display text-[22px] uppercase leading-none tracking-[0.02em] md:text-[32px]">
        {run('a')}
        {run('b')}
      </div>
    </div>
  );
}