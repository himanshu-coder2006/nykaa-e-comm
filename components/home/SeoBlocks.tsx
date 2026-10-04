import Link from 'next/link';
import { Accordion } from '@/components/ui/Accordion';
import { SEO_BLOCKS } from '@/data/home';

export function SeoBlocks() {
  return (
    <section className="border-t border-line py-16 md:py-24">
      <div className="shell">
        <div className="grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-4">
            <p className="ui-label">More to explore</p>
            <h2 className="mt-4 text-sub">Everything else</h2>
            <p className="ui-meta mt-6 max-w-[320px]">
              Shortcuts into the corners of the store — tech for the desk, objects for the wall, and the
              labels worth watching.
            </p>
          </div>
          <div className="md:col-span-8">
            <Accordion
              defaultOpen={0}
              items={SEO_BLOCKS.map((block) => ({
                title: block.title,
                content: (
                  <div>
                    <p className="max-w-[640px]">{block.body}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {block.links.map((link) => (
                        <li key={`${block.title}-${link.href}`}>
                          <Link
                            href={link.href}
                            className="inline-block rounded-tab border border-line px-4 py-2 text-[12px] uppercase tracking-[0.1em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ),
              }))}
            />
          </div>
        </div>
      </div>
    </section>
  );
}