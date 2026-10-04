'use client';

import { useMemo, useState } from 'react';
import { FilterTabs } from '@/components/ui/FilterTabs';
import { ProductGrid } from '@/components/product/ProductGrid';
import { HOME_TABS } from '@/data/product-seeds';
import { getProductsByPlp } from '@/lib/catalog';

const TAB_ITEMS = HOME_TABS.map((tab) => ({ key: tab.key, label: tab.label }));

export function CollectionTabs() {
  const [active, setActive] = useState<string>(HOME_TABS[0].key);

  const products = useMemo(() => {
    const tab = HOME_TABS.find((t) => t.key === active) ?? HOME_TABS[0];
    return tab.plp.flatMap((plp) => getProductsByPlp(plp)).slice(0, 8);
  }, [active]);

  return (
    <>
      <FilterTabs
        items={TAB_ITEMS}
        active={active}
        onChange={setActive}
        className="mt-10"
        ariaLabel="Collection categories"
      />
      <div className="mt-10 md:mt-12">
        <ProductGrid products={products} columns={4} />
      </div>
    </>
  );
}