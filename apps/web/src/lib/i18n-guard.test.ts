// SALVAGUARDA i18n (decidido 2026-11-05): evita que se cuele texto de cara al usuario HARDCODEADO
// (sin pasar por `t()`/`copy()` de `lib/i18n.ts`). Biome no tiene una regla equivalente a
// `jsx-no-literals`, así que parseamos cada .tsx con el API del compilador de TypeScript (robusto:
// ignora comentarios y lógica) y marcamos dos clases de literal de UI de alta señal:
//   1. TEXTO JSX literal entre tags (`<p>Hola</p>`) con ≥2 letras → debería ser `{t(...)}`.
//   2. Atributos `aria-label|placeholder|alt|title` con string literal → deberían ser `{t(...)}`.
//
// ALCANCE (acotado a propósito, para alta confianza y poco ruido):
//   - Solo `apps/web/src/**/*.tsx`.
//   - EXCLUYE `mockups/` (usan el helper bilingüe `mt()` por decisión) y `*.test.tsx`.
//   - EXCLUYE `components/ui/` (shadcn generado).
// Si un literal es legítimo (marca, símbolo…), añádelo a `ALLOWLIST`.
//
// Detecta Fase 1 (lo que posee el frontend). NO cubre server/packages (texto en español que la UI aún
// pinta crudo vía `error.message`) — eso es Fase 2 (ver Pendientes.md).

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// Los tests del paquete corren con cwd = apps/web (pnpm -r / --filter), así que src está en ./src.
const SRC_DIR = join(process.cwd(), "src");
const ATTRS = new Set(["aria-label", "placeholder", "alt", "title"]);

/** Literales aceptados (marca/wordmark, idénticos en ambos idiomas). Formato: texto exacto ya recortado. */
const ALLOWLIST = new Set<string>(["An Honest Job", "AHJ"]);

/** ¿El texto tiene contenido de idioma (≥2 letras seguidas)? Descarta símbolos/números/emojis sueltos. */
function hasWords(text: string): boolean {
  return /\p{L}{2,}/u.test(text);
}

function tsxFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (entry.name === "mockups" || entry.name === "ui") continue; // fuera de alcance
      out.push(...tsxFiles(full));
    } else if (entry.name.endsWith(".tsx") && !entry.name.includes(".test.")) {
      out.push(full);
    }
  }
  return out;
}

function violationsIn(file: string): string[] {
  const source = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const rel = file.slice(SRC_DIR.length + 1);

  const visit = (node: ts.Node): void => {
    if (ts.isJsxText(node)) {
      const text = node.text.trim();
      if (hasWords(text) && !ALLOWLIST.has(text)) found.push(`${rel}: texto JSX «${text}»`);
    } else if (ts.isJsxAttribute(node) && node.initializer) {
      const name = node.name.getText(sf);
      if (ATTRS.has(name) && ts.isStringLiteral(node.initializer)) {
        const text = node.initializer.text.trim();
        if (hasWords(text) && !ALLOWLIST.has(text)) found.push(`${rel}: ${name}="${text}"`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}

describe("salvaguarda i18n — sin texto de UI hardcodeado fuera de t()/copy()", () => {
  it("ningún .tsx (salvo mockups/ui/tests) tiene texto JSX o aria/placeholder/alt/title literal", () => {
    const violations = tsxFiles(SRC_DIR).flatMap(violationsIn);
    expect(violations, `Literales de UI sin t():\n${violations.join("\n")}`).toEqual([]);
  });
});
