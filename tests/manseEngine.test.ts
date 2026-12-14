// Comprehensive Regression Test Suite (v2 — covers all cross-review edge cases!)
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ManseValidationError,
  calculateManse,
  getAnnualPillar,
} from '../src/engine/manseEngine.ts';
import { analyzeSaju, detectShinsal, scoreFengShuiSelection } from '../src/engine/sajuAnalyzer.ts';
import { getGongmangBranches, getTwelveUnseong } from '../src/data/deepMyeongriData.ts';
import { buildTarotCardPrompt } from '../src/engine/tarotPromptBuilder.ts';
import { analyzeCompatibility } from '../src/engine/compatibilityEngine.ts';
import {
  DECK_TOTAL_POWER,
  buildBalancedBattleDeck,
  computeEloDelta,
  pickOpponentCard,
  resolveBattleRound,
  resolveMatchWinner,
} from '../src/engine/battleEngine.ts';

test('1. getAnnualPillar computes exact 60-gapja years', () => {
  assert.equal(getAnnualPillar(2024).label, '甲辰');
  assert.equal(getAnnualPillar(2025).label, '乙巳');
  assert.equal(getAnnualPillar(2026).label, '丙午');
  assert.equal(getAnnualPillar(2027).label, '丁未');
});

test('2. calculateManse respects exact Ipchun minute boundary in 2024', () => {
  const beforeIpchun = calculateManse({
    year: 2024, month: 2, day: 4, hour: 16, minute: 0, gender: 'male',
  });
  const afterIpchun = calculateManse({
    year: 2024, month: 2, day: 4, hour: 18, minute: 0, gender: 'male',
  });
  assert.equal(beforeIpchun.yearPillar.label, '癸卯');
  assert.equal(beforeIpchun.monthPillar.label, '乙丑');
  assert.equal(afterIpchun.yearPillar.label, '甲辰');
  assert.equal(afterIpchun.monthPillar.label, '丙寅');
});

test('3. Strict calendar validation rejects impossible dates & out-of-range years', () => {
  assert.throws(
    () => calculateManse({ year: 2023, month: 2, day: 29, hour: 9, gender: 'male' }),
    ManseValidationError
  );
  assert.throws(
    () => calculateManse({ year: 2024, month: 2, day: 30, hour: 12, gender: 'male' }),
    ManseValidationError
  );
  assert.throws(
    () => calculateManse({ year: 2100, month: 2, day: 29, hour: 9, gender: 'male' }),
    ManseValidationError
  );
  assert.throws(
    () => calculateManse({ year: 2101, month: 5, day: 1, hour: 9, gender: 'male' }),
    ManseValidationError
  );
});

test('4. Pre-Sohan 1920-01-01 ~ 1920-01-06 23:40 accurately yields 丙子 (using 1919 대설 anchor)', () => {
  const beforeSohan = calculateManse({
    year: 1920, month: 1, day: 6, hour: 23, minute: 40, gender: 'male',
  });
  const atSohan = calculateManse({
    year: 1920, month: 1, day: 6, hour: 23, minute: 41, gender: 'male',
  });
  assert.equal(beforeSohan.monthPillar.label, '丙子');
  assert.equal(atSohan.monthPillar.label, '丁丑');
});

test('5. 1988 Seoul DST civil time (20:30 DST = 19:30 UTC+9) stays before Mangjong (20:15)', () => {
  const seoul1988 = calculateManse({
    year: 1988, month: 6, day: 5, hour: 20, minute: 30, gender: 'female',
  });
  assert.equal(seoul1988.historicalOffsetMinutes, -60);
  assert.equal(seoul1988.monthPillar.label, '丁巳');
});

test('6. 23:00–23:59 야자시 (yajasi) & 23h_change modes maintain continuous 子시 stem across midnight', () => {
  const at2259 = calculateManse({
    year: 2024, month: 1, day: 1, hour: 22, minute: 59, gender: 'male', ziDayChangeMode: 'yajasi',
  });
  const at2300Yajasi = calculateManse({
    year: 2024, month: 1, day: 1, hour: 23, minute: 0, gender: 'male', ziDayChangeMode: 'yajasi',
  });
  const at2300Change = calculateManse({
    year: 2024, month: 1, day: 1, hour: 23, minute: 0, gender: 'male', ziDayChangeMode: '23h_change',
  });
  const at0000Next = calculateManse({
    year: 2024, month: 1, day: 2, hour: 0, minute: 0, gender: 'male', ziDayChangeMode: 'yajasi',
  });

  assert.equal(at2259.dayPillar.label, '甲子');
  assert.equal(at2259.hourPillar?.label, '乙亥');

  // yajasi: day stays 甲子, hour advances to next day's 丙子 (continuous with 00:00!)
  assert.equal(at2300Yajasi.dayPillar.label, '甲子');
  assert.equal(at2300Yajasi.hourPillar?.label, '丙子');

  // 23h_change: both day (乙丑) and hour (丙子) advance at 23:00
  assert.equal(at2300Change.dayPillar.label, '乙丑');
  assert.equal(at2300Change.hourPillar?.label, '丙子');

  // Next day 00:00: 乙丑 day, 丙子 hour
  assert.equal(at0000Next.dayPillar.label, '乙丑');
  assert.equal(at0000Next.hourPillar?.label, '丙子');
});

