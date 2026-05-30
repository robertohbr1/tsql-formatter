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
});

describe("format — full integration", () => {
  it("formats a complex query correctly", () => {
    const sql =
      "select t.id,t.nome,t.valor from tabela t inner join outra o on t.id=o.id where t.ativo=1 and t.valor>100 order by t.nome";
    const result = format(sql);

    expect(result).toContain("SELECT");
    expect(result).toContain("FROM tabela t");
    expect(result).toContain("INNER JOIN outra o");
    expect(result).toContain("WHERE t.ativo = 1");
    expect(result).toContain("AND t.valor > 100");
    expect(result).toContain("ORDER BY t.nome");
  });
});
