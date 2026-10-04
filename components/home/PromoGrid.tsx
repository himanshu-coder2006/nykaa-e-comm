import { FadeIn } from '@/components/ui/SectionHeading';
import { PromoCard } from '@/components/ui/PromoCard';
import { PROMO_CARDS } from '@/data/home';

const TALL = PROMO_CARDS.filter((card) => !card.wide);
const WIDE = PROMO_CARDS.filter((card) => card.wide);

export function PromoGrid() {
  return (
    <section className="pb-4">
      <div className="shell grid gap-4 md:gap-5 lg:grid-cols-2">
        {TALL.map((card, index) => (
          <FadeIn key={card.title} delay={index * 0.08}>
            <PromoCard card={card} priority={index < 2} />
          </FadeIn>
        ))}
      </div>

      <div className="shell mt-4 grid gap-4 md:mt-5 md:gap-5">
        {WIDE.map((card, index) => (
          <FadeIn key={card.title} delay={index * 0.08}>
            <PromoCard card={card} />
          </FadeIn>
        ))}
      </div>
    </section>
  );
}