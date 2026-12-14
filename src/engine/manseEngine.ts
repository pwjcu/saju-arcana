// Deterministic Korean Manse-ryeok (만세력) Engine — Hardened v2
// Fixes ALL P1/P2 findings from Claude Code & Codex CLI cross-reviews:
// 1. Strict Gregorian date/leap-year/time/range (1920–2100) validation
// 2. 1919 대설 anchor so 1920-01-01 ~ 1920-01-06 23:40 accurately yields 丙子
// 3. Historical Korean DST (1948–51, 1955–60, 1987–88) & UTC+8:30 (1954–61) civil-time correction
// 4. Proper 23:00–23:59 야자시(yajasi) & 23h_change handling (hour stem continuous across midnight)
// 5. Solar-term day unknown-time detection (`boundaryAmbiguous` + before/after candidate note)

import { SOLAR_TERMS_BY_YEAR } from '../data/solarTerms.ts';
import {
  BRANCHES,
  STEMS,
  type BranchHanja,
  type BranchMeta,
  type StemHanja,
  type StemMeta,
} from '../data/myeongriReference.ts';

export type ZiDayChangeMode = 'yajasi' | '23h_change';

export interface BirthInput {
  year: number;
  month: number; // 1–12 (Solar/Gregorian)
  day: number; // 1–31
  hour?: number | null; // 0–23, null/undefined if unknown
  minute?: number | null; // 0–59
  isTimeUnknown?: boolean;
  gender: 'male' | 'female' | 'other';
  ziDayChangeMode?: ZiDayChangeMode; // default 'yajasi'
  applyKoreaHistoricalTz?: boolean; // default true
}

export interface Pillar {
  stem: StemHanja;
  branch: BranchHanja;
  label: string;
  hangul: string;
  stemMeta: StemMeta;
  branchMeta: BranchMeta;
}

export interface DaeunCycle {
  index: number;
  startAge: number;
  endAge: number;
  pillar: Pillar;
  isCurrent: boolean;
}

export interface ManseResult {
  yearPillar: Pillar;
  monthPillar: Pillar;
  dayPillar: Pillar;
  hourPillar: Pillar | null;
  isTimeUnknown: boolean;
  ziDayChangeMode: ZiDayChangeMode;
  historicalOffsetMinutes: number; // Offset applied relative to UTC+9 (e.g. -60 during 1988 Seoul DST)
  boundaryAmbiguous: boolean;
  boundaryNoteKo: string | null;
  dayMaster: StemMeta;
  zodiacAnimalKo: string;
  zodiacAnimalEn: string;
  seunYear: number;
  seunPillar: Pillar;
  seunZodiacKo: string;
  daeunDirection: 'forward' | 'backward';
  daeunStartAge: number;
  daeunCycles: DaeunCycle[];
  birthSummary: string;
}

export class ManseValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ManseValidationError';
  }
}

// Pre-1920 boundary anchor: 1919 대설 (21) was 1919-12-08 06:11 KST
const PRE_1920_DAESEOL = { mins: Date.UTC(1919, 11, 8, 6, 11) / 60000, code: 21, termYear: 1919 };

// Term code -> Earthly branch index (0=子, 1=丑, 2=寅 ... 11=亥)
const TERM_CODE_TO_MONTH_BRANCH: Readonly<Record<number, number>> = {
  1: 2, // 입춘 -> 寅
  3: 3, // 경칩 -> 卯
  5: 4, // 청명 -> 辰
  7: 5, // 입하 -> 巳
  9: 6, // 망종 -> 午
  11: 7, // 소서 -> 未
  13: 8, // 입추 -> 申
  15: 9, // 백로 -> 酉
  17: 10, // 한로 -> 戌
  19: 11, // 입동 -> 亥
  21: 0, // 대설 -> 子
  23: 1, // 소한 -> 丑
};

function makePillar(stemIdx: number, branchIdx: number): Pillar {
  const s = STEMS[((stemIdx % 10) + 10) % 10];
  const b = BRANCHES[((branchIdx % 12) + 12) % 12];
  return {
    stem: s.hanja,
    branch: b.hanja,
    label: `${s.hanja}${b.hanja}`,
    hangul: `${s.hangul}${b.hangul}`,
    stemMeta: s,
    branchMeta: b,
  };
}

function toEpochMinutes(year: number, month: number, day: number, hour: number, minute: number): number {
  return Math.floor(Date.UTC(year, month - 1, day, hour, minute) / 60000);
}

