<#
create_service_account.ps1
Automatically create a service account and key using gcloud.
Usage: pwsh -File .\create_service_account.ps1 [-ConfigPath <path to config.yaml>] [-KeyPath <output json>]
This script supports a -DryRun switch to print actions without executing.
#>
param(
    [string]$ConfigPath = 'C:\codes\bahis\.gemini\config.yaml',
    [string]$KeyPath = 'C:\codes\bahis\.gemini\service-account.json',
    [switch]$DryRun
)

function FailIfNoGcloud {
    if (-not (Get-Command gcloud -ErrorAction SilentlyContinue)) {
        Write-Error "gcloud CLI bulunamadı. Lütfen Google Cloud SDK yüklü ve PATH'e eklenmiş olmalı."
        exit 1
    }
}

if ($DryRun) { Write-Host "*** DRY-RUN: no changes will be made ***" }

FailIfNoGcloud

if (-not (Test-Path $ConfigPath)) {
    Write-Error "Config bulunamadı: $ConfigPath"
    exit 1
}

$cfg = Get-Content $ConfigPath -Raw
if ($cfg -match 'projects:\s*[\r\n]+\s*-\s*(\S+)') { $ProjectId = $matches[1] } else { $ProjectId = Read-Host 'Proje ID girin' }

Write-Host "Project: $ProjectId"

if ($DryRun) {
    Write-Host "Would run: gcloud config set project $ProjectId"
    Write-Host "Would enable APIs: gemini.googleapis.com serviceusage.googleapis.com iam.googleapis.com"
    Write-Host "Would create service account: bahis-gemini-deployer@$ProjectId.iam.gserviceaccount.com"
    Write-Host "Would grant roles: serviceUsageAdmin, projectIamAdmin, iam.serviceAccountUser"
    Write-Host "Would create key at: $KeyPath"
    exit 0
}

gcloud config set project $ProjectId --quiet

gcloud services enable gemini.googleapis.com serviceusage.googleapis.com iam.googleapis.com --project=$ProjectId --quiet

$SaName = 'bahis-gemini-deployer'
gcloud iam service-accounts create $SaName --display-name="Bahis Gemini Deployer" --project=$ProjectId --quiet

$SaEmail = "$SaName@$ProjectId.iam.gserviceaccount.com"
Write-Host "Service account: $SaEmail"

gcloud projects add-iam-policy-binding $ProjectId --member="serviceAccount:$SaEmail" --role="roles/serviceusage.serviceUsageAdmin" --quiet
gcloud projects add-iam-policy-binding $ProjectId --member="serviceAccount:$SaEmail" --role="roles/resourcemanager.projectIamAdmin" --quiet
gcloud projects add-iam-policy-binding $ProjectId --member="serviceAccount:$SaEmail" --role="roles/iam.serviceAccountUser" --quiet

# Ensure target dir
$dir = Split-Path $KeyPath -Parent
if (-not (Test-Path $dir)) { New-Item -Path $dir -ItemType Directory -Force | Out-Null }

gcloud iam service-accounts keys create $KeyPath --iam-account=$SaEmail --project=$ProjectId --quiet

if (Test-Path $KeyPath) { Write-Host "Key written to $KeyPath" } else { Write-Error "Key creation failed"; exit 1 }

$UniqueId = (gcloud iam service-accounts describe $SaEmail --project=$ProjectId --format='value(uniqueId)')
Write-Host "Service account uniqueId: $UniqueId"

Write-Host "You should add domain-wide delegation (if needed) in Admin Console using the above UniqueId and the scope: https://www.googleapis.com/auth/apps.licensing"
