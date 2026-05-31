# Scripts de Instalação - SQL Format P

Este diretório contém scripts automatizados para compilar, empacotar e instalar a extensão SQL Format P com configurações automáticas.

## Scripts Disponíveis

### Windows: `install-and-configure.ps1`

Script PowerShell que automatiza todo o processo de instalação.

#### Pré-requisitos
- PowerShell 5.1+
- Node.js e npm
- VS Code com CLI `code` disponível no PATH

#### Uso Básico

```powershell
# Executar com todas as etapas
.\install-and-configure.ps1

# Pular atualização de settings
.\install-and-configure.ps1 -SkipSettings

# Pular compilação (útil se já foi compilado)
.\install-and-configure.ps1 -SkipBuild

# Pular ambos
.\install-and-configure.ps1 -SkipSettings -SkipBuild
```

#### O que ele faz

1. **Valida dependências** - Verifica se node, npm e code estão instalados
2. **Atualiza settings.json** - Adiciona configurações padrão da extensão no `%APPDATA%\Code\User\settings.json`
3. **Instala dependências npm** - Executa `npm install` na raiz do projeto
4. **Compila o projeto** - Executa `npm run build`
5. **Empacota a extensão** - Gera arquivo VSIX
6. **Instala no VS Code** - Instala a extensão automaticamente

#### Permissões de Execução

Se receber erro de permissão de execução, execute no PowerShell como administrador:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

### Linux/macOS: `install-and-configure.sh`

Script Bash que automatiza todo o processo de instalação para ambientes Unix-like.

#### Pré-requisitos
- Bash 4.0+
- Node.js e npm
- VS Code com CLI `code` disponível no PATH
- `jq` (opcional, mas recomendado para merge de configurações)

#### Instalando jq

**macOS:**
```bash
brew install jq
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install jq
```

**Linux (Fedora/RHEL):**
```bash
sudo dnf install jq
```

#### Uso Básico

```bash
# Tornar script executável (primeira vez)
chmod +x install-and-configure.sh

# Executar com todas as etapas
./install-and-configure.sh

# Pular atualização de settings
./install-and-configure.sh --skip-settings

# Pular compilação (útil se já foi compilado)
./install-and-configure.sh --skip-build

# Pular ambos
./install-and-configure.sh --skip-settings --skip-build
```

#### O que ele faz

1. **Detecta o SO** - Identifica macOS ou Linux para localizar o settings.json correto
2. **Valida dependências** - Verifica se node, npm e code estão instalados
3. **Atualiza settings.json** - Adiciona configurações padrão da extensão no local correto
4. **Instala dependências npm** - Executa `npm install` na raiz do projeto
5. **Compila o projeto** - Executa `npm run build`
6. **Empacota a extensão** - Gera arquivo VSIX
7. **Instala no VS Code** - Instala a extensão automaticamente

---

## Configurações Aplicadas

Ambos os scripts aplicam as seguintes configurações padrão ao `settings.json`:

```json
{
  "sqlFormatP.indentSize": 4,
  "sqlFormatP.keywordCase": "upper",
  "sqlFormatP.commaPosition": "before",
  "sqlFormatP.alignColumns": false,
  "sqlFormatP.newlineBeforeJoin": true
}
```

Você pode ajustar essas configurações depois via:
- VS Code → Arquivo → Preferências → Configurações → SQL Format P
- Ou editando diretamente o `settings.json`

---

## Solução de Problemas

### "comando não encontrado" ou "não é reconhecido"

Certifique-se de que Node.js, npm e VS Code estão instalados e acessíveis via PATH:

```bash
# Verificar instalações
node --version
npm --version
code --version
```

### Script não executa (PowerShell)

Execute como administrador e permita execução de scripts:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\install-and-configure.ps1
```

### settings.json não é atualizado

- **Windows**: Verifique em `%APPDATA%\Code\User\settings.json`
- **macOS**: Verifique em `~/Library/Application Support/Code/User/settings.json`
- **Linux**: Verifique em `~/.config/Code/User/settings.json`

Se o arquivo não existir, o script criará automaticamente.

### VSIX muito grande ou problemas de empacotamento

Verifique `.vscodeignore` para garantir que arquivos desnecessários estejam sendo excluídos.

---

## Fluxo Manual (Se Preferir)

Se prefere não usar o script, execute manualmente:

```bash
# Na raiz do projeto
npm install
npm run build

# Na pasta da extensão
cd packages/vscode-extension
npx vsce package --allow-missing-repository --no-dependencies

# Instalar o VSIX gerado
# Método Recomendado: Abra o VS Code -> Extensões (Ctrl+Shift+X) -> Clique nos três pontos (...) no canto superior direito -> "Install from VSIX..." e escolha o arquivo .vsix gerado.
# Método Alternativo via Terminal (pode falhar dependendo da configuração do PATH):
code --install-extension sql-format-p-1.0.0.vsix --force
```

---

## Automatizando Atualizações

Para atualizar a extensão após mudanças no código:

```powershell
# Windows - pular atualização de settings (mais rápido)
.\install-and-configure.ps1 -SkipSettings
```

```bash
# Linux/macOS - pular atualização de settings
./install-and-configure.sh --skip-settings
```

---

## Variáveis de Ambiente

Você pode executar os scripts em diferentes contextos:

**PowerShell (com projeto em outro local):**
```powershell
cd C:\Seu\Caminho\SqlFormatP\scripts
.\install-and-configure.ps1
```

**Bash (com projeto em outro local):**
```bash
cd /seu/caminho/SqlFormatP/scripts
./install-and-configure.sh
```

Os scripts detectam automaticamente o diretório correto relativo a sua localização.

---

## Support

Para mais informações sobre o processo de instalação, consulte [INSTALLATION.md](../docs/INSTALLATION.md).