/**
 * Validates strict calendar existence (rejects 2023-02-29, 2024-02-30, 2100-02-29, out-of-range years/times).
 */
export function validateBirthInput(input: BirthInput): void {
  const { year, month, day } = input;
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new ManseValidationError('생년월일은 정수로 입력해 주세요.');
  }
  if (year < 1920 || year > 2100) {
    throw new ManseValidationError('만세력 지원 범위는 1920년 ~ 2100년입니다.');
  }
  if (month < 1 || month > 12) {
    throw new ManseValidationError('월은 1~12 사이여야 합니다.');
  }
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    throw new ManseValidationError(`존재하지 않는 날짜입니다: ${year}-${month}-${day}`);
  }

  const isUnknown = Boolean(input.isTimeUnknown) || input.hour === null || input.hour === undefined;
  if (!isUnknown) {
    const h = input.hour!;
    const min = input.minute ?? 0;
    if (!Number.isInteger(h) || h < 0 || h > 23) {
      throw new ManseValidationError('출생 시(hour)는 0~23 사이 정수여야 합니다.');
    }
    if (!Number.isInteger(min) || min < 0 || min > 59) {
      throw new ManseValidationError('출생 분(minute)은 0~59 사이 정수여야 합니다.');
    }
  }
}

// Historical Korea DST windows (civil clock ran 60 min ahead of standard time -> subtract 60 min to reach standard time)
const KOREA_DST_RANGES: ReadonlyArray<readonly [number, number]> = [
  [Date.UTC(1948, 5, 1, 0, 0), Date.UTC(1948, 8, 13, 0, 0)],
  [Date.UTC(1949, 3, 3, 0, 0), Date.UTC(1949, 8, 11, 0, 0)],
  [Date.UTC(1950, 3, 1, 0, 0), Date.UTC(1950, 8, 10, 0, 0)],
  [Date.UTC(1951, 4, 6, 0, 0), Date.UTC(1951, 8, 9, 0, 0)],
  [Date.UTC(1955, 4, 5, 0, 0), Date.UTC(1955, 8, 9, 0, 0)],
  [Date.UTC(1956, 4, 20, 0, 0), Date.UTC(1956, 8, 30, 0, 0)],
  [Date.UTC(1957, 4, 5, 0, 0), Date.UTC(1957, 8, 22, 0, 0)],
  [Date.UTC(1958, 4, 4, 0, 0), Date.UTC(1958, 8, 21, 0, 0)],
  [Date.UTC(1959, 4, 3, 0, 0), Date.UTC(1959, 8, 20, 0, 0)],
  [Date.UTC(1960, 4, 1, 0, 0), Date.UTC(1960, 8, 18, 0, 0)],
  [Date.UTC(1987, 4, 10, 2, 0), Date.UTC(1987, 9, 11, 3, 0)],
  [Date.UTC(1988, 4, 8, 2, 0), Date.UTC(1988, 9, 9, 3, 0)],
];

const UTC_830_START = Date.UTC(1954, 2, 21, 0, 0);
const UTC_830_END = Date.UTC(1961, 7, 10, 0, 0);

/**
 * Returns minutes to ADD to Korean recorded civil time to map onto the UTC+9 solar-term axis.
 * - During UTC+8:30 era (1954-03-21 ~ 1961-08-09): civil clock is 30 min behind UTC+9 -> +30 min
 * - During Korean DST (e.g. 1987–1988): civil clock is 60 min ahead -> -60 min
 */
export function getKoreaCivilToUtc9OffsetMinutes(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number
): number {
  const civilMs = Date.UTC(year, month - 1, day, hour, minute);
  let delta = 0;
  if (civilMs >= UTC_830_START && civilMs < UTC_830_END) {
    delta += 30;
  }
  for (const [start, end] of KOREA_DST_RANGES) {
    if (civilMs >= start && civilMs < end) {
      delta -= 60;
      break;
    }
  }
  return delta;
}

export function getAnnualPillar(year: number): Pillar {
  const offset = (((year - 4) % 60) + 60) % 60;
  return makePillar(offset % 10, offset % 12);
}

