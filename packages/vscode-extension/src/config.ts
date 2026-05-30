/**
 * Reads the extension configuration from VSCode settings and maps to FormatOptions.
 * All settings are prefixed with "sqlFormatP." in settings.json.
 */

import * as vscode from "vscode";
import { FormatOptions, DEFAULT_OPTIONS, KeywordCase, CommaPosition } from "@sql-format-p/formatter";

export function readFormatOptions(): FormatOptions {
  const cfg = vscode.workspace.getConfiguration("sqlFormatP");

  return {
    indentSize: cfg.get<number>("indentSize", DEFAULT_OPTIONS.indentSize),
    keywordCase: cfg.get<KeywordCase>("keywordCase", DEFAULT_OPTIONS.keywordCase),
    commaPosition: cfg.get<CommaPosition>("commaPosition", DEFAULT_OPTIONS.commaPosition),
    alignColumns: cfg.get<boolean>("alignColumns", DEFAULT_OPTIONS.alignColumns),
    newlineBeforeJoin: cfg.get<boolean>("newlineBeforeJoin", DEFAULT_OPTIONS.newlineBeforeJoin),
  };
}
