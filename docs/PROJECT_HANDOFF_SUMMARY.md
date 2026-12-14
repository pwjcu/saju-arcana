# 사주 아르카나 (Saju Arcana) — Project Handoff & Status Summary

> 기준 시점: 2026-12-07 | Commit: `bf7c97b` (`main`)

## 1. 핵심 링크 및 인프라
- **GitHub 저장소**: https://github.com/pwjcu/saju-arcana
- **라이브 웹 미리보기 (GitHub Pages)**: https://pwjcu.github.io/saju-arcana/ (`HTTP 200` 정상 가동)
- **GitHub Actions**: https://github.com/pwjcu/saju-arcana/actions
- **Supabase 운영 프로젝트**: `saju-arcana` (Ref: `dcttkwsiuvpjogwmjulm`, Region: `ap-northeast-2`)
  - Dashboard: https://supabase.com/dashboard/project/dcttkwsiuvpjogwmjulm
  - 적용 마이그레이션: `001_initial_schema.sql`, `002_storage_bucket.sql`, `003_lock_sensitive_columns.sql`
  - 배포 Edge Functions: `generate-tarot-card`, `analyze-compatibility`
  - Storage: `tarot-cards` (Public)
  - Auth: `enable_anonymous_sign_ins = true`

## 2. 로컬 경로 맵
- **앱 프로젝트 루트**: `C:\Users\pwjcu\.gemini\antigravity\scratch\saju-arcana`
- **원본 사주 데이터 폴더**: `C:\Users\pwjcu\Desktop\사주프롬프트`
  - `24기입기시각(1920-2100)_20260902.txt` → `src/data/solarTerms.ts` (100% 반영)
  - `안개의 가시 수호자.png` → `assets/sample-cards/thorns-of-mist.png` (화풍 기준)
  - `MBTI_기반_시주추정_로직_검토보고서_Ver1.1.md` → 시주 역추정 금지·삼주 처리·서머타임 원칙 반영
  - `범용_궁합_분석_프롬프트.md` → 관계 필수·비운명론 원칙 반영
  - `명리학_이론_조견표_범용_배포본.md` → 기본부 반영 완료 / 다음 단계: 대운·12운성·궁통보감 조후표·적천수·공망·형파해 풀 탑재
  - `사주입체해석_01-16_WORD.zip` / `PDF.zip` → 추후 심화 리포트 DLC 참고용

## 3. 즉시 남은 조치 & 다음 우선순위
1. 실제 영문 OpenAI API 키 등록:
   `supabase secrets set --project-ref dcttkwsiuvpjogwmjulm OPENAI_API_KEY="sk-실제영문키"`
2. 사주 데이터 풀(Full) 탑재 (대운·12운성·궁통보감·적천수·공망·형파해)
3. UI/디자인 전면 리뉴얼 (커밋 시 GitHub Pages 자동 반영)
4. 출시 준비 (서버측 배틀 판정, StoreKit/Play Billing 영수증 검증, Realtime 채팅 + 신고/차단)
