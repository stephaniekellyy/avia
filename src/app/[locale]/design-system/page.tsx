import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableScroll } from '@/components/ui/table-scroll';
import { contrastRatio, formatRatio } from '@/lib/contrast';
import { palette, requiredRatio, tokenPairs } from '@/lib/tokens';

/**
 * Living documentation for the Avia design system, and the surface the axe
 * accessibility suite runs against. Contrast ratios are computed at render
 * time from the same tokens the tests assert, so this page cannot drift out
 * of sync with the real values.
 */
export default async function DesignSystemPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('designSystem');
  const tStatus = await getTranslations('status');

  const rows = tokenPairs.map((pair) => {
    const ratio = contrastRatio(palette[pair.foreground], palette[pair.background]);
    const required = requiredRatio[pair.requirement];
    return { ...pair, ratio, required, passes: ratio >= required };
  });

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <section aria-labelledby="palette-heading">
        <h2 id="palette-heading" className="text-2xl font-semibold">
          {t('paletteHeading')}
        </h2>

        <div className="mt-4">
          <TableScroll label={t('paletteTable')}>
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-blue-50">
              <tr>
                <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                  {t('colPair')}
                </th>
                <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                  {t('colMeasured')}
                </th>
                <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                  {t('colRequired')}
                </th>
                <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                  {t('colResult')}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row" className="border-b border-border px-4 py-3 font-normal">
                    {/*
                      A non-text swatch on purpose. Rendering sample text in
                      these colours would make small body text out of pairs
                      that are only ever used for borders, icons and focus
                      rings, which axe correctly reports as a 1.4.3 failure.
                      The swatch is decorative: the measured ratio in the next
                      column carries the information.
                    */}
                    <span
                      aria-hidden="true"
                      className="mr-2 inline-flex h-5 w-8 shrink-0 items-center justify-center rounded align-middle"
                      style={{
                        backgroundColor: palette[row.background],
                        border: `1px solid ${palette.border}`,
                      }}
                    >
                      <span
                        className="block h-2.5 w-5 rounded-sm"
                        style={{ backgroundColor: palette[row.foreground] }}
                      />
                    </span>
                    {row.name}
                  </th>
                  <td className="border-b border-border px-4 py-3 tabular-nums">
                    {formatRatio(row.ratio)}
                  </td>
                  <td className="border-b border-border px-4 py-3 tabular-nums">
                    {row.required.toFixed(1)}:1
                  </td>
                  <td className="border-b border-border px-4 py-3">
                    <StatusBadge
                      tone={row.passes ? 'success' : 'danger'}
                      label={row.passes ? t('pass') : t('fail')}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </TableScroll>
        </div>
      </section>

      <section aria-labelledby="typography-heading">
        <h2 id="typography-heading" className="text-2xl font-semibold">
          {t('typographyHeading')}
        </h2>
        <div className="mt-4 space-y-2">
          <p className="text-3xl font-bold">Aa 32 - Judul halaman / Page title</p>
          <p className="text-2xl font-semibold">Aa 24 - Judul bagian / Section</p>
          <p className="text-xl font-semibold">Aa 20 - Kartu / Card title</p>
          <p className="text-base">Aa 16 - Teks isi / Body text</p>
          <p className="text-sm">Aa 14 - Keterangan / Caption</p>
        </div>
      </section>

      <section aria-labelledby="buttons-heading">
        <h2 id="buttons-heading" className="text-2xl font-semibold">
          {t('buttonsHeading')}
        </h2>
        <p className="mt-2 max-w-prose text-sm">{t('targetNote')}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary 44px</Button>
          <Button variant="secondary">Secondary 44px</Button>
          <Button variant="ghost">Ghost 44px</Button>
          <Button variant="primary" size="large">
            Help 48px
          </Button>
          <Button variant="danger" size="large">
            SOS 48px
          </Button>
        </div>
      </section>

      <section aria-labelledby="status-heading">
        <h2 id="status-heading" className="text-2xl font-semibold">
          {t('statusHeading')}
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <StatusBadge tone="info" label={tStatus('sent')} />
          <StatusBadge tone="progress" label={tStatus('accepted')} />
          <StatusBadge tone="progress" label={tStatus('onTheWay')} />
          <StatusBadge tone="success" label={tStatus('completed')} />
          <StatusBadge tone="warning" label={tStatus('degraded')} />
          <StatusBadge tone="danger" label={tStatus('outOfService')} />
        </div>
      </section>

      <Card>
        <CardTitle as="h2">WCAG 2.2 AA</CardTitle>
        <CardBody>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>1.4.1 Use of Colour - every status carries an icon and a text label.</li>
            <li>1.4.3 Contrast (Minimum) - asserted in src/lib/contrast.test.ts.</li>
            <li>1.4.4 Resize Text - no maximum-scale lock, text scales to 200%.</li>
            <li>1.4.11 Non-text Contrast - control borders meet 3:1.</li>
            <li>2.1.1 Keyboard - all controls reachable, drawer traps and restores focus.</li>
            <li>2.4.1 Bypass Blocks - skip link to main content.</li>
            <li>2.4.7 Focus Visible - 3px blue-500 ring with 2px offset.</li>
            <li>2.5.8 Target Size - 44px minimum, 48px for help and SOS.</li>
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
