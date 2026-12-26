@echo off
setlocal
rem Not in this folder: Windows would not let go of it while a chat is open, and Uninstall would fail.
set "HERE=%~dp0"
cd /d "%SystemRoot%"
if defined CODEX_MCP_NODE_PATH if exist "%CODEX_MCP_NODE_PATH%" (
  "%CODEX_MCP_NODE_PATH%" "%HERE%server.mjs"
  exit /b
)
if defined CODEX_BROWSER_USE_NODE_PATH if exist "%CODEX_BROWSER_USE_NODE_PATH%" (
  "%CODEX_BROWSER_USE_NODE_PATH%" "%HERE%server.mjs"
  exit /b
)
if defined CODEX_ELECTRON_RESOURCES_PATH if exist "%CODEX_ELECTRON_RESOURCES_PATH%\cua_node\bin\node.exe" (
  "%CODEX_ELECTRON_RESOURCES_PATH%\cua_node\bin\node.exe" "%HERE%server.mjs"
  exit /b
)
if defined CODEX_APP_RUNTIME_CLI_PATH for %%I in ("%CODEX_APP_RUNTIME_CLI_PATH%") do if exist "%%~dpIcua_node\bin\node.exe" (
  "%%~dpIcua_node\bin\node.exe" "%HERE%server.mjs"
  exit /b
)
if defined CODEX_CLI_PATH for %%I in ("%CODEX_CLI_PATH%") do if exist "%%~dpIcua_node\bin\node.exe" (
  "%%~dpIcua_node\bin\node.exe" "%HERE%server.mjs"
  exit /b
)
if defined USERPROFILE if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" (
  "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" "%HERE%server.mjs"
  exit /b
)
if defined LOCALAPPDATA for /d %%D in ("%LOCALAPPDATA%\OpenAI\Codex\runtimes\cua_node\*") do if exist "%%~fD\bin\node.exe" (
  "%%~fD\bin\node.exe" "%HERE%server.mjs"
  exit /b
)
where node >nul 2>&1
if not errorlevel 1 (
  node "%HERE%server.mjs"
  exit /b
)
echo Prompt Bar found no Node runtime. Update the ChatGPT app. 1>&2
exit /b 127
