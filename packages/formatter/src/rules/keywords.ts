/**
 * Rule: keyword casing.
 * Transforms keyword tokens to UPPER, lower, or leaves them untouched.
 * Identifiers, strings and comments are never modified.
 */

import { Token, TokenKind, KeywordCase } from "../types";

export function applyKeywordCase(tokens: Token[], mode: KeywordCase): Token[] {
  if (mode === "preserve") return tokens;

  return tokens.map((tok) => {
    if (tok.kind !== TokenKind.Keyword) return tok;
    const value = mode === "upper" ? tok.value.toUpperCase() : tok.value.toLowerCase();
    return { ...tok, value };
  });
}
