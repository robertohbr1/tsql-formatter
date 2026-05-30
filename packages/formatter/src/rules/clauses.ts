/**
 * Rule: clause line breaks + indentation + subquery indentation.
 *
 * This is the core layout rule. It works on the token stream in a single pass,
 * tracking:
 *   - current clause (SELECT, FROM, WHERE, etc.)
 *   - parenthesis depth (for subquery detection)
 *   - whether we are inside a SELECT column list
 *
 * Output: a formatted string (not tokens) because indentation depends on
 * structural context that is much easier to handle with string concatenation.
 *
 * Usage:
 *   const sql = applyClauseLayout(tokens, { indentSize: 4, newlineBeforeJoin: true });
 */

import { Token, TokenKind, FormatOptions } from "../types";

// Keywords that trigger a new top-level line (depth 0)
const TOP_CLAUSE_KEYWORDS = new Set([
  "SELECT", "FROM", "WHERE", "GROUP", "ORDER", "HAVING",
  "UNION", "EXCEPT", "INTERSECT", "INTO",
  "INSERT", "UPDATE", "DELETE", "MERGE",
  "WITH",
  // DML/DDL
  "CREATE", "ALTER", "DROP", "TRUNCATE",
  "DECLARE", "SET", "EXEC", "EXECUTE", "PRINT",
  "BEGIN", "END", "IF", "ELSE", "WHILE", "RETURN",
  "COMMIT", "ROLLBACK", "GO",
]);

// JOIN variants — new line, indented if not top-level
const JOIN_KEYWORDS = new Set([
  "JOIN", "INNER", "LEFT", "RIGHT", "FULL", "CROSS", "OUTER",
]);

// Sub-clause keywords that indent under current clause
const SUB_CLAUSE_KEYWORDS = new Set(["ON", "AND", "OR", "BY"]);

// Keywords that should appear on same line as preceding clause keyword
// e.g. GROUP BY — BY should not trigger a new line alone
const ATTACHED_KEYWORDS = new Set(["BY"]);

function repeat(str: string, n: number): string {
  return n > 0 ? str.repeat(n) : "";
}

