/**
 * T-SQL Lexer — converts raw SQL text into a flat Token array.
 *
 * Strategy: single-pass, character-by-character.
 * Comments are emitted as atomic tokens so the formatter can preserve them.
 *
 * Usage:
 *   const tokens = tokenize("SELECT id FROM t WHERE id = 1");
 */

import { Token, TokenKind } from "./types";

// Complete T-SQL keyword set (case-insensitive matching).
// Keep sorted for binary search if this list grows large.
const TSQL_KEYWORDS = new Set([
  "ADD", "ALL", "ALTER", "AND", "ANY", "AS", "ASC",
  "BACKUP", "BEGIN", "BETWEEN", "BREAK", "BY",
  "CASCADE", "CASE", "CHECK", "CLOSE", "COALESCE", "COLUMN",
  "COMMIT", "CONSTRAINT", "CONTINUE", "CONVERT", "CREATE", "CROSS",
  "CURRENT", "CURSOR",
  "DATABASE", "DEALLOCATE", "DECLARE", "DEFAULT", "DELETE", "DESC",
  "DISTINCT", "DROP",
  "ELSE", "END", "EXEC", "EXECUTE", "EXISTS",
  "FETCH", "FOR", "FOREIGN", "FROM", "FULL",
  "GO", "GRANT", "GROUP",
  "HAVING",
  "IDENTITY", "IF", "IN", "INDEX", "INNER", "INSERT", "INTO", "IS",
  "JOIN",
  "KEY",
  "LEFT", "LIKE",
  "MERGE",
  "NOCHECK", "NOT", "NULL",
  "OF", "ON", "OPEN", "OR", "ORDER", "OUTER",
  "PIVOT", "PRIMARY", "PRINT", "PROC", "PROCEDURE",
  "RETURN", "RETURNS", "RIGHT", "ROLLBACK", "ROW",
  "SELECT", "SET",
  "TABLE", "THEN", "TOP", "TRUNCATE",
  "UNION", "UNIQUE", "UNPIVOT", "UPDATE", "USE",
  "VALUES", "VIEW",
  "WHEN", "WHERE", "WHILE", "WITH",
]);

// Single and double-character operators
const DOUBLE_OPERATORS = new Set(["<>", "!=", "<=", ">=", "::", "+=", "-=", "*=", "/="]);
const SINGLE_OPERATORS = new Set(["+", "-", "*", "/", "=", "<", ">", "%", "^", "&", "|", "~"]);

export function tokenize(sql: string): Token[] {
  const tokens: Token[] = [];
  let pos = 0;

  while (pos < sql.length) {
    const ch = sql[pos];

    // Whitespace — collapse but preserve newlines for comment positioning
    if (/\s/.test(ch)) {
      const start = pos;
      while (pos < sql.length && /\s/.test(sql[pos])) pos++;
      tokens.push({ kind: TokenKind.Whitespace, value: sql.slice(start, pos), start });
      continue;
    }

    // Line comment: -- ...
    if (ch === "-" && sql[pos + 1] === "-") {
      const start = pos;
      while (pos < sql.length && sql[pos] !== "\n") pos++;
      tokens.push({ kind: TokenKind.LineComment, value: sql.slice(start, pos), start });
      continue;
    }

    // Block comment: /* ... */
    if (ch === "/" && sql[pos + 1] === "*") {
      const start = pos;
      pos += 2;
      while (pos < sql.length && !(sql[pos] === "*" && sql[pos + 1] === "/")) pos++;
      pos += 2; // consume closing */
      tokens.push({ kind: TokenKind.BlockComment, value: sql.slice(start, pos), start });
      continue;
    }

    // String literal: 'text' or N'text'
    if (ch === "'" || (ch === "N" && sql[pos + 1] === "'")) {
      const start = pos;
      if (ch === "N") pos++;
      pos++; // opening quote
      while (pos < sql.length) {
        if (sql[pos] === "'" && sql[pos + 1] === "'") { pos += 2; continue; } // escaped quote
        if (sql[pos] === "'") { pos++; break; }
        pos++;
      }
      tokens.push({ kind: TokenKind.String, value: sql.slice(start, pos), start });
      continue;
    }

    // Quoted identifier: [name] or "name"
    if (ch === "[") {
      const start = pos;
      while (pos < sql.length && sql[pos] !== "]") pos++;
      pos++; // closing ]
      tokens.push({ kind: TokenKind.Identifier, value: sql.slice(start, pos), start });
      continue;
    }
    if (ch === '"') {
      const start = pos;
      pos++;
      while (pos < sql.length && sql[pos] !== '"') pos++;
      pos++;
      tokens.push({ kind: TokenKind.Identifier, value: sql.slice(start, pos), start });
      continue;
    }

    // Number: integer or decimal
    if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(sql[pos + 1] ?? ""))) {
      const start = pos;
      while (pos < sql.length && /[0-9.]/.test(sql[pos])) pos++;
      tokens.push({ kind: TokenKind.Number, value: sql.slice(start, pos), start });
      continue;
    }

    // Two-character operators
    const doubleCh = sql.slice(pos, pos + 2);
    if (DOUBLE_OPERATORS.has(doubleCh)) {
      tokens.push({ kind: TokenKind.Operator, value: doubleCh, start: pos });
      pos += 2;
      continue;
    }

    // Single-character operators
    if (SINGLE_OPERATORS.has(ch)) {
      tokens.push({ kind: TokenKind.Operator, value: ch, start: pos });
      pos++;
      continue;
    }

    // Punctuation: ( ) , ;
    if ("(),;.".includes(ch)) {
      tokens.push({ kind: TokenKind.Punctuation, value: ch, start: pos });
      pos++;
      continue;
    }

    // Identifier or keyword: starts with letter or _
    if (/[a-zA-Z_@#]/.test(ch)) {
      const start = pos;
      while (pos < sql.length && /[a-zA-Z0-9_@#$]/.test(sql[pos])) pos++;
      const word = sql.slice(start, pos);
      const upper = word.toUpperCase();
      const kind = TSQL_KEYWORDS.has(upper) ? TokenKind.Keyword : TokenKind.Identifier;
      tokens.push({ kind, value: word, start });
      continue;
    }

    // Unknown character — emit as-is to avoid silent data loss
    tokens.push({ kind: TokenKind.Unknown, value: ch, start: pos });
    pos++;
  }

  return tokens;
}
