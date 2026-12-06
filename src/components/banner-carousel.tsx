'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from './icons';
import { cn } from '@/lib/cn';

interface Slide {
  title: string;
  body: string;
}

/**
 * Banner carousel. Manual control only, no auto-advance: moving content is a
 * common accessibility problem and the demo does not need it.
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
      className="overflow-hidden rounded-2xl border border-line bg-white"
    >
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700"
        >
          <Icon name="bulb" className="size-6" />
        </span>

        <div aria-live="polite" aria-atomic="true" className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            {t('slideOf', { current: index + 1, total })}
          </p>
          <h2 className="mt-0.5 text-base font-extrabold text-blue-950">{slide.title}</h2>
          <p className="text-sm text-muted">{slide.body}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="target grid place-items-center rounded-xl border border-border bg-white text-blue-700"
          >
            <span className="sr-only">{t('prev')}</span>
            <Icon name="back" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="target grid place-items-center rounded-xl border border-border bg-white text-blue-700"
          >
            <span className="sr-only">{t('next')}</span>
            <Icon name="chev" />
          </button>
          <ul className="ml-1 flex">
            {slides.map((item, dot) => (
              <li key={item.title}>
                <button
                  type="button"
                  aria-current={dot === index ? 'true' : undefined}
                  onClick={() => go(dot)}
                  className="target grid place-items-center"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'block size-2.5 rounded-full',
                      dot === index ? 'bg-blue-700' : 'bg-line',
                    )}
                  />
                  <span className="sr-only">{item.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
