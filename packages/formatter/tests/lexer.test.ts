import { describe, it, expect } from "vitest";
import { tokenize } from "../src/lexer";
import { TokenKind } from "../src/types";

describe("tokenize", () => {
  it("recognizes SELECT as a keyword", () => {
    const tokens = tokenize("SELECT");
    expect(tokens[0]).toMatchObject({ kind: TokenKind.Keyword, value: "SELECT" });
  });

  it("recognizes identifiers", () => {
    const tokens = tokenize("myTable");
    expect(tokens[0]).toMatchObject({ kind: TokenKind.Identifier, value: "myTable" });
  });

  it("recognizes quoted identifiers with brackets", () => {
    const tokens = tokenize("[My Table]");
    expect(tokens[0]).toMatchObject({ kind: TokenKind.Identifier, value: "[My Table]" });
  });

  it("recognizes string literals", () => {
    const tokens = tokenize("'hello world'");
    expect(tokens[0]).toMatchObject({ kind: TokenKind.String, value: "'hello world'" });
  });

  it("recognizes N-prefixed strings", () => {
    const tokens = tokenize("N'unicode'");
    expect(tokens[0]).toMatchObject({ kind: TokenKind.String, value: "N'unicode'" });
  });

  it("handles escaped single quotes inside strings", () => {
    const tokens = tokenize("'it''s'");
    expect(tokens[0]).toMatchObject({ kind: TokenKind.String, value: "'it''s'" });
  });

  it("recognizes line comments", () => {
    const tokens = tokenize("-- my comment");
    expect(tokens[0]).toMatchObject({ kind: TokenKind.LineComment, value: "-- my comment" });
  });

  it("recognizes block comments", () => {
    const tokens = tokenize("/* block */");
    expect(tokens[0]).toMatchObject({ kind: TokenKind.BlockComment, value: "/* block */" });
  });

  it("recognizes two-character operators", () => {
    const toks = tokenize("<>");
    expect(toks[0]).toMatchObject({ kind: TokenKind.Operator, value: "<>" });
  });

  it("tokenizes a full simple query", () => {
    const tokens = tokenize("SELECT id FROM t WHERE id=1");
    const kinds = tokens.filter((t) => t.kind !== TokenKind.Whitespace).map((t) => t.kind);
    expect(kinds).toEqual([
      TokenKind.Keyword,    // SELECT
      TokenKind.Identifier, // id
      TokenKind.Keyword,    // FROM
      TokenKind.Identifier, // t
      TokenKind.Keyword,    // WHERE
      TokenKind.Identifier, // id
      TokenKind.Operator,   // =
      TokenKind.Number,     // 1
    ]);
  });
});
