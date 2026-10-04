import type { InfoPageContent } from '@/data/content';

/** Long-form editorial body: alternating prose and bulleted blocks. */
export function InfoPageView({ page }: { page: InfoPageContent }) {
  return (
    <div>
      <div className="space-y-12 md:space-y-16">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-[clamp(24px,3.2vw,38px)] uppercase leading-[0.95]">
              {section.heading}
            </h2>
            <div className="mt-5 space-y-4">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 32)} className="text-[14px] leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
            </div>
            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-6 space-y-px overflow-hidden rounded-card border border-line bg-line">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-3 bg-paper px-5 py-4 text-[13px] leading-relaxed">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}