function collectTermsAround(year: number): Array<{ mins: number; code: number; termYear: number }> {
  const allTerms: Array<{ mins: number; code: number; termYear: number }> = [PRE_1920_DAESEOL];
  for (const y of [year - 1, year, year + 1]) {
    const list = SOLAR_TERMS_BY_YEAR[y];
    if (!list) continue;
    for (const [code, m, d, h, min] of list) {
      allTerms.push({
        mins: toEpochMinutes(y, m, d, h, min),
        code,
        termYear: y,
      });
    }
  }
  allTerms.sort((a, b) => a.mins - b.mins);
  return allTerms;
}

function computeYearAndMonthAt(
  utc9Mins: number,
  year: number,
  allTerms: Array<{ mins: number; code: number; termYear: number }>
): { yearPillar: Pillar; monthPillar: Pillar } {
  const ipchunThisYear = allTerms.find((t) => t.termYear === year && t.code === 1);
  let sajuYear = year;
  if (ipchunThisYear && utc9Mins < ipchunThisYear.mins) {
    sajuYear = year - 1;
  }
  const yearPillar = getAnnualPillar(sajuYear);

  let activeTermCode = 21; // 1919 대설 (子) safe baseline
  for (const t of allTerms) {
    if (t.mins <= utc9Mins) {
      activeTermCode = t.code;
    } else {
      break;
    }
  }

  const monthBranchIdx = TERM_CODE_TO_MONTH_BRANCH[activeTermCode] ?? 0;
  // 오호둔 (五虎遁)
  const firstMonthStemIdx = ((yearPillar.stemMeta.index % 5) * 2 + 2) % 10;
  const monthsFromYin = ((monthBranchIdx - 2) + 12) % 12;
  const monthStemIdx = (firstMonthStemIdx + monthsFromYin) % 10;
  return {
    yearPillar,
    monthPillar: makePillar(monthStemIdx, monthBranchIdx),
  };
}

/**
 * Exact Manse-ryeok computation from solar birth date/time using 24기입기시각(1920-2100).
 */
