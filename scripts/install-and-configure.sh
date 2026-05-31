#!/bin/bash
#
# SQL Format P - Script de Instalação e Configuração Automatizada
#
# Automatiza:
# 1. Atualizar settings.json do VS Code
# 2. Instalar dependências npm
# 3. Compilar o projeto
# 4. Empacotar a extensão
# 5. Instalar a extensão no VS Code
#
# Uso: ./install-and-configure.sh [--skip-settings] [--skip-build]
#

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Funções de output
log_info() {
    echo -e "${CYAN}▶ $1${NC}"
}

log_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

log_error() {
    echo -e "${RED}✗ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⊘ $1${NC}"
}

# Parseamento de argumentos
SKIP_SETTINGS=false
SKIP_BUILD=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --skip-settings)
            SKIP_SETTINGS=true
            shift
            ;;
        --skip-build)
            SKIP_BUILD=true
            shift
            ;;
        *)
            log_error "Argumento desconhecido: $1"
            exit 1
            ;;
    esac
done

# Detectar SO e caminho do settings.json
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    VSCODE_SETTINGS_PATH="$HOME/Library/Application Support/Code/User/settings.json"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    VSCODE_SETTINGS_PATH="$HOME/.config/Code/User/settings.json"
else
    log_error "Sistema operacional não suportado: $OSTYPE"
    exit 1
fi

# Diretórios do projeto
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
EXTENSION_PATH="$PROJECT_ROOT/packages/vscode-extension"

# Validações iniciais
echo ""
echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}SQL Format P - Instalador Automatizado${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

log_info "Verificando dependências..."

# Verificar comandos obrigatórios
for cmd in node npm code; do
    if command -v "$cmd" &> /dev/null; then
        log_success "$cmd encontrado"
    else
        log_error "$cmd não encontrado"
        exit 1
    fi
done

log_info "Diretórios:"
echo "  • Projeto: $PROJECT_ROOT"
echo "  • Extensão: $EXTENSION_PATH"
echo "  • Settings: $VSCODE_SETTINGS_PATH"
echo ""

# Atualizar settings.json
if [ "$SKIP_SETTINGS" = false ]; then
    log_info "Etapa 1/4: Atualizando settings.json..."
    
    # Criar diretório se não existir
    mkdir -p "$(dirname "$VSCODE_SETTINGS_PATH")"
    
    # Se o arquivo não existir, criar com um objeto JSON vazio
    if [ ! -f "$VSCODE_SETTINGS_PATH" ]; then
        echo "{}" > "$VSCODE_SETTINGS_PATH"
    fi
    
    # Usar jq para fazer merge das configurações (requer jq instalado)
    if command -v jq &> /dev/null; then
        jq '. + {
            "sqlFormatP.indentSize": 4,
            "sqlFormatP.keywordCase": "upper",
            "sqlFormatP.commaPosition": "before",
            "sqlFormatP.alignColumns": false,
            "sqlFormatP.newlineBeforeJoin": true
        }' "$VSCODE_SETTINGS_PATH" > "$VSCODE_SETTINGS_PATH.tmp"
        
        mv "$VSCODE_SETTINGS_PATH.tmp" "$VSCODE_SETTINGS_PATH"
        log_success "Settings atualizados com sucesso"
    else
        log_warning "jq não está instalado. Pulando merge de configurações."
        log_info "Instale com: apt-get install jq (Linux) ou brew install jq (macOS)"
    fi
else
    log_warning "Etapa 1/4: Pulada (--skip-settings)"
fi

# Instalar e compilar
if [ "$SKIP_BUILD" = false ]; then
    log_info "Etapa 2/4: Instalando dependências..."
    cd "$PROJECT_ROOT"
    
    if ! npm install; then
        log_error "Falha ao instalar dependências"
        exit 1
    fi
    log_success "Dependências instaladas"
    
    log_info "Etapa 3/4: Compilando projeto..."
    if ! npm run build; then
        log_error "Falha ao compilar o projeto"
        exit 1
    fi
    log_success "Build compilado com sucesso"
else
    log_warning "Etapas 2-3/4: Puladas (--skip-build)"
fi

# Empacotar e instalar extensão
log_info "Etapa 4/4: Empacotando e instalando extensão..."

cd "$EXTENSION_PATH"

# Clean old .vsix files first to ensure only the latest compiled extension remains
rm -f *.vsix

# Empacotar
log_info "Gerando VSIX..."
if ! npx vsce package --allow-missing-repository --no-dependencies > /dev/null 2>&1; then
    log_error "Falha ao gerar VSIX"
    exit 1
fi

# Encontrar VSIX gerado
VSIX_FILE=$(ls -t *.vsix 2>/dev/null | head -n1)
if [ -z "$VSIX_FILE" ]; then
    log_error "Arquivo VSIX não encontrado"
    exit 1
fi

log_success "VSIX criado: $VSIX_FILE"

# Instalar
log_info "Instalando extensão no VS Code..."
if ! code --install-extension "$VSIX_FILE" --force; then
    echo ""
    log_warning "Não foi possível instalar a extensão automaticamente via CLI."
    log_info "Instale-a manualmente via interface do VS Code:"
    echo "  1. Abra o VS Code."
    echo "  2. Abra a aba de Extensões (Ctrl+Shift+X)."
    echo "  3. Clique no menu de três pontos (...) no canto superior direito."
    echo "  4. Escolha 'Install from VSIX...' e selecione o arquivo:"
    echo "     $EXTENSION_PATH/$VSIX_FILE"
    echo ""
else
    log_success "Extensão instalada com sucesso"
fi

# Conclusão
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✓ Instalação concluída com sucesso!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
log_info "Próximos passos:"
echo "  1. Abra um arquivo .sql no VS Code"
echo "  2. Pressione Shift+Alt+F para formatar"
echo "  3. Configure conforme necessário em:"
echo "     VS Code → Arquivo → Preferências → Configurações → SQL Format P"
echo ""
