import { create } from 'zustand';
import { calculateManse, type BirthInput } from '../engine/manseEngine.ts';
import { analyzeSaju, type BloodType, type SajuAnalysis } from '../engine/sajuAnalyzer.ts';
import { computeEloDelta } from '../engine/battleEngine.ts';
import { generateTarotCardArtwork, type GeneratedCardResult } from '../services/openaiService.ts';
import { ensureSupabaseProfileSynced } from '../services/supabaseSync.ts';
import type { MatchPurpose } from '../engine/compatibilityEngine.ts';

export type UnlockModule = 'backCard' | 'career' | 'fengShui' | 'allInOne';

export interface UserProfile {
  nickname: string;
  birth: BirthInput;
  mbti: string | null;
  bloodType: BloodType | null;
  nationality: string;
}

export interface YearUnlocks {
  backCard: boolean;
  career: boolean;
  fengShui: boolean;
}

export interface RankedPlayer {
  id: string;
  nickname: string;
  gender: 'male' | 'female';
  birth: BirthInput;
  mbti: string | null;
  bloodType: BloodType;
  rating: number;
  wins: number;
  losses: number;
  bio: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner';
  text: string;
  timestamp: string;
}

// Seeded community profiles (for instant Phase 1 Destined Matching & Phase 2 Ranked Battle)
export const SEEDED_PLAYERS: readonly RankedPlayer[] = [
  {
    id: 'rank-1',
    nickname: '불꽃의 서리',
    gender: 'female',
    birth: { year: 1996, month: 6, day: 18, hour: 11, minute: 20, gender: 'female' },
    mbti: 'ENFP',
    bloodType: 'B',
    rating: 1285,
    wins: 19,
    losses: 5,
    bio: '병화 태양의 직감으로 수싸움 즐기는 카드 수집가',
  },
  {
    id: 'rank-2',
    nickname: '겨울산의 검',
    gender: 'male',
    birth: { year: 1993, month: 11, day: 9, hour: 19, minute: 40, gender: 'male' },
    mbti: 'ISTJ',
    bloodType: 'A',
    rating: 1240,
    wins: 15,
    losses: 6,
    bio: '경금 결단력과 무토 방어로 후반 역전 노립니다',
  },
  {
    id: 'rank-3',
    nickname: '새벽달 정원',
    gender: 'female',
    birth: { year: 1998, month: 3, day: 25, isTimeUnknown: true, gender: 'female' },
    mbti: 'INFJ',
    bloodType: 'AB',
    rating: 1190,
    wins: 12,
    losses: 7,
    bio: '봄날 을목의 유연함으로 상성 반전하는 스타일',
  },
  {
    id: 'rank-4',
    nickname: '심연의 나침반',
    gender: 'male',
    birth: { year: 1994, month: 8, day: 4, hour: 5, minute: 15, gender: 'male' },
    mbti: 'ENTP',
    bloodType: 'O',
    rating: 1155,
    wins: 10,
    losses: 6,
    bio: '임수 편재 덱 · 사주+MBTI 궁합 수다 환영해요',
  },
  {
    id: 'rank-5',
    nickname: '황금빛 등불',
    gender: 'female',
    birth: { year: 1997, month: 10, day: 12, hour: 22, minute: 10, gender: 'female' },
    mbti: 'ISFP',
    bloodType: 'O',
    rating: 1110,
    wins: 8,
    losses: 5,
    bio: '정화 촛불 기운 · 차분한 친목과 타로 해석 좋아합니다',
  },
];

const DEFAULT_PROFILE: UserProfile = {
  nickname: '안개수호자',
  birth: {
    year: 1995,
    month: 12,
    day: 14,
    hour: 7,
    minute: 30,
    isTimeUnknown: false,
    gender: 'male',
  },
  mbti: 'INTJ',
  bloodType: 'O',
  nationality: 'KR',
};

const defaultAnalysis = analyzeSaju(calculateManse(DEFAULT_PROFILE.birth, 2026), DEFAULT_PROFILE.mbti);

interface AppState {
  hasCompletedOnboarding: boolean;
  supabaseProfileId: string | null;
  profile: UserProfile;
  selectedYear: number;
  analysis: SajuAnalysis;
  generatedCards: Record<number, GeneratedCardResult>;
  isGeneratingCard: boolean;
  unlocksByYear: Record<number, YearUnlocks>;
  matchPurpose: MatchPurpose;
  acceptedMatchIds: string[];
  chatsByMatchId: Record<string, ChatMessage[]>;
  myRating: number;
  myWins: number;
  myLosses: number;
  leaderboard: RankedPlayer[];

