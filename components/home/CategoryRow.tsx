import { FadeIn } from '@/components/ui/SectionHeading';
import { CategoryCard } from '@/components/ui/CategoryCard';
import { CATEGORY_TILES } from '@/data/home';

export function CategoryRow() {
  return (
    <div className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-5">
      {CATEGORY_TILES.map((tile, index) => (
        <FadeIn key={tile.title} delay={(index % 5) * 0.05}>
          <CategoryCard tile={tile} size="slim" ratio="aspect-square" />
        </FadeIn>
      ))}
    </div>
  );
}