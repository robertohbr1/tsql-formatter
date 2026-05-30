/**
 * Main formatter pipeline.
 * Applies rules in order: tokenize → keyword case → operator spacing →
 * clause layout → column alignment.
 *
 * Usage:
 *   import { format } from "@sql-format-p/formatter";
 *   const result = format("select id from t where id=1");
 *   // → "SELECT\n    id\nFROM t\nWHERE id = 1"
 */

import { tokenize } from "./lexer";
import { applyKeywordCase } from "./rules/keywords";
import { applyOperatorSpacing } from "./rules/operators";
import { applyClauseLayout } from "./rules/clauses";
import { applyColumnAlignment } from "./rules/align";
import { FormatOptions, DEFAULT_OPTIONS } from "./types";

export function format(sql: string, opts: Partial<FormatOptions> = {}): string {
  const options: FormatOptions = { ...DEFAULT_OPTIONS, ...opts };

  const tokens = tokenize(sql);
  const casedTokens = applyKeywordCase(tokens, options.keywordCase);
  const spacedTokens = applyOperatorSpacing(casedTokens);
  const laid = applyClauseLayout(spacedTokens, options);
  const aligned = applyColumnAlignment(laid, options);

  return aligned.trimEnd();
}
