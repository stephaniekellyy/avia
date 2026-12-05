'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

interface Slide {
  title: string;
  body: string;
}

/**
 * Simple banner carousel for the landing page.
 *
 * Manual control only, no auto-advance: moving content is a common
 * accessibility problem and the demo does not need it.
 */
export function BannerCarousel({ slides }: { slides: Slide[] }) {
  const t = useTranslations('landing');
  const [index, setIndex] = React.useState(0);
  const total = slides.length;

  const go = (next: number) => setIndex(((next % total) + total) % total);
  const slide = slides[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t('carouselLabel')}
      className="overflow-hidden rounded-card border border-border"
    >
      <div className="bg-blue-700 p-6 text-white sm:p-8">
        <div aria-live="polite" aria-atomic="true">
          <p className="text-sm text-white/90">
            {t('slideOf', { current: index + 1, total })}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">{slide.title}</h2>
          <p className="mt-2 max-w-prose text-white/95">{slide.body}</p>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="target rounded-card border border-white/70 px-3 text-white hover:bg-white/10"
          >
            <span className="sr-only">{t('prev')}</span>
            <span aria-hidden="true">&larr;</span>
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="target rounded-card border border-white/70 px-3 text-white hover:bg-white/10"
          >
            <span className="sr-only">{t('next')}</span>
            <span aria-hidden="true">&rarr;</span>
          </button>

          <div className="ml-2 flex gap-2">
            {slides.map((item, i) => (
              // A small visual dot inside a full 44px target, so the control
              // stays easy to hit (WCAG 2.5.8) without looking oversized.
              <button
                key={item.title}
                type="button"
                aria-current={i === index ? 'true' : undefined}
                onClick={() => go(i)}
                className="target grid place-items-center rounded-card"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'block size-3 rounded-full border border-white',
                    i === index ? 'bg-white' : 'bg-transparent',
                  )}
                />
                <span className="sr-only">{item.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
