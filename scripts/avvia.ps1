$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)
docker compose up -d --build
Write-Host ""
Write-Host "Corso    http://localhost:8080"
Write-Host "Adminer  http://localhost:8081"
Write-Host "Sistema MySQL, server db, utente aula, password aula, database cadmo"
