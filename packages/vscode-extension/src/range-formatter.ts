/**
 * Formats a partial selection from a document, preserving the surrounding
 * indentation level of the first selected line.
 *
 * Strategy:
 *   1. Detect base indentation of the selection (leading spaces of first line).
 *   2. Strip that base indentation before formatting.
 *   3. Re-apply base indentation after formatting so the result sits at the
 *      correct position in the file.
 */

import * as vscode from "vscode";
import { format } from "@sql-format-p/formatter";
import { FormatOptions } from "@sql-format-p/formatter";

export function formatRange(
  document: vscode.TextDocument,
  range: vscode.Range,
  opts: FormatOptions
): vscode.TextEdit[] {
  const selectedText = document.getText(range);
  if (selectedText.trim().length === 0) return [];

  const baseIndent = detectBaseIndent(selectedText);
  const stripped = stripBaseIndent(selectedText, baseIndent);
  const formatted = format(stripped, opts);
  const reindented = reapplyBaseIndent(formatted, baseIndent);

  return [vscode.TextEdit.replace(range, reindented)];
}

/** Returns the leading whitespace of the first non-empty line */
function detectBaseIndent(text: string): string {
  for (const line of text.split("\n")) {
    if (line.trim().length > 0) {
      const match = line.match(/^(\s*)/);
      return match?.[1] ?? "";
    }
  }
  return "";
}

/** Removes the base indent prefix from every line */
function stripBaseIndent(text: string, base: string): string {
  if (base.length === 0) return text;
  return text
    .split("\n")
    .map((line) => (line.startsWith(base) ? line.slice(base.length) : line))
    .join("\n");
}

/** Re-adds the base indent prefix to every non-empty line */
function reapplyBaseIndent(text: string, base: string): string {
  if (base.length === 0) return text;
  return text
    .split("\n")
    .map((line) => (line.trim().length > 0 ? base + line : line))
    .join("\n");
}
