/**
 * tests/test_grammar_studio_dedicated_url.js
 *
 * Verifies dedicated /grammar full-screen 4-pillar Grammar Studio:
 * 1. modalStore registers grammarStudio alongside vocabGrammar.
 * 2. GrammarStudioModal is full-screen edge-to-edge (fixed inset-0 h-[100dvh]) with 4 views.
 * 3. VocabGrammarSpellingModal cleanly separated from Grammar with shortcut to /grammar.
 * 4. useUrlDeepLinking binds /grammar (+ ?view= & ?rule= & legacy /vocab-studio?tab=grammar).
 * 5. GRAMMAR_CLINIC_CASES data integrity (>= 15 bilingual cases, valid correctIndex & categories).
 * 6. scoreUserRewrite supports strict English mode (isEn = true returns zero Vietnamese chars).
 * 7. GrammarArchitectureStage upgraded to 3 phases (Blueprint, Drill, Upgrade Lab).
 * 8. AppModalHost, Navbar, and analyticsService wire up grammarStudio cleanly.
 */

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { openModal, closeModal, isModalOpen } from '../src/core/modalStore.js';
import { GRAMMAR_CLINIC_CASES, GRAMMAR_CLINIC_CATEGORIES } from '../src/data/grammarClinicData.js';
import { IELTS_GRAMMAR_PACK, IELTS_GRAMMAR_EXPANSION_PACK } from '../src/data/vocabGrammarSpellingData.js';
import { scoreUserRewrite } from '../src/utils/rewriteScorer.js';
import { analyzeGrammarSignals } from '../src/utils/grammarFormulaChecker.js';

console.log('--- Full-Screen 4-Pillar /grammar Studio Audit ---');

// 1. Modal Store lifecycle
openModal('grammarStudio', { rule: 'gr-col-u1', view: 'curriculum' });
assert.strictEqual(isModalOpen('grammarStudio'), true, 'grammarStudio modal should open');
closeModal('grammarStudio');
assert.strictEqual(isModalOpen('grammarStudio'), false, 'grammarStudio modal should close');
console.log('  ✓ 1. modalStore supports grammarStudio open/close lifecycle');

// 2. Full-screen 4-pillar GrammarStudioModal
const grammarModalSrc = fs.readFileSync(path.resolve('src/components/GrammarStudioModal.jsx'), 'utf-8');
const grammarSidebarSrc = fs.readFileSync(path.resolve('src/components/grammarStudio/GrammarStudioSidebar.jsx'), 'utf-8');

assert(grammarModalSrc.includes('fixed inset-0 z-50 w-full h-[100dvh]'), 'GrammarStudioModal must use true full-screen layout');
assert(grammarModalSrc.includes('IELTS_GRAMMAR_PACK'), 'GrammarStudioModal must load IELTS_GRAMMAR_PACK');
assert(grammarModalSrc.includes('GrammarArchitectureStage'), 'GrammarStudioModal must render GrammarArchitectureStage');
assert(grammarModalSrc.includes('GrammarStudioSidebar'), 'GrammarStudioModal must render GrammarStudioSidebar');
assert(grammarModalSrc.includes('GrammarErrorClinicView'), 'GrammarStudioModal must render GrammarErrorClinicView');
assert(grammarModalSrc.includes('GrammarDiagnosticView'), 'GrammarStudioModal must render GrammarDiagnosticView');
assert(grammarModalSrc.includes('GrammarHandbookView'), 'GrammarStudioModal must render GrammarHandbookView');
assert(grammarModalSrc.includes("const VALID_VIEWS = ['curriculum', 'clinic', 'diagnostic', 'handbook']"), 'GrammarStudioModal must define all 4 pillar views');
assert(grammarModalSrc.includes('/grammar'), 'GrammarStudioModal must reference /grammar URL');
assert(grammarSidebarSrc.includes('Collins 20'), 'GrammarStudioSidebar must expose Collins 20 filter');
assert(grammarSidebarSrc.includes("'expansion'"), 'GrammarStudioSidebar must expose expansion module filter');
console.log('  ✓ 2. Full-screen 4-pillar GrammarStudioModal and sidebar verified');