test('7. Solar-term day with unknown birth time sets boundaryAmbiguous & never fabricates hourPillar', () => {
  const ambig = calculateManse({
    year: 2024, month: 2, day: 4, isTimeUnknown: true, gender: 'female',
  });
  assert.equal(ambig.hourPillar, null);
  assert.equal(ambig.boundaryAmbiguous, true);
  assert.ok(ambig.boundaryNoteKo && ambig.boundaryNoteKo.includes('癸卯'));
  assert.ok(ambig.boundaryNoteKo && ambig.boundaryNoteKo.includes('甲辰'));
});

test('8. Authentic Samhap Shinsal: 1996-12-17 (子·子·子) must NOT trigger 도화살 (needs 酉)', () => {
  const m = calculateManse({
    year: 1996, month: 12, day: 17, isTimeUnknown: true, gender: 'male',
  });
  assert.equal(m.yearPillar.branch, '子');
  assert.equal(m.monthPillar.branch, '子');
  assert.equal(m.dayPillar.branch, '子');
  const shinsal = detectShinsal(m);
  assert.equal(shinsal.includes('도화살'), false);
});

test('9. analyzeSaju normalizes 5 elements to 100% and generates valid Tarot prompt & Feng Shui score', () => {
  const manse = calculateManse(
    { year: 1995, month: 12, day: 14, hour: 7, minute: 30, gender: 'male' },
    2026
  );
  const analysis = analyzeSaju(manse, 'INTJ');
  const sum =
    analysis.elementsPct.wood +
    analysis.elementsPct.fire +
    analysis.elementsPct.earth +
    analysis.elementsPct.metal +
    analysis.elementsPct.water;
  assert.equal(sum, 100);
  assert.ok(analysis.mbtiBridgeKo && analysis.mbtiBridgeKo.includes('INTJ'));

  const prompt = buildTarotCardPrompt(analysis);
  assert.ok(prompt.imagePrompt.includes(`"${manse.dayMaster.hanja}"`));
  assert.ok(prompt.imagePrompt.includes('2026'));

  const bestFs = scoreFengShuiSelection(analysis.fengShui, {
    outfitColorElement: analysis.fengShui.supportElement,
    directionElement: analysis.fengShui.supportElement,
    itemElement: analysis.fengShui.supportElement,
    regionElement: analysis.fengShui.supportElement,
  });
  assert.ok(bestFs.score >= 85 && bestFs.score <= 99);
});

test('10. compatibilityEngine activates MBTI hybrid ONLY when both sides supply MBTI', () => {
  const a = analyzeSaju(
    calculateManse({ year: 1995, month: 12, day: 14, hour: 7, minute: 30, gender: 'male' }),
    'INTJ'
  );
  const b = analyzeSaju(
    calculateManse({ year: 1997, month: 5, day: 21, isTimeUnknown: true, gender: 'female' }),
    null
  );

  const singleMbti = analyzeCompatibility(
    { nickname: 'A', gender: 'male', mbti: 'INTJ', analysis: a },
    { nickname: 'B', gender: 'female', mbti: null, analysis: b },
    'lover'
  );
  assert.equal(singleMbti.mbtiHybridScore, null);

  const dualMbti = analyzeCompatibility(
    { nickname: 'A', gender: 'male', mbti: 'INTJ', analysis: a },
    { nickname: 'B', gender: 'female', mbti: 'ENFP', analysis: b },
    'lover'
  );
  assert.ok(dualMbti.mbtiHybridScore !== null);
  assert.ok(dualMbti.finalScore >= 40 && dualMbti.finalScore <= 99);
});

