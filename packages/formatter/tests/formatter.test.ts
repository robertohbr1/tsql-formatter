import { describe, it, expect } from "vitest";
import { format } from "../src/formatter";

describe("format — keyword casing", () => {
  it("uppercases keywords by default", () => {
    const result = format("select id from t");
    expect(result).toContain("SELECT");
    expect(result).toContain("FROM");
  });

  it("lowercases keywords when keywordCase=lower", () => {
    const result = format("SELECT id FROM t", { keywordCase: "lower" });
    expect(result).toContain("select");
    expect(result).toContain("from");
  });

  it("preserves keyword casing when keywordCase=preserve", () => {
    const result = format("Select id From t", { keywordCase: "preserve" });
    expect(result).toContain("Select");
    expect(result).toContain("From");
  });
});

describe("format — operator spacing", () => {
  it("adds spaces around = operator", () => {
    const result = format("SELECT id FROM t WHERE id=1");
    expect(result).toContain("id = 1");
  });

  it("adds spaces around <> operator", () => {
    const result = format("SELECT id FROM t WHERE id<>0");
    expect(result).toContain("id <> 0");
  });

  it("handles unary minus without extra space", () => {
    const result = format("SELECT id FROM t WHERE val=-1");
    expect(result).toContain("val = -1");
  });
});

describe("format — clause layout", () => {
  it("puts SELECT on its own line", () => {
    const result = format("select id, nome from t");
    const lines = result.split("\n");
    expect(lines[0].trim()).toBe("SELECT");
  });

  it("indents columns after SELECT", () => {
    const result = format("select id, nome from t");
    const lines = result.split("\n");
    // Second line should be indented column
    expect(lines[1]).toMatch(/^\s+/);
  });

  it("puts FROM on its own line", () => {
    const result = format("select id from t");
    expect(result).toMatch(/\nFROM/);
  });

  it("puts WHERE on its own line", () => {
    const result = format("select id from t where id=1");
    expect(result).toMatch(/\nWHERE/);
  });

  it("puts JOIN on its own line", () => {
    const result = format("select id from t inner join u on t.id=u.id");
    expect(result).toMatch(/\nINNER JOIN/);
  });

  it("puts ON on its own indented line", () => {
    const result = format("select id from t inner join u on t.id=u.id");
    const onLine = result.split("\n").find((l) => l.trim().startsWith("ON"));
    expect(onLine).toBeDefined();
    expect(onLine).toMatch(/^\s+ON/); // indented
  });

  it("puts AND on its own indented line inside WHERE", () => {
    const result = format("select id from t where id=1 and ativo=1");
    const andLine = result.split("\n").find((l) => l.trim().startsWith("AND"));
    expect(andLine).toBeDefined();
    expect(andLine).toMatch(/^\s+AND/);
  });

  it("puts ORDER BY on its own line", () => {
    const result = format("select id from t order by id");
    expect(result).toMatch(/\nORDER BY/);
  });

  it("handles GROUP BY", () => {
    const result = format("select id, count(*) from t group by id");
    expect(result).toMatch(/\nGROUP BY/);
  });

  it("indents statements inside BEGIN/END blocks", () => {
    const sql = "BEGIN SELECT id FROM t; END";
    const result = format(sql);
    const lines = result.split("\n");

    expect(lines[0]).toBe("BEGIN");
    expect(lines[1]).toMatch(/^\s+SELECT/);
    expect(lines[lines.length - 1]).toBe("END");
  });
});

describe("format — subqueries", () => {
  it("indents subquery inside WHERE", () => {
    const sql = "select id from t where id in (select id from u)";
    const result = format(sql);
    // The inner SELECT should be indented
    expect(result).toContain("(");
    expect(result).toContain("SELECT");
  });
});

describe("format — comments preserved", () => {
  it("preserves line comments exactly", () => {
    const sql = "SELECT id -- primary key\nFROM t";
    const result = format(sql);
    expect(result).toContain("-- primary key");
  });

  it("preserves block comments exactly", () => {
    const sql = "SELECT /* all cols */ id FROM t";
    const result = format(sql);
    expect(result).toContain("/* all cols */");
  });

  it("preserves newline comments and does not merge lines", () => {
    const sql = `SELECT\n    id, -- first col\n    nome -- second col\nFROM t`;
    const result = format(sql);
    const lines = result.split("\n");
    
    const lineWithFirstComment = lines.find(l => l.includes("-- first col"));
    const lineWithSecondComment = lines.find(l => l.includes("-- second col"));
    expect(lineWithFirstComment).toBeDefined();
    expect(lineWithSecondComment).toBeDefined();
    expect(lineWithFirstComment).not.toContain("nome");
  });

  it("preserves consecutive newline line comments correctly", () => {
    const sql = `-- comment 1\n-- comment 2\nSELECT id FROM t`;
    const result = format(sql);
    const lines = result.split("\n");
    expect(lines[0]).toBe("-- comment 1");
    expect(lines[1]).toBe("-- comment 2");
    expect(lines[2]).toBe("SELECT");
    expect(lines[3]).toBe("    id");
    expect(lines[4]).toBe("FROM t");
  });
});

