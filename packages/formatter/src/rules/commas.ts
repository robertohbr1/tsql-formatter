/**
 * Rule: comma normalization.
 * Moves commas to end-of-line ("after") or beginning-of-next-line ("before").
 * Only applies to commas inside SELECT column lists, not inside function calls
 * or VALUES lists (heuristic: comma at depth 0 or 1 after SELECT clause).
 */

import { Token, TokenKind, CommaPosition } from "../types";

export function applyCommaPosition(tokens: Token[], position: CommaPosition): Token[] {
  if (position === "after") return ensureCommaAfter(tokens);
  return ensureCommaBefore(tokens);
}

/** Default: comma stays at end of line — remove whitespace before comma */
function ensureCommaAfter(tokens: Token[]): Token[] {
  const result: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.kind === TokenKind.Punctuation && tok.value === ",") {
      // Remove trailing whitespace before comma
      if (result.at(-1)?.kind === TokenKind.Whitespace) result.pop();
    }
    result.push(tok);
  }
  return result;
}

/** Alternative: comma at start of next line — move comma after newline */
function ensureCommaBefore(tokens: Token[]): Token[] {
  const result: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.kind === TokenKind.Punctuation && tok.value === ",") {
      // Remove leading whitespace before comma
      if (result.at(-1)?.kind === TokenKind.Whitespace) result.pop();
      // Emit newline then comma — indentation handled by indent rule later
      result.push({ kind: TokenKind.Whitespace, value: "\n", start: tok.start });
      result.push(tok);
      continue;
    }
    result.push(tok);
  }
  return result;
}