// 3. VocabGrammarSpellingModal separation
const vocabModalSrc = fs.readFileSync(path.resolve('src/components/VocabGrammarSpellingModal.jsx'), 'utf-8');
const vocabHeaderSrc = fs.readFileSync(path.resolve('src/components/vocabStudio/VocabStudioHeader.jsx'), 'utf-8');

assert(vocabModalSrc.includes("const validTabs = ['spelling', 'vocab', 'synonyms']"), 'VocabGrammarSpellingModal should only have spelling, vocab, synonyms tabs');
assert(!vocabModalSrc.includes("activeTab === 'grammar'"), 'VocabGrammarSpellingModal must no longer render inline grammar tab');
assert(vocabModalSrc.includes('onOpenGrammarStudio'), 'VocabGrammarSpellingModal must accept onOpenGrammarStudio callback');
assert(vocabHeaderSrc.includes('onOpenGrammarStudio'), 'VocabStudioHeader must render shortcut to /grammar');
console.log('  ✓ 3. VocabGrammarSpellingModal cleanly separated from Grammar');

// 4. Two-way URL routing in useUrlDeepLinking.js
const routingSrc = fs.readFileSync(path.resolve('src/hooks/useUrlDeepLinking.js'), 'utf-8');
assert(routingSrc.includes("pathname === '/grammar'"), 'useUrlDeepLinking must match /grammar');
assert(routingSrc.includes("const view = search.get('view') || undefined;"), 'useUrlDeepLinking must extract ?view= param');
assert(routingSrc.includes("openModal('grammarStudio'"), 'useUrlDeepLinking must open grammarStudio on /grammar');
assert(routingSrc.includes("window.history.pushState({ modal: 'grammarStudio' }, '', targetUrl)"), 'useUrlDeepLinking must pushState /grammar');
assert(routingSrc.includes("search.get('tab') === 'grammar'"), 'useUrlDeepLinking must redirect legacy /vocab-studio?tab=grammar to /grammar');
console.log('  ✓ 4. Two-way URL routing for /grammar verified');

// 5. GRAMMAR_CLINIC_CASES & 45-Unit Curriculum integrity (100% MCQ coverage)
assert(IELTS_GRAMMAR_PACK.length >= 45, `Expected >= 45 grammar curriculum units, got ${IELTS_GRAMMAR_PACK.length}`);
assert(IELTS_GRAMMAR_EXPANSION_PACK.length === 15, 'Expected 15 Cambridge expansion grammar units');
const unitsWithoutMcq = IELTS_GRAMMAR_PACK.filter(u => !(u.drills?.[0]?.options?.length >= 2));
assert.strictEqual(unitsWithoutMcq.length, 0, `All 45 units must have MCQ drills, missing: ${unitsWithoutMcq.map(u => u.id).join(', ')}`);
for (const u of IELTS_GRAMMAR_EXPANSION_PACK) {
  assert(u.id && u.title && u.titleEn && u.formula && u.formulaEn, `Missing bilingual fields on ${u.id}`);
  assert(u.rationale && u.rationaleEn && u.basicSentence && u.band8Sentence, `Missing content fields on ${u.id}`);
  assert(u.drills?.[0]?.options?.length === 4, `Expected 4 MCQ options on ${u.id}`);
}
assert(GRAMMAR_CLINIC_CASES.length >= 26, `Should have at least 26 error clinic cases, got ${GRAMMAR_CLINIC_CASES.length}`);
const validCatIds = new Set(GRAMMAR_CLINIC_CATEGORIES.map(c => c.id));
for (const c of GRAMMAR_CLINIC_CASES) {
  assert(c.id && validCatIds.has(c.category), `Invalid category on ${c.id}`);
  assert(c.brokenSentence && c.correctedSentence && c.errorSpan, `Missing sentence fields on ${c.id}`);
  assert(c.brokenSentence.includes(c.errorSpan), `errorSpan must exist in brokenSentence for ${c.id}`);
  assert(Array.isArray(c.options) && c.options.length === 4, `options must have 4 entries on ${c.id}`);
  assert(Number.isInteger(c.correctIndex) && c.correctIndex >= 0 && c.correctIndex < 4, `Invalid correctIndex on ${c.id}`);
  assert(c.explanationEn && c.explanationVi && c.goldenRuleEn && c.goldenRuleVi, `Missing bilingual fields on ${c.id}`);
}
console.log(`  ✓ 5. GRAMMAR_CLINIC_CASES integrity verified (${GRAMMAR_CLINIC_CASES.length} bilingual cases)`);

