#!/usr/bin/env pwsh
# Fable Completion Protocol - Navigation Phase
# See SKILL.md for full documentation
# Usage: .\prepare-completion.ps1 -ProjectName "MyProject" -Goal "Complete X"

param(
    [Parameter(Mandatory)]
    [string]$ProjectName,
    
    [Parameter(Mandatory)]
    [string]$Goal,
    
    [string]$AgentName = $env:AI_AGENT_NAME,
    [string]$OutputDir = "completion-package"
)

# See full script at C:\Users\Aaron\clawd\skills\fable-completion-protocol\prepare-completion.ps1
# Copy from Plato's machine via: scp -i plato_recovery_key Aaron@10.0.0.50:C:/Users/Aaron/clawd/skills/fable-completion-protocol/prepare-completion.ps1 .
Write-Host "Fable Completion Protocol - Navigator Phase" -ForegroundColor Cyan
Write-Host "Project: $ProjectName | Goal: $Goal"