test('11. battleEngine enforces exact 300-point zero-sum deck balance & weighted non-fixed AI', () => {
  const samples = [
    { year: 1990, month: 1, day: 15, hour: 2, gender: 'male' as const, mbti: 'INTP', blood: 'A' as const },
    { year: 1995, month: 12, day: 14, hour: 7, gender: 'male' as const, mbti: 'INTJ', blood: 'O' as const },
    { year: 1999, month: 7, day: 7, hour: 13, gender: 'female' as const, mbti: 'ENFP', blood: 'B' as const },
    { year: 2002, month: 10, day: 3, isTimeUnknown: true, gender: 'female' as const, mbti: null, blood: 'AB' as const },
  ];

  const decks = samples.map((s, idx) => {
    const analysis = analyzeSaju(calculateManse(s));
    const deck = buildBalancedBattleDeck({
      nickname: `P${idx}`,
      analysis,
      mbti: s.mbti,
      bloodType: s.blood,
    });
    assert.equal(deck.length, 6);
    const total = deck.reduce((sum, c) => sum + c.basePower, 0);
    assert.equal(total, DECK_TOTAL_POWER);
    return deck;
  });

  // Verify AI picker varies across rng values (not deterministic 2nd-highest script)
  const lowPick = pickOpponentCard(decks[0], 1, () => 0.05);
  const highPick = pickOpponentCard(decks[0], 1, () => 0.95);
  assert.notEqual(lowPick.id, highPick.id);
});

test('12. True ELO delta gives 0 on draw and resolves tie-breakers accurately', () => {
  assert.equal(computeEloDelta(1000, 1000, 'draw'), 0);
  assert.equal(computeEloDelta(1000, 1000, 'player'), 12);
  assert.equal(computeEloDelta(1000, 1000, 'opponent'), -12);
  // Beating a much higher rated player awards more RP than beating a lower rated one
  assert.ok(computeEloDelta(1000, 1300, 'player') > computeEloDelta(1300, 1000, 'player'));

  const d0 = buildBalancedBattleDeck({
    nickname: 'A',
    analysis: analyzeSaju(calculateManse({ year: 1995, month: 12, day: 14, hour: 7, gender: 'male' })),
  });
  const r1 = resolveBattleRound(1, d0[0], d0[0], 0, 0);
  const r2 = resolveBattleRound(2, d0[1], d0[1], 0, 0);
  const r3 = resolveBattleRound(3, d0[2], d0[2], 0, 0);
  const allDraws = resolveMatchWinner([r1, r2, r3]);
  assert.equal(allDraws.winner, 'draw');
});

test('13. Classical 12-Unseong and 60-Gapja Gongmang match authoritative tables', () => {
  // 甲 장생=亥, 건록=寅, 제왕=卯
  assert.equal(getTwelveUnseong('甲', '亥').name, '장생');
  assert.equal(getTwelveUnseong('甲', '寅').name, '건록');
  assert.equal(getTwelveUnseong('甲', '卯').name, '제왕');
  // 癸 (음간 역행) 장생=卯, 건록=子
  assert.equal(getTwelveUnseong('癸', '卯').name, '장생');
  assert.equal(getTwelveUnseong('癸', '子').name, '건록');

  // 甲子旬 공망 = 戌·亥; 甲戌旬 공망 = 申·酉
  assert.deepEqual(getGongmangBranches('甲', '子'), ['戌', '亥']);
  assert.deepEqual(getGongmangBranches('癸', '酉'), ['戌', '亥']);
  assert.deepEqual(getGongmangBranches('甲', '戌'), ['申', '酉']);
});

test('14. Classical Daeun (대운) direction, cycles, and deepReading populate accurately', () => {
  // 1995 = 乙亥(음년) -> 남명 역행(backward), 여명 순행(forward)
  const male = calculateManse({ year: 1995, month: 12, day: 14, hour: 7, minute: 30, gender: 'male' }, 2026);
  const female = calculateManse({ year: 1995, month: 12, day: 14, hour: 7, minute: 30, gender: 'female' }, 2026);
  assert.equal(male.daeunDirection, 'backward');
  assert.equal(female.daeunDirection, 'forward');
  assert.equal(male.daeunCycles.length, 8);
  assert.ok(male.daeunStartAge >= 1 && male.daeunStartAge <= 10);

  const analysis = analyzeSaju(male, 'INTJ');
  assert.ok(analysis.deepReading.jeokcheonsu.classicQuote.length > 5);
  assert.ok(analysis.deepReading.johuGuidanceKo.includes('겨울'));
  assert.ok(analysis.deepReading.cuteSpiritNameKo.length > 2);
});
