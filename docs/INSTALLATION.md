# Instalação e Atualização da Extensão SQL Format P

Este documento descreve como empacotar, instalar e atualizar a extensão VS Code `sql-format-p` a partir desta fonte.

## ⚡ Instalação Rápida (Recomendado)

Use os scripts automatizados que compilam, empacotam e instalam a extensão com configurações padrão:

### Windows
```powershell
# PowerShell (recomendado)
.\scripts\install-and-configure.ps1

# ou prompt de comando
.\scripts\install-and-configure.bat
```

### Linux/macOS
```bash
chmod +x scripts/install-and-configure.sh
./scripts/install-and-configure.sh
```

**Vantagens dos scripts:**
- ✅ Atualiza `settings.json` automaticamente
- ✅ Instala dependências
- ✅ Compila o projeto
- ✅ Empacota e instala a extensão
- ✅ Detecta o SO automaticamente

Para detalhes sobre os scripts, consulte [scripts/README.md](../scripts/README.md).

---

## Pré-requisitos

- Node.js e npm
- VS Code (CLI `code` disponível no PATH)
- `vsce` está embutido via `npx` (não é obrigatório instalar globalmente)

## Gerar o VSIX (a partir do repositório)

Execute no diretório raiz do projeto:

```bash
# instalar dependências (root e workspaces)
npm install

# compilar o formatter e a extensão (build completo)
npm run build

# ou: compilar apenas a extensão quando o núcleo `formatter` não foi alterado
# (útil para builds rápidos em que só a extensão precisa ser atualizada)
npm run build:ext

# empacotar a extensão (entre em packages/vscode-extension)
cd packages/vscode-extension
npx vsce package --allow-missing-repository --no-dependencies
```

Observações:
- Se o empacotador emitir avisos sobre `LICENSE` ou `repository`, responda `y` se concordar com prosseguir.
- Evite combinar a propriedade `files` em `package.json` com um arquivo `.vscodeignore`. Use apenas uma das estratégias; neste repositório usamos `.vscodeignore`.

## Instalar o VSIX em outra máquina

Copie o arquivo gerado `sql-format-p-<versao>.vsix` para a outra máquina e instale pelo VS Code:

### Método 1: Pela Interface Gráfica (Recomendado)
1. Abra o VS Code.
2. Acesse a aba de **Extensões** (`Ctrl+Shift+X` ou `Cmd+Shift+X`).
3. Clique no ícone de três pontos (`...`) no canto superior direito do painel de Extensões.
4. Escolha **Install from VSIX...** (Instalar de VSIX...).
5. Selecione o arquivo `.vsix` copiado.

### Método 2: Pelo Terminal (Pode falhar em alguns ambientes)
Caso o executável `code` esteja devidamente mapeado no seu PATH, você pode rodar:
```bash
code --install-extension sql-format-p-1.0.0.vsix --force
```
*(Se este comando falhar, utilize o Método 1 via interface, que é o mais robusto e garantido.)*

Depois reinicie o VS Code se necessário.

## Atualizar a extensão em outra máquina

1. No repositório local, atualize a versão em `packages/vscode-extension/package.json` (campo `version`).
2. Gere o VSIX novamente (passos acima).
3. Copie o novo VSIX para a máquina destino e faça a instalação pelo VS Code (conforme descrito na seção "Instalar o VSIX em outra máquina").

## Compartilhar configuração (opcional)

Para aplicar as mesmas configurações em outras instalações, adicione as chaves abaixo ao `settings.json` do usuário ou do workspace:

```json
{
  "sqlFormatP.indentSize": 4,
  "sqlFormatP.keywordCase": "upper",
  "sqlFormatP.commaPosition": "after",
  "sqlFormatP.alignColumns": false,
  "sqlFormatP.newlineBeforeJoin": true
}
```

## Solução de problemas rápidos

- `vsce` reclama sobre caminhos externos incluídos: verifique `.vscodeignore` e remova entradas que referenciem `../` ou arquivos fora do pacote.
- VSIX muito grande: adicione arquivos desnecessários a `.vscodeignore` ou use a propriedade `files` no `package.json` (apenas uma das abordagens).
- Se a instalação via terminal falhar, use o método de instalação gráfica ("Install from VSIX...") na interface do VS Code, que evita problemas de caminhos e variáveis de ambiente (PATH).

## Exemplo de fluxo completo (copy-paste)

```bash
# na máquina de build
git clone <repo>
cd <repo>
npm install
npm run build
cd packages/vscode-extension
npx vsce package --allow-missing-repository --no-dependencies

# copie sql-format-p-1.0.0.vsix para a máquina destino
# na máquina destino, instale graficamente via "Install from VSIX..." no VS Code.
# Se o comando no terminal funcionar em seu PATH, você também pode usar:
code --install-extension sql-format-p-1.0.0.vsix --force
```

---

Se desejar, eu também posso gerar automaticamente um `INSTALLATION.md` traduzido para Inglês, ou criar um script `scripts/package-and-copy.sh` para automatizar o empacotamento e cópia para um servidor/compartilhamento de arquivos.