export function calculateManse(input: BirthInput, targetSeunYear = 2026): ManseResult {
  validateBirthInput(input);

  const { year, month, day } = input;
  const ziDayChangeMode: ZiDayChangeMode = input.ziDayChangeMode ?? 'yajasi';
  const applyHistoricalTz = input.applyKoreaHistoricalTz ?? true;
  const isTimeUnknown = Boolean(input.isTimeUnknown) || input.hour === null || input.hour === undefined;

  const rawHour = isTimeUnknown ? 12 : input.hour!;
  const rawMinute = isTimeUnknown ? 0 : (input.minute ?? 0);

  const historicalOffsetMinutes =
    applyHistoricalTz && !isTimeUnknown
      ? getKoreaCivilToUtc9OffsetMinutes(year, month, day, rawHour, rawMinute)
      : 0;

  const utc9Mins = toEpochMinutes(year, month, day, rawHour, rawMinute) + historicalOffsetMinutes;
  const allTerms = collectTermsAround(year);

  const { yearPillar, monthPillar } = computeYearAndMonthAt(utc9Mins, year, allTerms);

  // Detect Solar-Term boundary ambiguity when birth time is unknown
  let boundaryAmbiguous = false;
  let boundaryNoteKo: string | null = null;
  if (isTimeUnknown) {
    const startOfDay = toEpochMinutes(year, month, day, 0, 0);
    const endOfDay = toEpochMinutes(year, month, day, 23, 59);
    const termOnDate = allTerms.find((t) => t.mins >= startOfDay && t.mins <= endOfDay);
    if (termOnDate) {
      const before = computeYearAndMonthAt(termOnDate.mins - 1, year, allTerms);
      const after = computeYearAndMonthAt(termOnDate.mins, year, allTerms);
      boundaryAmbiguous = true;
      boundaryNoteKo = `출생일이 절입 경계일이라 출생 시각에 따라 연·월주가 ${before.yearPillar.label}·${before.monthPillar.label} 또는 ${after.yearPillar.label}·${after.monthPillar.label}로 달라질 수 있습니다.`;
    }
  }

  // Reconstruct normalized UTC+9 wall clock for Day & Hour Pillar calculation
  const normDate = new Date(utc9Mins * 60000);
  const normYear = normDate.getUTCFullYear();
  const normMonth = normDate.getUTCMonth() + 1;
  const normDay = normDate.getUTCDate();
  const normHour = normDate.getUTCHours();

  // Day Pillar (日柱): Exact UTC day diff from verified anchor 2024-01-01 = 甲子 (index 0)
  const refDayUtc = Date.UTC(2024, 0, 1);
  const birthDayUtc = Date.UTC(normYear, normMonth - 1, normDay);
  let dayDiff = Math.round((birthDayUtc - refDayUtc) / 86400000);

  // In 23h_change mode, 23:00–23:59 advances the Day Pillar to the next day
  const isLateZiHour = !isTimeUnknown && normHour === 23;
  if (isLateZiHour && ziDayChangeMode === '23h_change') {
    dayDiff += 1;
  }

  const daySexagenary = ((dayDiff % 60) + 60) % 60;
  const dayPillar = makePillar(daySexagenary % 10, daySexagenary % 12);

  // Hour Pillar (時柱): 오서둔 (五鼠遁)
  // For 23:00–23:59 (야자시): hour stem ALWAYS uses the next day's 子시 so 23:00 and 00:00 share the same continuous 子시 stem!
  let hourPillar: Pillar | null = null;
  if (!isTimeUnknown) {
    const hourBranchIdx = Math.floor(((normHour + 1) % 24) / 2);
    const stemBaseDayIdx =
      isLateZiHour && ziDayChangeMode === 'yajasi'
        ? (dayPillar.stemMeta.index + 1) % 10
        : dayPillar.stemMeta.index;
    const ziHourStemIdx = ((stemBaseDayIdx % 5) * 2) % 10;
    const hourStemIdx = (ziHourStemIdx + hourBranchIdx) % 10;
    hourPillar = makePillar(hourStemIdx, hourBranchIdx);
  }

  const seunPillar = getAnnualPillar(targetSeunYear);

  // 5. Classical Daeun (대운 — 10-year major luck cycles, Section 26)
  // 양년 남명 / 음년 여명 -> 순행 (forward); 음년 남명 / 양년 여명 -> 역행 (backward)
  const yearIsYang = yearPillar.stemMeta.yinYang === 'yang';
  const daeunDirection: 'forward' | 'backward' =
    (yearIsYang && input.gender !== 'female') || (!yearIsYang && input.gender === 'female')
      ? 'forward'
      : 'backward';

  // Time difference to next (forward) or previous (backward) month-opening 절기 -> 3 days = 1 year
  let diffMinutes = 15 * 24 * 60; // safe mid-month fallback
  if (daeunDirection === 'forward') {
    const nextTerm = allTerms.find((t) => t.mins > utc9Mins);
    if (nextTerm) diffMinutes = nextTerm.mins - utc9Mins;
  } else {
    const prevTerms = allTerms.filter((t) => t.mins <= utc9Mins);
    const prevTerm = prevTerms[prevTerms.length - 1];
    if (prevTerm) diffMinutes = utc9Mins - prevTerm.mins;
  }
  const daeunStartAge = Math.max(1, Math.min(10, Math.round(diffMinutes / (3 * 24 * 60)) || 1));

  // Korean age estimate relative to targetSeunYear for highlighting current Daeun cycle
  const currentAge = Math.max(1, targetSeunYear - year + 1);
  const step = daeunDirection === 'forward' ? 1 : -1;
  const daeunCycles: DaeunCycle[] = Array.from({ length: 8 }, (_, idx) => {
    const shift = (idx + 1) * step;
    const p = makePillar(monthPillar.stemMeta.index + shift, monthPillar.branchMeta.index + shift);
    const startAge = daeunStartAge + idx * 10;
    const endAge = startAge + 9;
    return {
      index: idx + 1,
      startAge,
      endAge,
      pillar: p,
      isCurrent: currentAge >= startAge && currentAge <= endAge,
    };
  });

  const pad = (n: number) => String(n).padStart(2, '0');
  const timeText = isTimeUnknown ? '시간 미상(삼주)' : `${pad(rawHour)}:${pad(rawMinute)}`;

  return {
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,
    isTimeUnknown,
    ziDayChangeMode,
    historicalOffsetMinutes,
    boundaryAmbiguous,
    boundaryNoteKo,
    dayMaster: dayPillar.stemMeta,
    zodiacAnimalKo: yearPillar.branchMeta.zodiacKo,
    zodiacAnimalEn: yearPillar.branchMeta.zodiacEn,
    seunYear: targetSeunYear,
    seunPillar,
    seunZodiacKo: seunPillar.branchMeta.zodiacKo,
    daeunDirection,
    daeunStartAge,
    daeunCycles,
    birthSummary: `${year}.${pad(month)}.${pad(day)} ${timeText}`,
  };
}
