'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { STYLE_TILES, NAVRATRI_TILES, GUESTLIST_OFFERS } from '@/data/home';
import { BRAND_MAP } from '@/data/brands';
import { unsplash } from '@/data/images';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { FadeIn } from '@/components/ui/SectionHeading';
import { Marquee } from '@/components/ui/Marquee';

/* ------------------------------------------------------------ style tiles */

export function StyleTiles() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * (node.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <section className="py-16 md:py-24">
      <div className="shell">
        <SectionHeading
          eyebrow="The Occasion Edit"
          heading="Styles To Celebrate In"
          description="Festive kurtas, anarkalis, tote bags, jewellery sets, serveware, wide-leg jeans, bras, salwar suits, heels and crop tops — the pieces that carry a celebration."
          action={
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                className="rounded-tab border border-line px-5 py-2.5 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                className="rounded-tab border border-line px-5 py-2.5 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              >
                Next
              </button>
            </div>
          }
        />
      </div>

      <div
        ref={scrollRef}
        className="hide-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--shell-pad)] pb-2"
        style={{ scrollPaddingLeft: 'var(--shell-pad)' }}
      >
        {STYLE_TILES.map((tile, index) => (
          <FadeIn
            key={`${tile.title}-${index}`}
            delay={(index % 5) * 0.04}
            className="w-[62vw] shrink-0 snap-start xs:w-[44vw] md:w-[26vw] lg:w-[18vw]"
          >
            <Link href={tile.href} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-mist">
                <Image
                  src={tile.image}
                  alt={tile.title}
                  fill
                  sizes="(max-width: 768px) 60vw, 20vw"
                  className="object-cover transition-transform duration-[600ms] ease-snap group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent p-4">
                  <h3 className="font-display text-[22px] uppercase leading-none text-paper">{tile.title}</h3>
                </div>
              </div>
            </Link>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------- brand guestlist */

export function BrandGuestlist() {
  return (
    <section className="bg-mist py-16 md:py-24">
      <div className="shell">
        <SectionHeading
          eyebrow="Partner Labels"
          heading="The Big Brand Guestlist"
          description="H&M, Nike, Cider, Puma, U.S. Polo Assn., Libas, Twenty Dresses, NYKD, Autumnlane and Carlton London — the houses that anchor the REFLECT floor."
          align="split-left"
        />

        <div className="mt-12 grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-5">
          {GUESTLIST_OFFERS.map((item, index) => {
            const brand = BRAND_MAP[item.href.replace('/brands/', '')];
            return (
              <FadeIn key={item.brand} delay={(index % 5) * 0.04}>
                <Link
                  href={item.href}
                  className="group flex h-full flex-col justify-between rounded-card border border-line bg-paper p-5 transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-paper"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-display text-[26px] uppercase leading-none">{item.brand}</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden
                    />
                  </div>
                  <div className="mt-8">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-tab bg-mist">
                      <Image
                        src={brand ? unsplash(brand.image, 500, 375) : unsplash('1556905055-8f358a7a47b2', 500, 375)}
                        alt={`${item.brand} at REFLECT`}
                        fill
                        sizes="240px"
                        className="object-cover transition-transform duration-500 ease-snap group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-4 text-[12px] font-medium uppercase tracking-[0.1em]">{item.offer}</p>
                  </div>
                </Link>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ navratri */

export function NavratriEdit() {
  return (
    <>
      <Marquee />
      <section className="py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Nine Nights, Nine Looks"
            heading="Navratri Celebration"
            description="Vibrant hues, kedia tops, silk sarees, sharara sets, ghagra cholis, dupattas, garba-ready kids, men's celebration wear, mirror work and batuas with potlis."
          />

          <div className="mt-12 grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-5">
            {NAVRATRI_TILES.map((tile, index) => (
              <FadeIn key={`${tile.title}-${index}`} delay={(index % 5) * 0.04}>
                <Link href={tile.href} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-mist">
                    <Image
                      src={tile.image}
                      alt={tile.title}
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 20vw"
                      className="object-cover transition-transform duration-[600ms] ease-snap group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-paper">
                      {tile.offer}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 to-transparent p-4">
                      <h3 className="font-display text-[20px] uppercase leading-none text-paper">{tile.title}</h3>
                    </div>
                  </div>
                </Link>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}