export function applyClauseLayout(tokens: Token[], opts: FormatOptions): string {
  const pad = repeat(" ", opts.indentSize);
  const lines: string[] = [];
  let currentLine = "";
  let depth = 0;          // parenthesis depth
  let columnDepth = 0;    // depth at which SELECT opened (for column indentation)
  let inSelectColumns = false;
  let prevKeyword = "";
  let i = 0;

  function flushLine(): void {
    const trimmed = currentLine.trimEnd();
    if (trimmed.length > 0) lines.push(trimmed);
    currentLine = "";
  }

  function indent(extra = 0): string {
    // base indentation = depth * pad, plus any extra levels
    return repeat(pad, depth + extra);
  }

  function emitNewLine(indentLevel: number, prefix = ""): void {
    flushLine();
    currentLine = repeat(pad, indentLevel) + prefix;
  }

  while (i < tokens.length) {
    const tok = tokens[i];

    // Preserve comments exactly as they are
    if (tok.kind === TokenKind.LineComment || tok.kind === TokenKind.BlockComment) {
      currentLine += tok.value;
      i++;
      continue;
    }

    // Skip whitespace — we control whitespace entirely
    if (tok.kind === TokenKind.Whitespace) {
      // But preserve newlines that are inside comments (already handled above)
      // For non-comment context, replace all whitespace with single space
      const hasNonSpaceAfter = tokens.slice(i + 1).some(
        (t) => t.kind !== TokenKind.Whitespace
      );
      if (hasNonSpaceAfter && currentLine.length > 0 && !currentLine.endsWith(" ")) {
        currentLine += " ";
      }
      i++;
      continue;
    }

    // Opening paren — might be subquery
    if (tok.kind === TokenKind.Punctuation && tok.value === "(") {
      depth++;
      // Look ahead: is this a subquery?
      const nextMeaningful = tokens.slice(i + 1).find(
        (t) => t.kind !== TokenKind.Whitespace
      );
      if (nextMeaningful?.kind === TokenKind.Keyword && nextMeaningful.value === "SELECT") {
        // Subquery: emit opening paren then SELECT on next line at new depth
        currentLine += "(";
        i++;
        continue;
      }
      currentLine += "(";
      i++;
      continue;
    }

    // Closing paren
    if (tok.kind === TokenKind.Punctuation && tok.value === ")") {
      depth = Math.max(0, depth - 1);
      if (depth < columnDepth) {
        inSelectColumns = false;
        columnDepth = 0;
      }
      currentLine += ")";
      i++;
      continue;
    }

    // Comma in column list — new line for each column
    if (tok.kind === TokenKind.Punctuation && tok.value === ",") {
      if (inSelectColumns) {
        if (opts.commaPosition === "after") {
          currentLine += ",";
          emitNewLine(depth + 1);
        } else {
          emitNewLine(depth + 1, ", ");
        }
        i++;
        continue;
      }
      currentLine += ", ";
      i++;
      continue;
    }

    // Semicolon — statement separator, flush and reset
    if (tok.kind === TokenKind.Punctuation && tok.value === ";") {
      currentLine += ";";
      flushLine();
      lines.push(""); // blank line between statements
      currentLine = "";
      inSelectColumns = false;
      depth = 0;
      i++;
      continue;
    }

    // -----------------------------------------------------------------------
    // KEYWORD handling
    // -----------------------------------------------------------------------
    if (tok.kind === TokenKind.Keyword) {
      const upper = tok.value.toUpperCase();

      // Attached keywords (BY in GROUP BY / ORDER BY) stay on same line
      if (ATTACHED_KEYWORDS.has(upper)) {
        currentLine = currentLine.trimEnd();
        currentLine += " " + tok.value;
        prevKeyword = upper;
        i++;
        continue;
      }

      // JOIN keywords
      if (JOIN_KEYWORDS.has(upper) && opts.newlineBeforeJoin && depth === 0) {
        if (upper === "INNER" || upper === "LEFT" || upper === "RIGHT" ||
            upper === "FULL" || upper === "CROSS") {
          // Collect the full JOIN phrase (e.g. "LEFT OUTER JOIN")
          emitNewLine(depth);
          currentLine += tok.value;
          prevKeyword = upper;
          i++;
          continue;
        }
        if (upper === "JOIN") {
          if (!currentLine.toUpperCase().trimStart().startsWith("INNER") &&
              !currentLine.toUpperCase().trimStart().startsWith("LEFT") &&
              !currentLine.toUpperCase().trimStart().startsWith("RIGHT") &&
              !currentLine.toUpperCase().trimStart().startsWith("FULL") &&
              !currentLine.toUpperCase().trimStart().startsWith("CROSS")) {
            emitNewLine(depth);
          }
          // Strip trailing space added by whitespace pass, then re-add exactly one
          currentLine = currentLine.trimEnd();
          currentLine += (currentLine.length > 0 ? " " : "") + tok.value;
          prevKeyword = upper;
          i++;
          continue;
        }
        if (upper === "OUTER") {
          currentLine += " " + tok.value;
          i++;
          continue;
        }
      }

      // ON after JOIN — indent under join
      if (upper === "ON" && prevKeyword === "JOIN") {
        emitNewLine(depth + 1);
        currentLine += tok.value;
        prevKeyword = upper;
        i++;
        continue;
      }

      // AND / OR inside WHERE / ON / HAVING — indent as sub-clause
      if ((upper === "AND" || upper === "OR") && depth === 0) {
        emitNewLine(depth + 1);
        currentLine += tok.value;
        i++;
        continue;
      }

      // THEN / ELSE in CASE — indent
      if (upper === "WHEN" || upper === "THEN" || upper === "ELSE") {
        emitNewLine(depth + 1);
        currentLine += tok.value;
        prevKeyword = upper;
        i++;
        continue;
      }

      // Top-level clause keywords
      if (TOP_CLAUSE_KEYWORDS.has(upper) && depth === 0) {
        if (lines.length > 0 || currentLine.trim().length > 0) {
          emitNewLine(depth);
        }
        currentLine += tok.value;

        // After SELECT: next tokens are column list
        if (upper === "SELECT") {
          inSelectColumns = true;
          columnDepth = depth;
          emitNewLine(depth + 1);
        } else {
          inSelectColumns = false;
          // FROM, WHERE, etc: add space, next token follows on same line
          currentLine += " ";
        }

        prevKeyword = upper;
        i++;
        continue;
      }

      // Default: just append with space
      if (currentLine.length > 0 && !currentLine.endsWith(" ")) {
        currentLine += " ";
      }
      currentLine += tok.value;
      prevKeyword = upper;
      i++;
      continue;
    }

    // -----------------------------------------------------------------------
    // All other tokens: append with space management
    // -----------------------------------------------------------------------
    const needsSpaceBefore =
      currentLine.length > 0 &&
      !currentLine.endsWith(" ") &&
      !currentLine.endsWith("(") &&
      !currentLine.endsWith(".") &&
      // Don't add space between unary minus and its operand
      !currentLine.endsWith("-") &&
      tok.value !== ")" &&
      tok.value !== "," &&
      tok.value !== ";" &&
      tok.value !== ".";

    if (needsSpaceBefore) currentLine += " ";
    currentLine += tok.value;
    i++;
  }

  flushLine();
  return lines.join("\n");
}