describe("format — select columns comma position and indentation", () => {
  it("places commas before fields by default", () => {
    const sql = "SELECT id, nome FROM t";
    const result = format(sql);
    const lines = result.split("\n");
    expect(lines[0]).toBe("SELECT");
    expect(lines[1]).toBe("    id");
    expect(lines[2]).toBe("    , nome");
  });

  it("indents fields correctly inside BEGIN/END blocks under both after and before comma positions", () => {
    const sql = "BEGIN\nSELECT id, nome FROM t;\nEND";
    
    // 1. With "before" (default)
    const resultBefore = format(sql);
    const linesBefore = resultBefore.split("\n");
    expect(linesBefore[0]).toBe("BEGIN");
    expect(linesBefore[1]).toBe("    SELECT");
    expect(linesBefore[2]).toBe("        id");
    expect(linesBefore[3]).toBe("        , nome");
    expect(linesBefore[4]).toBe("    FROM t;");
    expect(linesBefore[6]).toBe("END");

    // 2. With "after"
    const resultAfter = format(sql, { commaPosition: "after" });
    const linesAfter = resultAfter.split("\n");
    expect(linesAfter[0]).toBe("BEGIN");
    expect(linesAfter[1]).toBe("    SELECT");
    expect(linesAfter[2]).toBe("        id,");
    expect(linesAfter[3]).toBe("        nome");
    expect(linesAfter[4]).toBe("    FROM t;");
    expect(linesAfter[6]).toBe("END");
  });
});

describe("format — CASE WHEN layout", () => {
  it("keeps THEN on the same line as WHEN inside CASE statements", () => {
    const sql = "SELECT CASE WHEN valor > 1000 THEN 'alto' WHEN valor > 100 THEN 'medio' ELSE 'baixo' END AS faixa FROM pedidos";
    const result = format(sql);
    
    expect(result).toContain("WHEN valor > 1000 THEN 'alto'");
    expect(result).toContain("WHEN valor > 100 THEN 'medio'");
    expect(result).toContain("ELSE 'baixo'");
  });

  it("indents WHEN and ELSE, and aligns END at the same level as CASE", () => {
    const sql = "SELECT id, CASE WHEN valor > 1000 THEN 'alto' ELSE 'baixo' END AS faixa FROM pedidos";
    const result = format(sql);
    const lines = result.split("\n");
    
    expect(lines[0]).toBe("SELECT");
    expect(lines[1]).toBe("    id");
    expect(lines[2]).toBe("    , CASE");
    expect(lines[3]).toBe("        WHEN valor > 1000 THEN 'alto'");
    expect(lines[4]).toBe("        ELSE 'baixo'");
    expect(lines[5]).toBe("    END AS faixa");
    expect(lines[6]).toBe("FROM pedidos");
  });

  it("handles nested CASE statements correctly", () => {
    const sql = "SELECT CASE WHEN a = 1 THEN CASE WHEN b = 1 THEN 'x' ELSE 'y' END ELSE 'z' END AS nested FROM t";
    const result = format(sql);
    const lines = result.split("\n");

    expect(lines[0]).toBe("SELECT");
    expect(lines[1]).toBe("    CASE");
    expect(lines[2]).toBe("        WHEN a = 1 THEN CASE");
    expect(lines[3]).toBe("            WHEN b = 1 THEN 'x'");
    expect(lines[4]).toBe("            ELSE 'y'");
    expect(lines[5]).toBe("        END");
    expect(lines[6]).toBe("        ELSE 'z'");
    expect(lines[7]).toBe("    END AS nested");
  });

  it("does not conflict with BEGIN/END block formatting", () => {
    const sql = "BEGIN SELECT CASE WHEN val = 1 THEN 'a' ELSE 'b' END FROM t; END";
    const result = format(sql);
    const lines = result.split("\n");
    
    expect(lines[0]).toBe("BEGIN");
    expect(lines[1]).toBe("    SELECT");
    expect(lines[2]).toBe("        CASE");
    expect(lines[3]).toBe("            WHEN val = 1 THEN 'a'");
    expect(lines[4]).toBe("            ELSE 'b'");
    expect(lines[5]).toBe("        END");
    expect(lines[6]).toBe("    FROM t;");
    expect(lines[8]).toBe("END");
  });
});

describe("format — full integration", () => {
  it("formats a complex query correctly", () => {
    const sql =
      "select t.id,t.nome,t.valor from tabela t inner join outra o on t.id=o.id where t.ativo=1 and t.valor>100 order by t.nome";
    const result = format(sql, { commaPosition: "after" });

    expect(result).toContain("SELECT");
    expect(result).toContain("FROM tabela t");
    expect(result).toContain("INNER JOIN outra o");
    expect(result).toContain("WHERE t.ativo = 1");
    expect(result).toContain("AND t.valor > 100");
    expect(result).toContain("ORDER BY t.nome");
  });
});
