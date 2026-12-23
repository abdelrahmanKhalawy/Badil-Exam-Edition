@echo off
setlocal
set "ROOT=%~dp0"

start "Badil API" powershell -NoExit -Command "Set-Location -LiteralPath '%ROOT%Badil.API'; dotnet run --launch-profile http"
start "Badil React" powershell -NoExit -Command "Set-Location -LiteralPath '%ROOT%Badil.Web'; if (!(Test-Path node_modules)) { npm install }; npm run dev"

echo API:    http://localhost:5269
echo React:  http://localhost:5173
