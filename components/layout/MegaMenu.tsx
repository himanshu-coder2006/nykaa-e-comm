'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { MEGA_FEATURE, MEGA_MENU } from '@/data/site';
import { unsplash } from '@/data/images';

const FEATURE_IMAGE = unsplash(MEGA_FEATURE.image, 700, 500);

/** White full-width mega menu with 6 link columns plus a feature card. */
export function MegaMenu() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className="absolute inset-x-0 top-full hidden border-b border-line bg-paper lg:block"
    >
      <div className="shell grid grid-cols-12 gap-10 py-12">
        <div className="col-span-9 grid grid-cols-6 gap-8">
          {MEGA_MENU.map((column) => (
            <div key={column.heading}>
              <Link
                href={column.href}
                className="nav-underline inline-block font-display text-[20px] uppercase leading-none"
              >
                {column.heading}
              </Link>
              <ul className="mt-5 space-y-2.5">
                {column.links.map((link) => (
                  <li key={`${column.heading}-${link.href}`}>
                    <Link
                      href={link.href}
                      className="text-[12px] text-muted transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Link href={MEGA_FEATURE.href} className="group col-span-3 block">
          <div className="relative aspect-[7/5] overflow-hidden rounded-card bg-mist">
            <Image
              src={FEATURE_IMAGE}
              alt={MEGA_FEATURE.heading}
              fill
              sizes="300px"
              className="object-cover transition-transform duration-500 ease-snap group-hover:scale-105"
            />
          </div>
          <p className="mt-4 font-display text-[22px] uppercase leading-none">{MEGA_FEATURE.heading}</p>
          <p className="ui-meta mt-2">{MEGA_FEATURE.body}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em]">
            {MEGA_FEATURE.cta}
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
          </span>
        </Link>
      </div>
    </motion.div>
  );
}