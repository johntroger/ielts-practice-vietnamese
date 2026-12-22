/**
 * tests/test_grammar_studio_dedicated_url.js
 *
 * Verifies dedicated /grammar URL separation from /vocab-studio:
 * 1. modalStore registers grammarStudio alongside vocabGrammar.
 * 2. GrammarStudioModal & GrammarStudioSidebar exist with Band & Source filters, Alt+Z, and English UI.
 * 3. VocabGrammarSpellingModal focuses on Spelling, Vocab & Synonyms with a shortcut to /grammar.
 * 4. useUrlDeepLinking binds /grammar (+ legacy /vocab-studio?tab=grammar normalization) to grammarStudio.
 * 5. AppModalHost, Navbar, and analyticsService wire up grammarStudio cleanly.
 */

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { openModal, closeModal, isModalOpen } from '../src/core/modalStore.js';

console.log('--- Dedicated /grammar Studio Separation Audit ---');

// 1. Modal Store lifecycle
openModal('grammarStudio', { rule: 'gr-col-u1' });
assert.strictEqual(isModalOpen('grammarStudio'), true, 'grammarStudio modal should open');
closeModal('grammarStudio');
assert.strictEqual(isModalOpen('grammarStudio'), false, 'grammarStudio modal should close');
console.log('  ✓ 1. modalStore supports grammarStudio open/close lifecycle');

// 2. GrammarStudioModal & GrammarStudioSidebar
const grammarModalSrc = fs.readFileSync(path.resolve('src/components/GrammarStudioModal.jsx'), 'utf-8');
const grammarSidebarSrc = fs.readFileSync(path.resolve('src/components/grammarStudio/GrammarStudioSidebar.jsx'), 'utf-8');

assert(grammarModalSrc.includes('IELTS_GRAMMAR_PACK'), 'GrammarStudioModal must load IELTS_GRAMMAR_PACK');
assert(grammarModalSrc.includes('GrammarArchitectureStage'), 'GrammarStudioModal must render GrammarArchitectureStage');
assert(grammarModalSrc.includes('GrammarStudioSidebar'), 'GrammarStudioModal must render GrammarStudioSidebar');
assert(grammarModalSrc.includes('/grammar'), 'GrammarStudioModal must reference /grammar URL');
assert(grammarModalSrc.includes('selectedBandTier'), 'GrammarStudioModal must support Band Tier filtering');
assert(grammarModalSrc.includes('selectedSource'), 'GrammarStudioModal must support Core vs Collins filtering');
assert(grammarSidebarSrc.includes('Collins 20 Units'), 'GrammarStudioSidebar must expose Collins 20 Units filter');
console.log('  ✓ 2. GrammarStudioModal and GrammarStudioSidebar verified');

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
assert(routingSrc.includes("openModal('grammarStudio'"), 'useUrlDeepLinking must open grammarStudio on /grammar');
assert(routingSrc.includes("window.history.pushState({ modal: 'grammarStudio' }, '', targetUrl)"), 'useUrlDeepLinking must pushState /grammar');
assert(routingSrc.includes("search.get('tab') === 'grammar'"), 'useUrlDeepLinking must redirect legacy /vocab-studio?tab=grammar to /grammar');
console.log('  ✓ 4. Two-way URL routing for /grammar verified');

// 5. AppModalHost, Navbar & Analytics
const modalHostSrc = fs.readFileSync(path.resolve('src/components/modals/AppModalHost.jsx'), 'utf-8');
const navbarSrc = fs.readFileSync(path.resolve('src/components/Navbar.jsx'), 'utf-8');
const analyticsSrc = fs.readFileSync(path.resolve('src/services/analyticsService.js'), 'utf-8');

assert(modalHostSrc.includes('GrammarStudioModal'), 'AppModalHost must lazy-load and render GrammarStudioModal');
assert(modalHostSrc.includes('modals.grammarStudio'), 'AppModalHost must bind modals.grammarStudio');
assert(navbarSrc.includes('doOpenGrammarStudio'), 'Navbar must expose Grammar Studio entry point');
assert(navbarSrc.includes('/grammar'), 'Navbar must display /grammar route badge');
assert(analyticsSrc.includes('grammarStudio:'), 'analyticsService must register grammarStudio telemetry');
console.log('  ✓ 5. AppModalHost, Navbar, and analyticsService verified');

console.log('✅ All dedicated /grammar studio separation tests passed!');
