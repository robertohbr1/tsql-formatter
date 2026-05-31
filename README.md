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

## Integração Contínua (CI)

O repositório inclui um workflow GitHub Actions que gera o `.vsix` automaticamente quando uma tag `v*` é enviada.

- Arquivo do workflow: `.github/workflows/release.yml`.
- O workflow executa os passos principais:
  - `npm ci`
  - executa `scripts/package-extension.ps1` (`pwsh`) para buildar e empacotar em um `*.vsix`
  - anexa o(s) `.vsix` gerado(s) ao GitHub Release e faz upload como artifact

Como criar uma tag para gerar um release (exemplo):

```bash
# criar tag local
git tag -a v1.0.3 -m "Release v1.0.3"
# enviar tag para o remote (dispara o workflow)
git push origin v1.0.3
```

Onde ver os artefatos e o VSIX:
- Acesse a página de **Actions** do repositório e abra a execução do workflow disparada pela tag.
- Na execução, vá em **Artifacts** para baixar o `.vsix`, ou na aba **Releases** para encontrar o release criado com o `.vsix` anexado.

Publicar automaticamente no Marketplace (opcional):
- Para publicar direto no Visual Studio Marketplace é necessário um token (`VSCE_TOKEN`) do `vsce`/publisher. Defina esse token em `Settings > Secrets` do repositório e adicione passos ao workflow para usar `vsce publish`.
- Atenção: o workflow atual já cria o `.vsix` e o anexa ao Release — publicar demanda configurar o publisher e permissões.

Nota sobre PowerShell no runner:
- O workflow chama `pwsh` para executar `scripts/package-extension.ps1`. A imagem `ubuntu-latest` normalmente já inclui `pwsh`; se o runner reclamar que `pwsh` não existe, adicione o passo `actions/setup-powershell` antes de executar o script.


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

## Empacotamento e instalação no VS Code
## Empacotamento e instalação no VS Code

Fluxo recomendado (local): o repositório traz helpers para simplificar.

- Gerar um release local (incrementa patch, builda e empacota):

```powershell
npm run release:local
```

- O VSIX será gerado em `packages/vscode-extension` com nome `sql-format-p-X.Y.Z.vsix`.

- Instalar/atualizar localmente:

  1. Abra o VS Code.
  2. Abra a aba de Extensões (`Ctrl+Shift+X` ou `Cmd+Shift+X`).
  3. Clique no menu de três pontos (`...`) no canto superior direito da aba de Extensões.
  4. Selecione **Install from VSIX...** (Instalar de VSIX...).
  5. Selecione o arquivo `.vsix` gerado em `packages/vscode-extension/sql-format-p-X.Y.Z.vsix`.

  *Nota: O método via interface ("Install from VSIX...") é o recomendado e mais garantido, pois o comando de terminal `code --install-extension` pode falhar dependendo da configuração do PATH do VS Code na máquina.*

Notas:
- `release:local` executa `scripts/bump-extension-version.js` (incrementa o patch em `packages/vscode-extension/package.json`) e depois roda o empacotador seguro (`scripts/package-extension.ps1`).
- O empacotador usa uma pasta temporária para evitar incluir todo o monorepo no VSIX.
- Se preferir empacotar manualmente dentro de `packages/vscode-extension`, assegure-se de que `dist/extension.js` está completamente bundleado e que `package.json` contém um `files` com apenas os paths necessários.

Configuração (exemplo) para importar nas outras máquinas:

```json
{
  "sqlFormatP.indentSize": 4,
  "sqlFormatP.keywordCase": "upper",
  "sqlFormatP.commaPosition": "after",
  "sqlFormatP.alignColumns": false,
  "sqlFormatP.newlineBeforeJoin": true
}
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
