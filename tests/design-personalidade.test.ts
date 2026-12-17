import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão de personalidade (AUD-01): mesa do DP com papel de holerite
// bege-listrado, tinta azul-caneta e carimbo verde — nunca Armadaine.
const css = readFileSync('src/index.css', 'utf8');

describe('personalidade — mesa do DP', () => {
  it('tokens de holerite, tinta e carimbo presentes', () => {
    expect(css).toContain('--papel: #f7f1de');
    expect(css).toContain('--tinta: #1d3f8f');
    expect(css).toContain('--carimbo: #1e7d46');
    expect(css).toContain('repeating-linear-gradient');
  });
  it('sem paleta Armadaine', () => {
    expect(css.toLowerCase()).not.toContain('#0a1628');
    expect(css.toLowerCase()).not.toContain('#00d4b8');
    expect(css.toLowerCase()).not.toContain('#ffb020');
  });
});