  completeOnboarding: (profile: UserProfile) => void;
  resetOnboarding: () => void;
  setSelectedYear: (year: number) => void;
  generateCardForSelectedYear: () => Promise<void>;
  unlockModule: (year: number, module: UnlockModule) => void;
  setMatchPurpose: (purpose: MatchPurpose) => void;
  acceptMatch: (matchId: string, partnerNickname: string) => void;
  sendChatMessage: (matchId: string, text: string) => void;
  recordBattleResult: (winner: 'player' | 'opponent' | 'draw', opponentRating: number) => number;
}

const emptyUnlocks = (): YearUnlocks => ({
  backCard: false,
  career: false,
  fengShui: false,
});

export const useAppStore = create<AppState>((set, get) => ({
  hasCompletedOnboarding: false,
  supabaseProfileId: null,
  profile: DEFAULT_PROFILE,
  selectedYear: 2026,
  analysis: defaultAnalysis,
  generatedCards: {},
  isGeneratingCard: false,
  unlocksByYear: {
    2026: emptyUnlocks(),
  },
  matchPurpose: 'friendship',
  acceptedMatchIds: [],
  chatsByMatchId: {},
  myRating: 1050,
  myWins: 0,
  myLosses: 0,
  leaderboard: [...SEEDED_PLAYERS],

  completeOnboarding: (profile) => {
    const year = get().selectedYear;
    const manse = calculateManse(profile.birth, year);
    const analysis = analyzeSaju(manse, profile.mbti);
    set({
      hasCompletedOnboarding: true,
      profile,
      analysis,
      generatedCards: {},
      unlocksByYear: { [year]: emptyUnlocks() },
    });
    // Background sync to Supabase if configured
    void ensureSupabaseProfileSynced(profile, analysis).then((synced) => {
      if (synced?.profileId) set({ supabaseProfileId: synced.profileId });
    });
  },

  resetOnboarding: () => set({ hasCompletedOnboarding: false }),

  setSelectedYear: (year) => {
    const { profile, unlocksByYear } = get();
    const manse = calculateManse(profile.birth, year);
    const analysis = analyzeSaju(manse, profile.mbti);
    set({
      selectedYear: year,
      analysis,
      unlocksByYear: {
        ...unlocksByYear,
        [year]: unlocksByYear[year] ?? emptyUnlocks(),
      },
    });
  },

  generateCardForSelectedYear: async () => {
    const { profile, analysis, selectedYear, generatedCards } = get();
    set({ isGeneratingCard: true });
    try {
      let profileId = get().supabaseProfileId;
      if (!profileId) {
        const synced = await ensureSupabaseProfileSynced(profile, analysis);
        if (synced?.profileId) {
          profileId = synced.profileId;
          set({ supabaseProfileId: profileId });
        }
      }
      const result = await generateTarotCardArtwork(analysis, profileId ?? undefined);
      set({
        generatedCards: {
          ...generatedCards,
          [selectedYear]: result,
        },
      });
    } finally {
      set({ isGeneratingCard: false });
    }
  },

  unlockModule: (year, module) => {
    const cur = get().unlocksByYear[year] ?? emptyUnlocks();
    const next: YearUnlocks =
      module === 'allInOne'
        ? { backCard: true, career: true, fengShui: true }
        : { ...cur, [module]: true };
    set({
      unlocksByYear: {
        ...get().unlocksByYear,
        [year]: next,
      },
    });
  },

  setMatchPurpose: (purpose) => set({ matchPurpose: purpose }),

  acceptMatch: (matchId, partnerNickname) => {
    const { acceptedMatchIds, chatsByMatchId } = get();
    if (acceptedMatchIds.includes(matchId)) return;
    set({
      acceptedMatchIds: [...acceptedMatchIds, matchId],
      chatsByMatchId: {
        ...chatsByMatchId,
        [matchId]: [
          {
            id: `sys-${Date.now()}`,
            sender: 'partner',
            text: `안녕하세요! 우리 사주 타로카드 궁합이 잘 맞아서 매칭됐네요 ✨ 어떤 카드가 나오셨어요?`,
            timestamp: '방금',
          },
        ],
      },
    });
    void partnerNickname;
  },

  sendChatMessage: (matchId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const prev = get().chatsByMatchId[matchId] ?? [];
    const nowMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'me',
      text: trimmed,
      timestamp: '방금',
    };
    set({
      chatsByMatchId: {
        ...get().chatsByMatchId,
        [matchId]: [...prev, nowMsg],
      },
    });
  },

  recordBattleResult: (winner, opponentRating) => {
    const { myRating, myWins, myLosses } = get();
    const delta = computeEloDelta(myRating, opponentRating, winner, 24);
    set({
      myRating: Math.max(800, myRating + delta),
      myWins: myWins + (winner === 'player' ? 1 : 0),
      myLosses: myLosses + (winner === 'opponent' ? 1 : 0),
    });
    return delta;
  },
}));
