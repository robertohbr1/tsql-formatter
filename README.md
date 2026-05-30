# SQL Format P — T-SQL Formatter para VSCode

Extensão VSCode com implementação própria de formatação T-SQL.

## Funcionalidades

- ✅ Keywords em **UPPER CASE** (configurável)
- ✅ Cada cláusula (`SELECT`, `FROM`, `WHERE`, `JOIN`, `GROUP BY`, etc.) em nova linha
- ✅ Colunas do `SELECT` uma por linha, indentadas
- ✅ Subconsultas indentadas por nível
- ✅ Espaçamento ao redor de operadores (`=`, `>`, `<`, `<>`, etc.)
- ✅ `AND` / `OR` em linhas indentadas dentro do `WHERE`
- ✅ `ON` indentado sob o `JOIN`
- ✅ Comentários `--` e `/* */` preservados exatamente
- ✅ **Format Document** (`Shift+Alt+F`)
- ✅ **Format Selection** (formatar trecho selecionado)

## Como usar

1. Abra um arquivo `.sql` no VSCode
2. Pressione `Shift+Alt+F` para formatar o documento inteiro
3. Ou selecione um trecho e pressione `Shift+Alt+F` para formatar só a seleção

## Configurações (`settings.json`)

```json
{
  "sqlFormatP.indentSize": 4,
  "sqlFormatP.keywordCase": "upper",
  "sqlFormatP.commaPosition": "after",
  "sqlFormatP.alignColumns": false,
  "sqlFormatP.newlineBeforeJoin": true
}
```

| Configuração | Valores | Padrão | Descrição |
|---|---|---|---|
| `indentSize` | número | `4` | Espaços por nível de indentação |
| `keywordCase` | `upper`, `lower`, `preserve` | `upper` | Capitalização das keywords |
| `commaPosition` | `after`, `before` | `after` | Vírgula ao final ou início da linha |
| `alignColumns` | `true`, `false` | `false` | Alinhar colunas do SELECT verticalmente |
| `newlineBeforeJoin` | `true`, `false` | `true` | Cada JOIN em nova linha |

## Exemplo

**Entrada:**
```sql
select t.id,t.nome,t.valor from tabela t inner join outra o on t.id=o.id where t.ativo=1 and t.valor>100 order by t.nome
```

**Saída:**
```sql
SELECT
    t.id,
    t.nome,
    t.valor
FROM tabela t
INNER JOIN outra o
    ON t.id = o.id
WHERE t.ativo = 1
    AND t.valor > 100
ORDER BY t.nome
```

## Desenvolvimento

```bash
# Instalar dependências
npm install

# Rodar testes do formatter
npm test

# Build do formatter
npm run build:formatter

# Build da extensão
npm run build:ext
```

## Estrutura do Projeto

```
packages/
├── formatter/          ← Núcleo puro TypeScript (reutilizável)
│   ├── src/
│   │   ├── lexer.ts    ← Tokenizer T-SQL
│   │   ├── formatter.ts← Pipeline de formatação
│   │   ├── types.ts    ← Tipos e opções
│   │   └── rules/      ← Uma regra por arquivo
│   └── tests/          ← Testes Vitest
└── vscode-extension/   ← Extensão VSCode
    └── src/
        ├── extension.ts← Ponto de entrada
        ├── config.ts   ← Leitura de settings
        └── range-formatter.ts ← Seleção parcial
```

## Expansão futura

O núcleo `@sql-format-p/formatter` é independente da API do VSCode.
Para suportar **Visual Studio** e **SSMS**, basta criar um Language Server (LSP)
que chame o mesmo núcleo — sem duplicar lógica de formatação.
