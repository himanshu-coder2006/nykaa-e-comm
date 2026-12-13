'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cx } from '@/lib/format';

interface FadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: 'div' | 'section' | 'li' | 'article' | 'header';
}

/** Subtle fade-up on scroll, fires once. */
export function FadeIn({ children, className, delay = 0, y = 26, as = 'div' }: FadeInProps) {
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0, 0, 1] }}
    >
      {children}
    </MotionTag>
  );
}

interface SectionHeadingProps {
  heading: string;
  description?: string;
  align?: 'split-right' | 'split-left' | 'stack';
  className?: string;
  eyebrow?: string;
  action?: ReactNode;
}

/**
 * Editorial section header: huge uppercase heading on one side, small 11px
 * description paragraph on the opposite side.
 */
export function SectionHeading({
  heading,
  description,
  align = 'split-right',
  className,
  eyebrow,
  action,
}: SectionHeadingProps) {
  if (align === 'stack') {
    return (
      <div className={cx('flex flex-col gap-6', className)}>
        <div className="md:max-w-[820px]">
          {eyebrow && <p className="ui-label mb-4">{eyebrow}</p>}
          <h2 className="text-section">{heading}</h2>
        </div>
        {description && <p className="ui-meta max-w-[620px]">{description}</p>}
        {action}
      </div>
    );
  }

  const descriptionFirst = align === 'split-left';

  return (
    <div className={cx('flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12', className)}>
      <div className={cx('md:max-w-[840px]', descriptionFirst ? 'md:order-2 md:text-right' : 'md:order-1')}>
        {eyebrow && <p className="ui-label mb-4">{eyebrow}</p>}
        <h2 className="text-section">{heading}</h2>
        {action && <div className="mt-7">{action}</div>}
      </div>
      {description && (
        <p
          className={cx(
            'ui-meta max-w-[380px] md:pb-2',
            descriptionFirst ? 'md:order-1' : 'md:order-2 md:text-right'
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}