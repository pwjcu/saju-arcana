# 사주 아르카나 (Saju Arcana)

> 내 사주(24절기 정밀 만세력·띠·연도별 세운)를 한 장의 수집형 아르누보 타로카드로 시각화하고, 3D 플립 뒷면 해독(990원)·직업/풍수 점수화·MBTI 교차 궁합·6장 덱 300점 제로섬 배틀까지 즐길 수 있는 React Native(Expo) + Supabase + OpenAI 앱

## 핵심 구현 기능
- **정밀 만세력 엔진 (`src/engine/manseEngine.ts`)**: `24기입기시각(1920-2100)` 데이터를 내장해 1920~2100년 절기 입기 시각 분 단위까지 정확히 연·월·일·시주 및 세운·띠를 산출합니다. 출생 시각 미상 시 임의 추정 없이 정확한 **삼주(6글자)**로 계산합니다.
- **3D 플립 타로카드 & 990원 마이크로 언락 (`src/components/TarotFlipCard.tsx`, `PaywallModal.tsx`)**:
  - 앞면: 검증된 아르누보 금박 화풍 프리셋(`gpt-image-1` 연동) + 연도별 세운(`2026 丙午`, `2027 丁未`, `2028 戊申`) 전환
  - 뒷면: 클릭 시 3D 회전, 30% 무료 선공개 + 핵심 상징/세운/MBTI 교차 인사이트 990원 해제 (올인원 패스 2,400원 포함)
- **직업 추천 & 인터랙티브 풍수 점수화 (`src/components/FengShuiScorer.tsx`)**: 옷 색깔·방위·소품·지역 조합을 탭하면 내 사주와의 실시간 풍수 싱크로율(0~100점)이 즉시 계산됩니다.
- **관계별 궁합 & 친목/이성 운명 매칭 (`src/screens/CompatibilityScreen.tsx`)**: 관계 필수 선택, 쌍방 입력 시에만 활성화되는 MBTI 결합 궁합, 친목(전체)/이성(이성만) 목적 분리 매칭 및 인앱 채팅.
- **Phase 2: 300점 제로섬 6장 덱 카드 배틀 & 주간 랭킹 (`src/engine/battleEngine.ts`, `BattleScreen.tsx`)**: 어떤 사주든 총합 300점으로 정규화되어 오행 상극(×1.5배)과 전술 스킬(관통·반전·수호·탈취·역전) 수싸움으로 승부합니다.

## 빠른 실행 (로컬 데모 모드)
API 키 없이도 즉시 모든 기능(만세력·3D 플립·풍수 점수·궁합·매칭 채팅·6장 카드 배틀)을 실행할 수 있습니다.

```bash
npm install
npm run web      # 브라우저에서 바로 확인
# 또는
npm start        # Expo Go (iOS / Android) QR 실행
```

## 테스트 및 타입 검증
```bash
npm run typecheck
npm test
```

## Supabase + OpenAI 실서비스 연동
1. `.env.example`을 `.env`로 복사하고 `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`를 입력합니다.
2. `supabase/migrations/001_initial_schema.sql`을 Supabase SQL Editor에 적용하고, Storage에 `tarot-cards` (Public) 버킷을 생성합니다.
3. Edge Functions 배포 및 OpenAI 시크릿 등록:
   ```bash
   supabase secrets set OPENAI_API_KEY=sk-...
   supabase functions deploy generate-tarot-card
   supabase functions deploy analyze-compatibility
   ```
