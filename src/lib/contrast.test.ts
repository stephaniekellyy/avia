import { describe, expect, it } from 'vitest';
import { contrastRatio, formatRatio, hexToRgb, relativeLuminance } from './contrast';
import { palette, requiredRatio, tokenPairs } from './tokens';

describe('contrast primitives', () => {
  it('parses 6-digit and 3-digit hex', () => {
    expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb('fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb('#062B5B')).toEqual({ r: 6, g: 43, b: 91 });
  });

  it('rejects malformed hex', () => {
    expect(() => hexToRgb('#12345')).toThrow();
    expect(() => hexToRgb('nope')).toThrow();
  });

  it('computes known luminance endpoints', () => {
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 5);
  });

  it('computes the known black/white ratio of 21:1', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 2);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#062B5B', '#FFFFFF')).toBeCloseTo(
      contrastRatio('#FFFFFF', '#062B5B'),
      10,
    );
  });

  it('never overstates a ratio when formatting', () => {
    expect(formatRatio(4.499)).toBe('4.49:1');
  });
});

describe('Avia palette meets WCAG 2.2 AA', () => {
  it.each(tokenPairs)(
    '$name: $foreground on $background satisfies $requirement',
    ({ foreground, background, requirement }) => {
      const ratio = contrastRatio(palette[foreground], palette[background]);
      expect(ratio).toBeGreaterThanOrEqual(requiredRatio[requirement]);
    },
  );

  // Printed so the measured values land in CI output and can be quoted in the
  // design-system page and the project report.
  it('reports every measured ratio', () => {
    const report = tokenPairs.map((pair) => {
      const ratio = contrastRatio(palette[pair.foreground], palette[pair.background]);
      return `${pair.foreground} on ${pair.background} = ${formatRatio(ratio)} (needs ${requiredRatio[pair.requirement]}:1) - ${pair.name}`;
    });
    // eslint-disable-next-line no-console
    console.log('\nAvia contrast report:\n' + report.join('\n'));
    expect(report).toHaveLength(tokenPairs.length);
  });
});
