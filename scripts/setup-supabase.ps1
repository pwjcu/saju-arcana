# Saju Arcana — Supabase + OpenAI Live Setup Script (Windows PowerShell)
param(
  [Parameter(Mandatory=$true)][string]$ProjectRef,
  [Parameter(Mandatory=$true)][string]$OpenAiApiKey,
  [string]$AllowedOrigin = "*"
)

if ($ProjectRef -notmatch '^[a-z]{20}$') {
  Write-Host "[오류] ProjectRef는 소문자 20자리 영문이어야 합니다. (예: hqqzhhqvlelonkaesbkq)" -ForegroundColor Red
  Write-Host "       'supabase projects list' 출력의 REFERENCE ID 값을 그대로 넣어주세요." -ForegroundColor Yellow
  exit 1
}

if (-not $OpenAiApiKey.StartsWith("sk-")) {
  Write-Host "[오류] OpenAiApiKey는 'sk-'로 시작하는 실제 OpenAI API 키를 넣어주세요." -ForegroundColor Red
  Write-Host "       키 발급 위치: https://platform.openai.com/api-keys" -ForegroundColor Yellow
  exit 1
}

Write-Host "1/4 Linking Supabase project ($ProjectRef)..." -ForegroundColor Cyan
supabase link --project-ref $ProjectRef
if ($LASTEXITCODE -ne 0) { Write-Host "[중단] supabase link 실패 (DB 비밀번호를 확인해 주세요)" -ForegroundColor Red; exit $LASTEXITCODE }

Write-Host "2/4 Pushing hardened PostgreSQL schema & RLS policies..." -ForegroundColor Cyan
supabase db push --linked
if ($LASTEXITCODE -ne 0) { Write-Host "[중단] supabase db push 실패" -ForegroundColor Red; exit $LASTEXITCODE }

Write-Host "3/4 Registering server-only secrets..." -ForegroundColor Cyan
supabase secrets set --project-ref $ProjectRef "OPENAI_API_KEY=$OpenAiApiKey" "APP_ALLOWED_ORIGIN=$AllowedOrigin"
if ($LASTEXITCODE -ne 0) { Write-Host "[중단] supabase secrets set 실패" -ForegroundColor Red; exit $LASTEXITCODE }

Write-Host "4/4 Deploying Edge Functions (generate-tarot-card, analyze-compatibility)..." -ForegroundColor Cyan
supabase functions deploy generate-tarot-card --project-ref $ProjectRef
if ($LASTEXITCODE -ne 0) { Write-Host "[중단] generate-tarot-card 배포 실패" -ForegroundColor Red; exit $LASTEXITCODE }

supabase functions deploy analyze-compatibility --project-ref $ProjectRef
if ($LASTEXITCODE -ne 0) { Write-Host "[중단] analyze-compatibility 배포 실패" -ForegroundColor Red; exit $LASTEXITCODE }

Write-Host ""
Write-Host "완료! 이제 .env 파일에 EXPO_PUBLIC_SUPABASE_URL 과 EXPO_PUBLIC_SUPABASE_ANON_KEY 를 입력하고 'npm run web' 을 실행하세요." -ForegroundColor Green
