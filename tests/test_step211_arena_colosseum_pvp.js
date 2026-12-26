/**
 * tests/test_step211_arena_colosseum_pvp.js
 *
 * Automated Verification Suite for Atlas Colosseum 1v1 PvP Arena (Phase 1 + Phase 2 SQL).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  COLOSSEUM_MODES,
  COLOSSEUM_ROUNDS,
  COLOSSEUM_ROUND_SECONDS,
  COLOSSEUM_WAGER_TIERS,
  generateRoomCode,
  getColosseumTier,
  calculateEloDelta,
  calculateRoundPoints,
  createShadowOpponent,
  createShadowSquad,
  calculateTitanMaxHp,
  evaluateTitanRoundDamage,
  evaluateMultiPlayerOutcome
} from '../src/services/gamification/colosseumEngine.js';

function it(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

const read = (relPath) => fs.readFileSync(path.resolve(relPath), 'utf-8');

console.log('\n⚔️  Running Step 211: Atlas Colosseum 1v1 PvP Tests...\n');

it('1. Room code generator produces valid 6-char uppercase unambiguous codes', () => {
  for (let i = 0; i < 20; i++) {
    const code = generateRoomCode();
    assert.equal(code.length, 6, 'Room code must be 6 characters');
    assert.match(code, /^[A-Z0-9]{6}$/, 'Room code must be uppercase alphanumeric');
    assert.ok(!/[01IO]/.test(code), 'Room code should avoid confusing 0/1/I/O characters');
  }
});

it('2. Round points calculation handles wrong, speed bonus, combo cap, and Final Double x2', () => {
  assert.equal(calculateRoundPoints({ isCorrect: false, timeTakenMs: 1000, combo: 5 }), 0);

  const instant = calculateRoundPoints({
    isCorrect: true,
    timeTakenMs: 0,
    roundTimeMs: COLOSSEUM_ROUND_SECONDS * 1000,
    combo: 1,
    isFinalDouble: false
  });
  assert.equal(instant, 150, 'Instant answer at combo 1 should yield 100 + 50 speed bonus');

  const slowComboCap = calculateRoundPoints({
    isCorrect: true,
    timeTakenMs: COLOSSEUM_ROUND_SECONDS * 1000,
    roundTimeMs: COLOSSEUM_ROUND_SECONDS * 1000,
    combo: 10,
    isFinalDouble: false
  });
  assert.equal(slowComboCap, 140, 'Combo bonus must cap at +40');

  const finalDouble = calculateRoundPoints({
    isCorrect: true,
    timeTakenMs: 0,
    roundTimeMs: COLOSSEUM_ROUND_SECONDS * 1000,
    combo: 5,
    isFinalDouble: true
  });
  assert.equal(finalDouble, 380, 'Round 7 Final Double must multiply (100+50+40)*2 = 380');
});

it('3. ELO delta rewards upsets more and enforces floor/ceiling bounds', () => {
  const evenWin = calculateEloDelta(1200, 1200, 1);
  const upsetWin = calculateEloDelta(1200, 1450, 1);
  const favoredWin = calculateEloDelta(1500, 1100, 1);
  const evenLoss = calculateEloDelta(1200, 1200, 0);

  assert.ok(evenWin === 16, `Expected even win +16, got ${evenWin}`);
  assert.ok(upsetWin > evenWin, 'Upset win must grant more ELO than even win');
  assert.ok(favoredWin >= 8, 'Win must always grant at least +8 ELO');
  assert.ok(evenLoss <= -6, 'Loss must deduct at least -6 ELO');
});

it('4. Colosseum tiers and wager config are properly defined', () => {
  assert.equal(getColosseumTier(1050).id, 'bronze');
  assert.equal(getColosseumTier(1200).id, 'silver');
  assert.equal(getColosseumTier(1350).id, 'gold');
  assert.equal(getColosseumTier(1550).id, 'platinum');
  assert.equal(getColosseumTier(1800).id, 'titan');

  assert.equal(COLOSSEUM_WAGER_TIERS.friendly.stake, 0);
  assert.equal(COLOSSEUM_WAGER_TIERS.arena.stake, 50);
  assert.equal(COLOSSEUM_WAGER_TIERS.high_stakes.stake, 150);
});

it('5. Smart Shadow Challenger generates deterministic 7-round pacing plan', () => {
  const s1 = createShadowOpponent(1200, 'medium', 'seed_alpha');
  const s2 = createShadowOpponent(1200, 'medium', 'seed_alpha');

  assert.equal(s1.isShadow, true);
  assert.equal(s1.displayName, s2.displayName);
  assert.equal(s1.roundPlan.length, COLOSSEUM_ROUNDS);
  assert.deepEqual(s1.roundPlan, s2.roundPlan);
  for (const r of s1.roundPlan) {
    assert.ok(r.timeTakenMs >= 2800 && r.timeTakenMs <= 11200, 'Shadow timing must feel realistic');
  }
});

it('6. UI components, Arena integration, i18n, and Phase 2 SQL migration exist and wire cleanly', () => {
  const modal = read('src/components/arena/AtlasEnglishArenaModal.jsx');
  const hub = read('src/components/arena/colosseum/ArenaColosseumHub.jsx');
  const battle = read('src/components/arena/colosseum/ArenaColosseumBattleView.jsx');
  const summary = read('src/components/arena/colosseum/ArenaColosseumSummaryModal.jsx');
  const rt = read('src/services/gamification/colosseumRealtimeService.js');
  const sql = read('supabase/migrations/20261227_colosseum_pvp.sql');
  const en = read('src/i18n/locales/en.js');
  const vi = read('src/i18n/locales/vi.js');

  assert.ok(modal.includes("gameMode === 'colosseum'"), 'Modal must include colosseum tab');
  assert.ok(modal.includes('ArenaColosseumHub'), 'Modal must render ArenaColosseumHub');
  assert.ok(modal.includes('ArenaColosseumBattleView'), 'Modal must render ArenaColosseumBattleView');
  assert.ok(modal.includes('ArenaColosseumSummaryModal'), 'Modal must render ArenaColosseumSummaryModal');
  assert.ok(modal.includes("params.get('colosseum')"), 'Modal must support ?colosseum=CODE deep links');
  assert.ok(hub.includes('QRCode.toDataURL'), 'Hub must generate QR code for private rooms');
  assert.ok(battle.includes('FINAL ROUND'), 'Battle view must highlight Final Double round');
  assert.ok(summary.includes('max-h-[92dvh] overflow-y-auto'), 'Summary modal must be mobile scrollable');
  assert.ok(rt.includes('colosseum:room:') && rt.includes('colosseum:queue:'), 'Realtime service must use Presence/Broadcast channels');
  assert.ok(rt.includes('rpc_record_colosseum_match'), 'Realtime service must integrate Phase 2 Postgres RPC');
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.colosseum_ratings'), 'SQL must create colosseum_ratings table');
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.colosseum_matches'), 'SQL must create colosseum_matches table');
  assert.ok(sql.includes('CREATE OR REPLACE FUNCTION public.rpc_record_colosseum_match'), 'SQL must create atomic RPC function');
  assert.ok(en.includes("modeColosseum: 'Colosseum 1v1'"), 'English locale must define modeColosseum');
  assert.ok(vi.includes("modeColosseum: 'Đấu Trường 1v1'"), 'Vietnamese locale must define modeColosseum');
});

it('7. 1 vs Many (Titan Stand) & Battle Royale (FFA) engine mechanics work accurately', () => {
  const squad = createShadowSquad(1250, 'hard', 5, 'titan_seed_1');
  assert.equal(squad.length, 5, 'Squad must generate exact requested count');
  assert.equal(new Set(squad.map(s => s.displayName)).size, 5, 'Squad members must have unique names');

  assert.equal(calculateTitanMaxHp(3), 960);
  assert.equal(calculateTitanMaxHp(5), 1600);

  const shielded = evaluateTitanRoundDamage({ titanCorrect: true, challengerRoundPoints: [100, 100, 100] });
  const unshielded = evaluateTitanRoundDamage({ titanCorrect: false, challengerRoundPoints: [100, 100, 100] });
  assert.equal(shielded.damageToTitan, 105, 'Correct answer must mitigate 65% of squad damage');
  assert.equal(unshielded.damageToTitan, 300, 'Wrong answer must take 100% squad burst damage');

  const titanWin = evaluateMultiPlayerOutcome({
    mode: COLOSSEUM_MODES.TITAN_1VN,
    myId: 'me',
    standings: [{ id: 'me', score: 800 }, { id: 'a', score: 600 }],
    titanHpRemaining: 420,
    isUserTitan: true,
    challengerCount: 5
  });
  assert.equal(titanWin.outcome, 'win');
  assert.equal(titanWin.rewardMultiplier, 2.0, '1v5 Titan Victory must grant 2.0x multiplier');

  const royaleFirst = evaluateMultiPlayerOutcome({
    mode: COLOSSEUM_MODES.ROYALE_FFA,
    myId: 'me',
    standings: [{ id: 'me', score: 950 }, { id: 'a', score: 810 }, { id: 'b', score: 700 }, { id: 'c', score: 600 }]
  });
  assert.equal(royaleFirst.outcome, 'win');
  assert.equal(royaleFirst.myRank, 1);
  assert.equal(royaleFirst.rewardMultiplier, 1.6);
});

if (!process.exitCode) {
  console.log('\n🎉 All 7/7 Step 211 Colosseum 1v1 / 1vMany / Royale Tests Passed Cleanly!\n');
}
