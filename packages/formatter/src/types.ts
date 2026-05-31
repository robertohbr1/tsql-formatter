/**
 * Core type definitions for the T-SQL formatter.
 * All other modules depend on these — keep this file minimal.
 */

// ---------------------------------------------------------------------------
// Token
// ---------------------------------------------------------------------------

export const TokenKind = {
  Keyword: "Keyword",
  Identifier: "Identifier",
  Number: "Number",
  String: "String",           // 'literal' or N'literal'
  Operator: "Operator",
  Punctuation: "Punctuation", // ( ) , ;
  LineComment: "LineComment",  // -- ...
  BlockComment: "BlockComment",// /* ... */
  Whitespace: "Whitespace",
  Unknown: "Unknown",
} as const;

export type TokenKind = (typeof TokenKind)[keyof typeof TokenKind];

export interface Token {
  kind: TokenKind;
  value: string;
  /** 0-indexed position in original source — used to reassemble with comments */
  start: number;
}

// ---------------------------------------------------------------------------
// FormatOptions — all settings the user can configure
// ---------------------------------------------------------------------------

export type KeywordCase = "upper" | "lower" | "preserve";
export type CommaPosition = "after" | "before";

export interface FormatOptions {
  /** Size of each indentation level. Default: 4 */
  indentSize: number;
  /** How to transform SQL keyword casing. Default: "upper" */
  keywordCase: KeywordCase;
  /** Where to place the comma in column lists. Default: "after" */
  commaPosition: CommaPosition;
  /** Align columns in SELECT lists with padding. Default: false */
  alignColumns: boolean;
  /** Place each JOIN keyword on its own line. Default: true */
  newlineBeforeJoin: boolean;
}

export const DEFAULT_OPTIONS: FormatOptions = {
  indentSize: 4,
  keywordCase: "upper",
  commaPosition: "before",
  alignColumns: false,
  newlineBeforeJoin: true,
};
