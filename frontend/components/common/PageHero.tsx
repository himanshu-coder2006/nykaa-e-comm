import Image from 'next/image';
import { Breadcrumbs, type Crumb } from '@/components/ui/Breadcrumbs';
import { FadeIn } from '@/components/ui/SectionHeading';

/** Shared hero for category, brand and editorial listing pages. */
export function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageAlt,
  crumbs,
  meta,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  crumbs?: Crumb[];
  meta?: string;
}) {
  return (
    <section className="pb-12 pt-8 md:pb-16 md:pt-10">
      <div className="shell">
        {crumbs && <Breadcrumbs items={crumbs} className="mb-8 md:mb-12" />}

        <div className="grid items-end gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-7">
            {eyebrow && (
              <FadeIn y={14}>
                <p className="ui-label">{eyebrow}</p>
              </FadeIn>
            )}
            <FadeIn y={26} delay={0.05}>
              <h1 className="mt-4 text-section">{title}</h1>
            </FadeIn>
            {description && (
              <FadeIn y={20} delay={0.1}>
                <p className="ui-meta mt-6 max-w-[520px] text-[13px]">{description}</p>
              </FadeIn>
            )}
            {meta && (
              <FadeIn y={18} delay={0.14}>
                <p className="mt-6 text-[12px] uppercase tracking-[0.12em] text-muted">{meta}</p>
              </FadeIn>
            )}
          </div>

          {image && (
            <FadeIn className="md:col-span-5" delay={0.12}>
              <div className="relative aspect-[5/4] overflow-hidden rounded-card bg-mist md:aspect-[4/3]">
                <Image
                  src={image}
                  alt={imageAlt ?? title}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </FadeIn>
          )}
        </div>
      </div>
    </section>
  );
}