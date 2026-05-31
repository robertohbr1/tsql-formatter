@echo off
REM ============================================
REM SQL Format P - Instalador Automatizado
REM Script para compilar, empacotar e instalar
REM ============================================

setlocal enabledelayedexpansion

REM Cores usando ANSI escape codes
set GREEN=[92m
set RED=[91m
set YELLOW=[93m
set CYAN=[96m
set RESET=[0m

echo.
echo %CYAN%========================================%RESET%
echo %CYAN%SQL Format P - Instalador Automatizado%RESET%
echo %CYAN%========================================%RESET%
echo.

REM Verificar dependências
echo %CYAN%▶ Verificando dependências...%RESET%

for %%i in (node.exe, npm.cmd, code.cmd) do (
    where %%i >nul 2>nul
    if errorlevel 1 (
        echo %RED%✗ %%i não encontrado%RESET%
        pause
        exit /b 1
    ) else (
        echo %GREEN%✓ %%i encontrado%RESET%
    )
)

REM Definir caminhos
set SCRIPT_DIR=%~dp0
set PROJECT_ROOT=%SCRIPT_DIR:~0,-1%
set PROJECT_ROOT=%PROJECT_ROOT:~0,-7%
set EXTENSION_PATH=%PROJECT_ROOT%\packages\vscode-extension
set SETTINGS_PATH=%APPDATA%\Code\User\settings.json

echo.
echo %CYAN%▶ Diretórios:%RESET%
echo   • Projeto: %PROJECT_ROOT%
echo   • Extensão: %EXTENSION_PATH%
echo   • Settings: %SETTINGS_PATH%
echo.

REM Etapa 1: Atualizar settings.json
echo %CYAN%▶ Etapa 1/4: Preparando settings.json...%RESET%

if not exist "%APPDATA%\Code\User" mkdir "%APPDATA%\Code\User"

REM Criar settings.json se não existir
if not exist "%SETTINGS_PATH%" (
    echo { >> "%SETTINGS_PATH%"
    echo } >> "%SETTINGS_PATH%"
)

REM Usar PowerShell para fazer merge das configurações (mais confiável)
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "^
    $settings = Get-Content '%SETTINGS_PATH%' ^| ConvertFrom-Json -AsHashtable; ^
    $settings['sqlFormatP.indentSize'] = 4; ^
    $settings['sqlFormatP.keywordCase'] = 'upper'; ^
    $settings['sqlFormatP.commaPosition'] = 'before'; ^
    $settings['sqlFormatP.alignColumns'] = $false; ^
    $settings['sqlFormatP.newlineBeforeJoin'] = $true; ^
    $settings ^| ConvertTo-Json -Depth 10 ^| Set-Content '%SETTINGS_PATH%' -Encoding UTF8 ^
    " 2>nul

if errorlevel 0 (
    echo %GREEN%✓ Settings atualizados com sucesso%RESET%
) else (
    echo %YELLOW%⊘ Aviso ao atualizar settings%RESET%
)

echo.
echo %CYAN%▶ Etapa 2/4: Instalando dependências...%RESET%

cd /d "%PROJECT_ROOT%"
call npm install
if errorlevel 1 (
    echo %RED%✗ Erro ao instalar dependências%RESET%
    pause
    exit /b 1
)
echo %GREEN%✓ Dependências instaladas%RESET%

echo.
echo %CYAN%▶ Etapa 3/4: Compilando projeto...%RESET%

call npm run build
if errorlevel 1 (
    echo %RED%✗ Erro ao compilar%RESET%
    pause
    exit /b 1
)
echo %GREEN%✓ Build compilado com sucesso%RESET%

echo.
echo %CYAN%▶ Etapa 4/4: Empacotando e instalando extensão...%RESET%

cd /d "%EXTENSION_PATH%"

REM Clean old .vsix files first to ensure only the latest compiled extension remains
if exist *.vsix del /f /q *.vsix

echo %CYAN%  • Gerando VSIX...%RESET%

call npx vsce package --allow-missing-repository --no-dependencies >nul 2>&1
if errorlevel 1 (
    echo %RED%✗ Erro ao gerar VSIX%RESET%
    pause
    exit /b 1
)

REM Encontrar VSIX gerado
for /f "delims=" %%F in ('dir /b *.vsix 2^>nul') do (
    set VSIX_FILE=%%F
)

if not defined VSIX_FILE (
    echo %RED%✗ Arquivo VSIX não encontrado%RESET%
    pause
    exit /b 1
)

echo %GREEN%✓ VSIX criado: !VSIX_FILE!%RESET%

echo %CYAN%  • Instalando extensão no VS Code...%RESET%

call code --install-extension !VSIX_FILE! --force
if errorlevel 1 (
    echo.
    echo %YELLOW%[!] Aviso: Não foi possível instalar a extensão automaticamente via CLI.%RESET%
    echo %CYAN%Instale-a manualmente via interface do VS Code:%RESET%
    echo   1. Abra o VS Code.
    echo   2. Abra a aba de Extensões (Ctrl+Shift+X).
    echo   3. Clique no menu de três pontos (...) no canto superior direito.
    echo   4. Escolha "Install from VSIX..." e selecione o arquivo:
    echo      %EXTENSION_PATH%\!VSIX_FILE!
    echo.
) else (
    echo %GREEN%✓ Extensão instalada com sucesso%RESET%
)

echo.
echo %GREEN%========================================%RESET%
echo %GREEN%✓ Instalação concluída com sucesso!%RESET%
echo %GREEN%========================================%RESET%
echo.
echo %CYAN%ℹ Próximos passos:%RESET%
echo   1. Abra um arquivo .sql no VS Code
echo   2. Pressione Shift+Alt+F para formatar
echo   3. Configure conforme necessário em:
echo      VS Code → Arquivo → Preferências → Configurações → SQL Format P
echo.

pause
