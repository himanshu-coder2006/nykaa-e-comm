import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import { FadeIn } from '@/components/ui/SectionHeading';
import { HERO } from '@/data/home';

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-14 pt-10 md:pb-20 md:pt-14">
      {/* oversized photo on the right — the heading overlaps it on desktop */}
      <div className="shell relative">
        <div className="relative lg:absolute lg:inset-y-0 lg:right-[var(--shell-pad)] lg:top-0 lg:w-[46%]">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-cardlg bg-mist lg:h-full lg:aspect-auto lg:rounded-l-[24px] lg:rounded-r-none">
            <Image
              src={HERO.image}
              alt={HERO.imageAlt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 46vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="relative z-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <FadeIn y={18}>
              <p className="ui-label">{HERO.kicker}</p>
            </FadeIn>

            <FadeIn y={30} delay={0.05}>
              <h1 className="mt-5 text-display">
                {HERO.heading.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h1>
            </FadeIn>

            <FadeIn y={24} delay={0.12}>
              <p className="ui-meta mt-8 max-w-[420px] text-[13px]">{HERO.body}</p>
            </FadeIn>

            <FadeIn y={24} delay={0.18}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <ButtonLink href={HERO.primary.href} size="md">
                  {HERO.primary.label}
                </ButtonLink>
                <ButtonLink href={HERO.secondary.href} variant="secondary" size="md">
                  {HERO.secondary.label}
                </ButtonLink>
              </div>
            </FadeIn>

            <FadeIn y={20} delay={0.24}>
              <dl className="mt-14 grid max-w-[560px] grid-cols-3 gap-4 border-t border-line pt-7">
                {HERO.stats.map((stat) => (
                  <div key={stat.label}>
                    <dt className="sr-only">{stat.label}</dt>
                    <dd>
                      <span className="block font-display text-[30px] uppercase leading-none md:text-[40px]">
                        {stat.value}
                      </span>
                      <span className="mt-2 block text-[10px] uppercase tracking-[0.14em] text-muted">
                        {stat.label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}