// 6. scoreUserRewrite strict English mode
const viCharRegex = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const samples = [
  scoreUserRewrite('', 'a', 'b', true),
  scoreUserRewrite('too short', 'a b c d', 'e f g h', true),
  scoreUserRewrite('same old bad sentence', 'same old bad sentence', 'good clean new sentence', true),
  scoreUserRewrite('good clean new sentence', 'same old bad sentence', 'good clean new sentence', true),
  scoreUserRewrite('good clean nice academic sentence', 'same old bad sentence', 'good clean new sentence', true)
];
for (const res of samples) {
  assert(!viCharRegex.test(res.message), `Vietnamese char leaked in EN mode: ${res.message}`);
}
console.log('  ✓ 6. scoreUserRewrite bilingual English mode returns 0 Vietnamese chars');

// 7. 3-phase GrammarArchitectureStage + Formula Checker + Band Progress + Weak Queue + Handbook Links
const stageSrc = fs.readFileSync(path.resolve('src/components/vocabStudio/GrammarArchitectureStage.jsx'), 'utf-8');
const handbookSrc = fs.readFileSync(path.resolve('src/components/grammarStudio/GrammarHandbookView.jsx'), 'utf-8');
assert(stageSrc.includes("activePhase === 'blueprint'"), 'Stage must have blueprint phase');
assert(stageSrc.includes("activePhase === 'drill'"), 'Stage must have drill phase');
assert(stageSrc.includes("activePhase === 'lab'"), 'Stage must have upgrade lab phase');
assert(stageSrc.includes('scoreUserRewrite('), 'Stage upgrade lab must invoke scoreUserRewrite');
assert(stageSrc.includes('analyzeGrammarSignals('), 'Stage upgrade lab must invoke analyzeGrammarSignals');
assert(stageSrc.includes('activeDrillIdx'), 'Stage must support multi-drill stepper');
assert(grammarSidebarSrc.includes('bandProgress'), 'Sidebar must display per-Band progress bars');
assert(grammarSidebarSrc.includes('onlyWeak'), 'Sidebar must support Weak Queue filter');
assert(handbookSrc.includes('HANDBOOK_RELATED_UNITS'), 'Handbook must provide 2-way links to related practice units');

const sigEn = analyzeGrammarSignals({ id: 'gr-b7-3', titleEn: 'Negative Inversion' }, 'Not only does exercise reduce stress, but it also improves sleep.', true);
assert(sigEn.length >= 3 && sigEn.every(s => s.passed && !viCharRegex.test(s.label)), 'Formula signal checker must pass inversion check with 0 Vietnamese chars in EN mode');
console.log('  ✓ 7. 3-phase Stage, Multi-Drill, Formula Checker, Band Progress, Weak Queue & Handbook links verified');

// 8. AppModalHost, Navbar & Analytics
const modalHostSrc = fs.readFileSync(path.resolve('src/components/modals/AppModalHost.jsx'), 'utf-8');
const navbarSrc = fs.readFileSync(path.resolve('src/components/Navbar.jsx'), 'utf-8');
const analyticsSrc = fs.readFileSync(path.resolve('src/services/analyticsService.js'), 'utf-8');

assert(modalHostSrc.includes('GrammarStudioModal'), 'AppModalHost must lazy-load and render GrammarStudioModal');
assert(modalHostSrc.includes('modals.grammarStudio'), 'AppModalHost must bind modals.grammarStudio');
assert(navbarSrc.includes('doOpenGrammarStudio'), 'Navbar must expose Grammar Studio entry point');
assert(navbarSrc.includes('/grammar'), 'Navbar must display /grammar route badge');
assert(analyticsSrc.includes('grammarStudio:'), 'analyticsService must register grammarStudio telemetry');
console.log('  ✓ 8. AppModalHost, Navbar, and analyticsService verified');

console.log('✅ All full-screen 4-pillar /grammar studio tests passed!');
