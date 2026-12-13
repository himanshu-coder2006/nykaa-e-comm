'use client';

import { useEffect, useState } from 'react';

/** SSR-safe media query hook — returns false on the server, hydrates on mount. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const list = window.matchMedia(query);
    setMatches(list.matches);
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** true from the 768px breakpoint up */
export const useIsDesktop = () => useMediaQuery('(min-width: 768px)');