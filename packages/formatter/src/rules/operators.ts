/**
 * Rule: operator spacing.
 * Ensures exactly one space before and after each operator token.
 * Handles edge case of unary minus (e.g. WHERE val = -1) by checking
 * if the previous meaningful token is an operator or opening paren.
 */

import { Token, TokenKind } from "../types";

// Tokens that count as "meaningful" for unary-minus detection
const UNARY_CONTEXT_KINDS = new Set<TokenKind>([
  TokenKind.Operator,
  TokenKind.Punctuation,
  TokenKind.Keyword,
]);

function lastMeaningful(tokens: Token[], beforeIndex: number): Token | undefined {
  for (let i = beforeIndex - 1; i >= 0; i--) {
    if (tokens[i].kind !== TokenKind.Whitespace) return tokens[i];
  }
  return undefined;
}

function isUnaryMinus(tok: Token, tokens: Token[], index: number): boolean {
  if (tok.value !== "-") return false;
  const prev = lastMeaningful(tokens, index);
  if (!prev) return true; // leading minus
  return UNARY_CONTEXT_KINDS.has(prev.kind) && prev.value !== ")";
}

export function applyOperatorSpacing(tokens: Token[]): Token[] {
  const result: Token[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];

    if (tok.kind !== TokenKind.Operator) {
      result.push(tok);
      continue;
    }

    if (isUnaryMinus(tok, tokens, i)) {
      // Unary minus: no spaces on either side — it binds to its operand
      if (result.at(-1)?.kind === TokenKind.Whitespace) result.pop();
      result.push({ kind: TokenKind.Whitespace, value: " ", start: tok.start });
      result.push(tok);
      // Skip space after unary minus so it stays attached to the number
      const next = tokens[i + 1];
      if (next?.kind === TokenKind.Whitespace) i++;
      continue;
    }

    // Ensure space before operator (drop existing whitespace, add single space)
    if (result.at(-1)?.kind === TokenKind.Whitespace) result.pop();
    result.push({ kind: TokenKind.Whitespace, value: " ", start: tok.start });
    result.push(tok);

    // Ensure space after operator
    const next = tokens[i + 1];
    if (next?.kind === TokenKind.Whitespace) i++; // skip existing whitespace
    result.push({ kind: TokenKind.Whitespace, value: " ", start: tok.start });
  }

  return result;
}
