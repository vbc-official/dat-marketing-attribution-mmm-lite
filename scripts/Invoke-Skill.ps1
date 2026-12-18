<#
.SYNOPSIS
PowerShell runner for standalone skill repository dat-marketing-attribution-mmm-lite.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/dat-marketing-attribution-mmm-lite'
)

$ErrorActionPreference = 'Stop'
$SkillId = '216'
$SkillSlug = 'dat-marketing-attribution-mmm-lite'
$RepoUrl = 'https://github.com/vbc-official/dat-marketing-attribution-mmm-lite.git'

$RequiredInputs = @(
    @{ Field = 'Channel Spend & Impressions'; Detail = 'Weekly/daily spend, clicks, and impressions by marketing channel.' },
    @{ Field = 'Conversion or Path Data'; Detail = 'Backend orders/revenue (for MMM) or user touchpoint sequences (for MTA).' },
    @{ Field = 'Control Variables'; Detail = 'Seasonality, promotions, price changes, and baseline organic demand.' },
    @{ Field = 'Attribution Window'; Detail = 'Lookback window (e.g., 7-day, 30-day) for user-level paths.' }
)
$Checklist = @(
    'Channel comparison table (Spend, Platform ROAS vs Backend Attributed ROAS, Marginal ROAS).',
    'Response/saturation summary identifying under-invested vs saturated channels.',
    'Budget reallocation scenario table with projected incremental revenue.',
    'Validation plan using geo-lift or holdout experiments.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Practical Multi-Touch Attribution and Lightweight Media Mix Modeling'
            Category = 'Data Analytics & Spreadsheets'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
