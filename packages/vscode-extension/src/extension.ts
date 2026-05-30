/**
 * VSCode extension entry point.
 * Registers:
 *   - DocumentFormattingEditProvider  → Shift+Alt+F (Format Document)
 *   - DocumentRangeFormattingEditProvider → format selected SQL
 *
 * Both providers delegate to the @sql-format-p/formatter pure core.
 */

import * as vscode from "vscode";
import { format } from "@sql-format-p/formatter";
import { readFormatOptions } from "./config.js";
import { formatRange } from "./range-formatter.js";

const SQL_LANGUAGE_ID = "sql";

export function activate(context: vscode.ExtensionContext): void {
  const documentProvider = vscode.languages.registerDocumentFormattingEditProvider(
    SQL_LANGUAGE_ID,
    {
      provideDocumentFormattingEdits(document): vscode.TextEdit[] {
        const opts = readFormatOptions();
        const fullRange = fullDocumentRange(document);
        const text = document.getText();
        const formatted = format(text, opts);
        return [vscode.TextEdit.replace(fullRange, formatted)];
      },
    }
  );

  const rangeProvider = vscode.languages.registerDocumentRangeFormattingEditProvider(
    SQL_LANGUAGE_ID,
    {
      provideDocumentRangeFormattingEdits(document, range): vscode.TextEdit[] {
        const opts = readFormatOptions();
        return formatRange(document, range, opts);
      },
    }
  );

  context.subscriptions.push(documentProvider, rangeProvider);
}

export function deactivate(): void {
  // nothing to clean up — subscriptions are disposed automatically
}

function fullDocumentRange(document: vscode.TextDocument): vscode.Range {
  const lastLine = document.lineAt(document.lineCount - 1);
  return new vscode.Range(
    new vscode.Position(0, 0),
    new vscode.Position(document.lineCount - 1, lastLine.text.length)
  );
}
