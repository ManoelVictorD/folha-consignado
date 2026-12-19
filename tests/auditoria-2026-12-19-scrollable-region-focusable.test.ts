/**
 * Regressão auditoria especializada 19/12/2026 (AUD-04): axe serious
 * scrollable-region-focusable na grade de conferência em tablet/mobile.
 * Região rolável precisa ser focável por teclado e ter nome acessível.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const app = readFileSync("src/App.tsx", "utf8");

describe("auditoria 19/12/2026: scrollable-region-focusable", () => {
  it("toda .tabela-rolavel é focável, região nomeada", () => {
    const regioes = app.match(/className="tabela-rolavel"[^>]*>/g) ?? [];
    expect(regioes.length).toBeGreaterThan(0);
    for (const r of regioes) {
      expect(r).toContain("tabIndex={0}");
      expect(r).toContain('role="region"');
      expect(r).toContain("aria-label=");
    }
  });
});
