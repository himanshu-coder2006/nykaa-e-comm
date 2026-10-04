import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import { FadeIn } from '@/components/ui/SectionHeading';

/**
 * Full-bleed black section: rounded light image card on the left, big uppercase
 * heading + small paragraph + CTA on the right.
 */
export function DarkSection({
  heading,
  body,
  cta,
  href,
  image,
  imageAlt,
}: {
  heading: string;
  body: string;
  cta: string;
  href: string;
  image: string;
  imageAlt?: string;
}) {
  return (
    <section className="bg-ink py-16 text-paper md:py-24">
      <div className="shell">
        <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
          <FadeIn className="md:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-mist md:aspect-[5/6]">
              <Image
                src={image}
                alt={imageAlt ?? `${heading} — editorial photo`}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </FadeIn>

          <FadeIn className="md:col-span-6 md:col-start-7" delay={0.1}>
            <p className="ui-label text-paper/45">The Edit</p>
            <h2 className="mt-5 text-section">{heading}</h2>
            <p className="ui-meta mt-6 max-w-[420px] text-paper/60">{body}</p>
            <ButtonLink href={href} variant="inverse" size="md" className="mt-9">
              {cta}
            </ButtonLink>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}