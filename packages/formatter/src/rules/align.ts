/**
 * Rule: column alignment in SELECT lists.
 * When alignColumns = true, pads column aliases so the AS keyword
 * and alias align vertically.
 *
 * Example:
 *   SELECT
 *       t.nome          AS Nome,
 *       t.valor_total   AS ValorTotal,
 *       t.id            AS Id
 *
 * Only activates when FormatOptions.alignColumns = true.
 * When false, this rule is a no-op.
 */

import { FormatOptions } from "../types";

export function applyColumnAlignment(sql: string, opts: FormatOptions): string {
  if (!opts.alignColumns) return sql;

  const lines = sql.split("\n");
  return alignSelectBlock(lines).join("\n");
}

/** Find contiguous SELECT column lines and align their AS clauses */
function alignSelectBlock(lines: string[]): string[] {
  const result: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (/^\s+(SELECT|select)\s*$/i.test(line) || /^\s*SELECT\s*$/i.test(line)) {
      result.push(line);
      i++;
      // Collect column lines until we hit a non-column line
      const colLines: string[] = [];
      while (i < lines.length && isColumnLine(lines[i])) {
        colLines.push(lines[i]);
        i++;
      }
      result.push(...alignAsKeyword(colLines));
      continue;
    }
    result.push(line);
    i++;
  }

  return result;
}

function isColumnLine(line: string): boolean {
  const trimmed = line.trim();
  // Column lines are indented and don't start with a top-level keyword
  const topKeywords = /^(FROM|WHERE|GROUP|ORDER|HAVING|JOIN|INNER|LEFT|RIGHT|ON|AND|OR|SELECT|UNION|--)/i;
  return trimmed.length > 0 && !topKeywords.test(trimmed);
}

function alignAsKeyword(lines: string[]): string[] {
  // Find maximum column expression length (before AS)
  let maxExprLen = 0;
  const parsed = lines.map((line) => {
    const match = line.match(/^(\s*)(.+?)\s+(AS\s+\S+,?)$/i);
    if (!match) return { line, indent: "", expr: line.trim(), alias: "" };
    const [, indent, expr, alias] = match;
    maxExprLen = Math.max(maxExprLen, expr.length);
    return { line, indent, expr, alias };
  });

  if (maxExprLen === 0) return lines;

  return parsed.map(({ indent, expr, alias }) => {
    if (!alias) return indent + expr;
    const padding = " ".repeat(maxExprLen - expr.length + 1);
    return `${indent}${expr}${padding}${alias}`;
  });
}
