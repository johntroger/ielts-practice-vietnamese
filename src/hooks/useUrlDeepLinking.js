import { useEffect, useRef } from 'react';
import { trackSkillView, trackModalView, setDocumentTitle, SKILL_TITLES } from '../services/analyticsService.js';

/**
 * Helper to bind a two-way route (mount check + popstate/hashchange listener)
 */
function useRouteListener(checkRoute, onEnter, onExit, deps = []) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (checkRoute()) {
      onEnter();
    }

    const handleLocationChange = () => {
      if (checkRoute()) {
        onEnter();
      } else {
        onExit();
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, deps);
}

/**
 * Dedicated Two-Way URL Routing & Deep-Linking for all Studio Modals & Pages:
 * - 4 Core IELTS Skills (/reading, /writing, /listening, /speaking)
 * - Atlas Arena (/atlas-arena, /arena)
 * - Vocab Vault (/vocab-vault, /so-tay-tu-vung)
 * - About Page (/about, /gioi-thieu)
 * - Micro-Drills (/micro-drills, /drills, /luyen-phan-xa)
 * - Vocab & Spelling Studio (/vocab-studio, /spelling-studio, /thematic-vocab)
 * - Grammar Architecture Studio (/grammar, /grammar-studio, /cambridge-grammar, /ngu-phap)
 * - Pronunciation Studio (/pronunciation, /luyen-phat-am)
 * - Conversation & Shadowing Studio (/conversation, /shadowing, /luyen-hoi-thoai)
 * - Music & Lyrics Dictation Studio (/music-listening, /music-dictation, /luyen-nghe-nhac)
 */
export function useUrlDeepLinking({
  modals,
  openModal,
  closeModal,
  isAboutViewOpen,
  setIsAboutViewOpen,
  isFounderViewOpen,
  setIsFounderViewOpen,
  isAdminViewOpen,
  setIsAdminViewOpen,
  activeSkill = 'writing',
  setActiveSkill
}) {
  const restoreSkillTitle = () => {
    setDocumentTitle(SKILL_TITLES[activeSkill] || SKILL_TITLES.writing);
  };

  // 0. 4 Core IELTS Skills Two-Way Dedicated URLs (/reading, /writing, /listening, /speaking)
  const SKILL_ROUTE_LIST = ['reading', 'writing', 'listening', 'speaking'];
  const getSkillFromLocation = () => {
    if (typeof window === 'undefined') return null;
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    for (const s of SKILL_ROUTE_LIST) {
      if (pathname === `/${s}` || pathname.endsWith(`/${s}`) || hash === `#${s}`) {
        return s;
      }
    }
    return null;
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !setActiveSkill) return;
    const handleSkillPop = () => {
      const matched = getSkillFromLocation();
      if (matched) {
        setActiveSkill(matched);
      }
    };
    window.addEventListener('popstate', handleSkillPop);
    window.addEventListener('hashchange', handleSkillPop);
    return () => {
      window.removeEventListener('popstate', handleSkillPop);
      window.removeEventListener('hashchange', handleSkillPop);
    };
  }, [setActiveSkill]);

  const anyDedicatedModalOpen = Boolean(
    modals.atlasArena ||
    modals.notebook ||
    modals.drills ||
    modals.vocabGrammar ||
    modals.grammarStudio ||
    modals.pronunciation ||
    modals.conversation ||
    modals.musicListening ||
    modals.dictation ||
    modals.speechOratory ||
    modals.bookReview ||
    modals.movieReview
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isAboutViewOpen || isFounderViewOpen || isAdminViewOpen || anyDedicatedModalOpen) return;

    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const matchedSkill = getSkillFromLocation();
    const isRoot = pathname === '' || pathname === '/';
    if (!isRoot && !matchedSkill) return;

    const targetPath = `/${activeSkill}`;
    if (pathname === targetPath) return;

    setDocumentTitle(SKILL_TITLES[activeSkill] || SKILL_TITLES.writing);
    try {
      if (isRoot) {
        window.history.replaceState({ skill: activeSkill }, '', targetPath);
      } else {
        window.history.pushState({ skill: activeSkill }, '', targetPath);
      }
    } catch (e) {
      try {
        window.location.hash = activeSkill;
      } catch (_) {}
    }
  }, [activeSkill, isAboutViewOpen, isFounderViewOpen, isAdminViewOpen, anyDedicatedModalOpen]);
  // 1. Atlas Arena (/atlas-arena & /arena)
  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      return (
        pathname === '/atlas-arena' ||
        pathname.endsWith('/atlas-arena') ||
        pathname === '/arena' ||
        pathname.endsWith('/arena') ||
        hash === '#atlas-arena' ||
        hash === '#arena' ||
        search.get('mode') === 'atlas-arena' ||
        search.get('mode') === 'arena'
      );
    },
    () => {
      openModal('atlasArena');
      trackModalView('atlasArena', '/atlas-arena', 'Atlas English Arena (High-Speed eSports Reflex) | IELTS Studio');
    },
    () => closeModal('atlasArena'),
    [openModal, closeModal]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isArenaOpen = Boolean(modals.atlasArena);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnArenaUrl =
      pathname === '/atlas-arena' ||
      pathname.endsWith('/atlas-arena') ||
      pathname === '/arena' ||
      pathname.endsWith('/arena') ||
      hash === '#atlas-arena' ||
      hash === '#arena';

    if (isArenaOpen && !isCurrentlyOnArenaUrl) {
      const title = 'Atlas English Arena (High-Speed eSports Reflex) | IELTS Studio';
      setDocumentTitle(title);
      try {
        window.history.pushState({ modal: 'atlasArena' }, '', '/atlas-arena');
      } catch (e) {
        window.location.hash = 'atlas-arena';
      }
      trackModalView('atlasArena', '/atlas-arena', title);
    } else if (!isArenaOpen && isCurrentlyOnArenaUrl) {
      restoreSkillTitle();
      try {
        if (hash === '#atlas-arena' || hash === '#arena') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.atlasArena]);

  // 2. Vocab Vault (/vocab-vault, /so-tay-tu-vung), Irregular Verbs (/irregular-verbs) & Idioms (/idiom)
  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      return (
        [
          '/vocab-vault',
          '/so-tay-tu-vung',
          '/irregular-verbs',
          '/dong-tu-bat-quy-tac',
          '/idiom',
          '/idioms',
          '/thanh-ngu'
        ].includes(pathname) ||
        hash === '#vocab-vault' ||
        hash === '#irregular-verbs' ||
        hash === '#idiom' ||
        hash === '#idioms'
      );
    },
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const isIrregular =
        pathname === '/irregular-verbs' ||
        pathname === '/dong-tu-bat-quy-tac' ||
        hash === '#irregular-verbs';
      const isIdiom =
        pathname === '/idiom' ||
        pathname === '/idioms' ||
        pathname === '/thanh-ngu' ||
        hash === '#idiom' ||
        hash === '#idioms';
      const payload = isIrregular ? { tab: 'irregular' } : isIdiom ? { tab: 'idioms' } : true;
      const trackPath = isIrregular ? '/irregular-verbs' : isIdiom ? '/idiom' : '/vocab-vault';
      const trackTitle = isIrregular
        ? 'Irregular Verbs Mastery | IELTS Studio'
        : isIdiom
          ? 'Idioms & Proverbs | IELTS Studio'
          : 'C1-C2 Vocabulary Vault | IELTS Studio';
      openModal('notebook', payload);
      trackModalView('notebook', trackPath, trackTitle);
    },
    () => closeModal('notebook'),
    [openModal, closeModal]
  );

  const vaultMountedRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!vaultMountedRef.current) {
      vaultMountedRef.current = true;
      return;
    }
    const isOpen = Boolean(modals.notebook);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const onIrregularUrl = pathname === '/irregular-verbs' || pathname === '/dong-tu-bat-quy-tac';
    const onIdiomUrl = pathname === '/idiom' || pathname === '/idioms' || pathname === '/thanh-ngu';
    const onVaultUrl = pathname === '/vocab-vault' || pathname === '/so-tay-tu-vung' || onIrregularUrl || onIdiomUrl;
    const modalTab = modals.notebook && typeof modals.notebook === 'object' ? modals.notebook.tab : null;
    const targetUrl =
      modalTab === 'irregular' ? '/irregular-verbs' : modalTab === 'idioms' ? '/idiom' : '/vocab-vault';

    const vaultTitle =
      targetUrl === '/irregular-verbs'
        ? 'Irregular Verbs Mastery | IELTS Studio'
        : targetUrl === '/idiom'
          ? 'Idioms & Proverbs | IELTS Studio'
          : 'C1-C2 Vocabulary Vault | IELTS Studio';

    try {
      if (isOpen && !onVaultUrl) {
        setDocumentTitle(vaultTitle);
        window.history.pushState({ modal: 'notebook' }, '', targetUrl);
        trackModalView('notebook', targetUrl, vaultTitle);
      } else if (!isOpen && onVaultUrl) {
        restoreSkillTitle();
        window.history.pushState(null, '', '/');
      }
    } catch (e) {}
  }, [modals.notebook]);

  // 3. About Page (/about & /gioi-thieu)
  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      return (
        pathname === '/about' ||
        pathname.endsWith('/about') ||
        pathname === '/gioi-thieu' ||
        pathname.endsWith('/gioi-thieu') ||
        hash === '#about' ||
        hash === '#gioi-thieu' ||
        search.get('page') === 'about' ||
        search.get('view') === 'about'
      );
    },
    () => {
      setIsAboutViewOpen(true);
      trackSkillView('about');
    },
    () => setIsAboutViewOpen(false),
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnAboutUrl =
      pathname === '/about' ||
      pathname.endsWith('/about') ||
      pathname === '/gioi-thieu' ||
      pathname.endsWith('/gioi-thieu') ||
      hash === '#about' ||
      hash === '#gioi-thieu';

    if (isAboutViewOpen && !isCurrentlyOnAboutUrl) {
      setDocumentTitle(SKILL_TITLES.about);
      try {
        window.history.pushState({ page: 'about' }, '', '/about');
      } catch (e) {
        window.location.hash = 'about';
      }
      trackSkillView('about');
    } else if (!isAboutViewOpen && isCurrentlyOnAboutUrl) {
      if (!isFounderViewOpen) {
        restoreSkillTitle();
      }
      try {
        if (hash === '#about' || hash === '#gioi-thieu') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [isAboutViewOpen]);

  // 3b. Founder profile (/founder, /tac-gia)
  const FOUNDER_PATHS = ['/founder', '/tac-gia'];
  const isFounderPath = () => {
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    return (
      FOUNDER_PATHS.some(p => pathname === p || pathname.endsWith(p)) ||
      hash === '#founder' ||
      hash === '#tac-gia'
    );
  };

  useRouteListener(
    () => !!setIsFounderViewOpen && isFounderPath(),
    () => {
      setIsAboutViewOpen(false);
      setIsAdminViewOpen && setIsAdminViewOpen(false);
      setIsFounderViewOpen && setIsFounderViewOpen(true);
      trackSkillView('founder');
    },
    () => setIsFounderViewOpen && setIsFounderViewOpen(false),
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !setIsFounderViewOpen) return;
    const onFounder = isFounderPath();
    if (isFounderViewOpen && !onFounder) {
      setDocumentTitle(SKILL_TITLES.founder);
      try {
        window.history.pushState({ page: 'founder' }, '', '/founder');
      } catch (e) {
        window.location.hash = 'founder';
      }
      trackSkillView('founder');
    } else if (!isFounderViewOpen && onFounder) {
      if (isAboutViewOpen) {
        setDocumentTitle(SKILL_TITLES.about);
      } else if (!isAdminViewOpen) {
        restoreSkillTitle();
      }
      try {
        window.history.pushState(null, '', isAboutViewOpen ? '/about' : '/');
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [isFounderViewOpen]);

  // 3c. Admin Analytics Dashboard (/admin)
  const isAdminPath = () => {
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    return (
      pathname === '/admin' ||
      pathname.endsWith('/admin') ||
      hash === '#admin'
    );
  };

  useRouteListener(
    () => !!setIsAdminViewOpen && isAdminPath(),
    () => {
      setIsAboutViewOpen(false);
      setIsFounderViewOpen && setIsFounderViewOpen(false);
      setIsAdminViewOpen && setIsAdminViewOpen(true);
      setDocumentTitle(SKILL_TITLES.admin);
    },
    () => setIsAdminViewOpen && setIsAdminViewOpen(false),
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !setIsAdminViewOpen) return;
    const onAdmin = isAdminPath();
    if (isAdminViewOpen && !onAdmin) {
      setDocumentTitle(SKILL_TITLES.admin);
      try {
        window.history.pushState({ page: 'admin' }, '', '/admin');
      } catch (e) {
        window.location.hash = 'admin';
      }
    } else if (!isAdminViewOpen && onAdmin) {
      restoreSkillTitle();
      try {
        window.history.pushState(null, '', '/');
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [isAdminViewOpen]);

  // 4. Micro-Drills (/micro-drills, /micro-drill, /drills)
  const extractDrillParams = () => {
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const search = new URLSearchParams(window.location.search);
    let room = search.get('room') || search.get('skill');
    const tab = search.get('tab');
    const drillId = search.get('drill') || search.get('id') || search.get('drillid');
    const subpathMatch = pathname.match(/\/(?:micro-drills|micro-drill|drills|drill)\/([a-z0-9_-]+)/i);
    if (subpathMatch && subpathMatch[1]) {
      const sub = subpathMatch[1].toLowerCase();
      if (['general', 'writing', 'reading', 'listening', 'speaking'].includes(sub)) {
        room = sub;
      }
    }
    return { room, tab, drillId };
  };

  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      const isPathMatch =
        pathname === '/micro-drills' || pathname.endsWith('/micro-drills') ||
        pathname === '/micro-drill' || pathname.endsWith('/micro-drill') ||
        pathname === '/microdrills' || pathname.endsWith('/microdrills') ||
        pathname === '/microdrill' || pathname.endsWith('/microdrill') ||
        pathname === '/drills' || pathname.endsWith('/drills') ||
        pathname === '/drill' || pathname.endsWith('/drill') ||
        pathname === '/luyen-phan-xa' || pathname.endsWith('/luyen-phan-xa') ||
        pathname.startsWith('/micro-drills/') || pathname.startsWith('/micro-drill/') || pathname.startsWith('/drills/');
      const isHashMatch =
        hash === '#micro-drills' || hash === '#micro-drill' || hash === '#microdrills' ||
        hash === '#microdrill' || hash === '#drills' || hash === '#drill' ||
        hash === '#luyen-phan-xa' || hash.startsWith('#micro-drills') || hash.startsWith('#drills');
      const mode = search.get('mode');
      const view = search.get('view');
      const page = search.get('page');
      const modal = search.get('modal');
      const isSearchMatch =
        ['drills', 'micro-drills', 'micro-drill', 'microdrills'].includes(mode) ||
        ['drills', 'micro-drills', 'micro-drill', 'microdrills'].includes(view) ||
        ['drills', 'micro-drills', 'micro-drill'].includes(page) ||
        ['drills', 'micro-drills'].includes(modal);
      return isPathMatch || isHashMatch || isSearchMatch;
    },
    () => {
      const params = extractDrillParams();
      openModal('drills', params);
      trackModalView('drills', params?.room ? `/micro-drills?room=${params.room}` : '/micro-drills', 'Targeted Micro-Drills Studio | IELTS Studio');
    },
    () => closeModal('drills'),
    [openModal, closeModal]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isDrillsOpen = Boolean(modals.drills);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnDrillsUrl =
      pathname === '/micro-drills' || pathname.endsWith('/micro-drills') ||
      pathname === '/micro-drill' || pathname.endsWith('/micro-drill') ||
      pathname === '/microdrills' || pathname.endsWith('/microdrills') ||
      pathname === '/microdrill' || pathname.endsWith('/microdrill') ||
      pathname === '/drills' || pathname.endsWith('/drills') ||
      pathname === '/drill' || pathname.endsWith('/drill') ||
      pathname === '/luyen-phan-xa' || pathname.endsWith('/luyen-phan-xa') ||
      pathname.startsWith('/micro-drills/') || pathname.startsWith('/micro-drill/') || pathname.startsWith('/drills/') ||
      hash === '#micro-drills' || hash === '#micro-drill' || hash === '#microdrills' ||
      hash === '#microdrill' || hash === '#drills' || hash === '#drill' ||
      hash === '#luyen-phan-xa' || hash.startsWith('#micro-drills') || hash.startsWith('#drills');

    if (isDrillsOpen && !isCurrentlyOnDrillsUrl) {
      const drillsTitle = 'Targeted Micro-Drills Studio | IELTS Studio';
      setDocumentTitle(drillsTitle);
      const drillsPayload = typeof modals.drills === 'object' && modals.drills !== null ? modals.drills : null;
      const targetUrl = drillsPayload?.room ? `/micro-drills?room=${drillsPayload.room}` : '/micro-drills';
      try {
        window.history.pushState({ modal: 'drills' }, '', targetUrl);
      } catch (e) {
        window.location.hash = 'micro-drills';
      }
      trackModalView('drills', targetUrl, drillsTitle);
    } else if (!isDrillsOpen && isCurrentlyOnDrillsUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#micro-drill') || hash.startsWith('#drills') || hash === '#drill' || hash === '#luyen-phan-xa') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.drills]);

  // 5. Vocab & Spelling Studio (/vocab-studio, /spelling-studio, /thematic-vocab)
  const extractVocabStudioParams = () => {
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const search = new URLSearchParams(window.location.search);
    let tab = search.get('tab');
    if (tab === 'grammar') tab = null;
    if (!tab) {
      if (pathname.includes('/spelling-studio') || pathname.endsWith('/spelling')) {
        tab = 'spelling';
      } else if (pathname.includes('/thematic-vocab') || pathname.endsWith('/vocab')) {
        tab = 'vocab';
      } else if (pathname.endsWith('/synonyms')) {
        tab = 'synonyms';
      }
    }
    return { tab: tab || undefined };
  };

  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      // Legacy /vocab-studio?tab=grammar is handled by dedicated /grammar studio
      if (search.get('tab') === 'grammar') return false;
      const isPathMatch =
        pathname === '/vocab-studio' || pathname.endsWith('/vocab-studio') || pathname.startsWith('/vocab-studio/') ||
        pathname === '/spelling-studio' || pathname.endsWith('/spelling-studio') ||
        pathname === '/studio' || pathname.endsWith('/studio') ||
        pathname === '/thematic-vocab' || pathname.endsWith('/thematic-vocab');
      const isHashMatch =
        hash === '#vocab-studio' || hash === '#spelling-studio' ||
        hash === '#studio' || hash.startsWith('#vocab-studio');
      const modal = search.get('modal');
      const mode = search.get('mode');
      const view = search.get('view');
      const page = search.get('page');
      const isSearchMatch =
        ['vocab-studio', 'vocabGrammar', 'vocab'].includes(modal) ||
        ['vocab-studio', 'vocab'].includes(mode) ||
        ['vocab-studio'].includes(view) ||
        ['vocab-studio'].includes(page);
      return isPathMatch || isHashMatch || isSearchMatch;
    },
    () => {
      const { tab } = extractVocabStudioParams();
      openModal('vocabGrammar', tab ? { tab } : true);
      trackModalView(
        'vocabGrammar',
        tab && tab !== 'spelling' ? `/vocab-studio?tab=${tab}` : '/vocab-studio',
        'Vocab & Spelling Studio | IELTS Studio'
      );
    },
    () => closeModal('vocabGrammar'),
    [openModal, closeModal]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isVocabOpen = Boolean(modals.vocabGrammar);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const search = new URLSearchParams(window.location.search);
    const isCurrentlyOnVocabStudioUrl =
      (
        pathname === '/vocab-studio' || pathname.endsWith('/vocab-studio') || pathname.startsWith('/vocab-studio/') ||
        pathname === '/spelling-studio' || pathname.endsWith('/spelling-studio') ||
        pathname === '/studio' || pathname.endsWith('/studio') ||
        pathname === '/thematic-vocab' || pathname.endsWith('/thematic-vocab') ||
        hash === '#vocab-studio' || hash === '#spelling-studio' ||
        hash === '#studio' || hash.startsWith('#vocab-studio')
      ) && search.get('tab') !== 'grammar';

    if (isVocabOpen && !isCurrentlyOnVocabStudioUrl) {
      const payloadTab = typeof modals.vocabGrammar === 'object' && modals.vocabGrammar !== null ? modals.vocabGrammar.tab : null;
      let targetUrl = '/vocab-studio';
      if (payloadTab && payloadTab !== 'spelling' && payloadTab !== 'grammar') {
        targetUrl = `/vocab-studio?tab=${payloadTab}`;
      }
      const vocabTitle = 'Vocab & Spelling Studio | IELTS Studio';
      setDocumentTitle(vocabTitle);
      try {
        window.history.pushState({ modal: 'vocabGrammar' }, '', targetUrl);
      } catch (e) {
        window.location.hash = 'vocab-studio';
      }
      trackModalView('vocabGrammar', targetUrl, vocabTitle);
    } else if (!isVocabOpen && isCurrentlyOnVocabStudioUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#vocab-studio') || hash === '#studio') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.vocabGrammar]);

  // 5b. Dedicated Grammar Architecture Studio (/grammar, /grammar-studio, /cambridge-grammar, /ngu-phap)
  const extractGrammarStudioParams = () => {
    const search = new URLSearchParams(window.location.search);
    const view = search.get('view') || undefined;
    const rule = search.get('rule') || search.get('id') || undefined;
    const band = search.get('band') || undefined;
    const source = search.get('source') || undefined;
    return (view || rule || band || source) ? { view, rule, band, source } : true;
  };

  const isGrammarStudioRoute = () => {
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const search = new URLSearchParams(window.location.search);
    const isPathMatch =
      pathname === '/grammar' || pathname.endsWith('/grammar') || pathname.startsWith('/grammar/') ||
      pathname === '/grammar-studio' || pathname.endsWith('/grammar-studio') || pathname.startsWith('/grammar-studio/') ||
      pathname === '/cambridge-grammar' || pathname.endsWith('/cambridge-grammar') ||
      pathname === '/ngu-phap' || pathname.endsWith('/ngu-phap') ||
      ((pathname === '/vocab-studio' || pathname.endsWith('/vocab-studio')) && search.get('tab') === 'grammar');
    const isHashMatch =
      hash === '#grammar' || hash === '#grammar-studio' || hash === '#ngu-phap' ||
      hash.startsWith('#grammar?') || hash.startsWith('#grammar-studio');
    const modal = search.get('modal');
    const mode = search.get('mode');
    const view = search.get('view');
    const page = search.get('page');
    const isSearchMatch =
      ['grammar', 'grammarStudio', 'grammar-studio'].includes(modal) ||
      ['grammar', 'grammar-studio'].includes(mode) ||
      ['grammar', 'grammar-studio'].includes(view) ||
      ['grammar', 'grammar-studio'].includes(page);
    return isPathMatch || isHashMatch || isSearchMatch;
  };

  useRouteListener(
    isGrammarStudioRoute,
    () => {
      const params = extractGrammarStudioParams();
      openModal('grammarStudio', params);
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const search = new URLSearchParams(window.location.search);
      // Normalize legacy /vocab-studio?tab=grammar to canonical /grammar
      if ((pathname === '/vocab-studio' || pathname.endsWith('/vocab-studio')) && search.get('tab') === 'grammar') {
        try {
          window.history.replaceState({ modal: 'grammarStudio' }, '', '/grammar');
        } catch (e) {}
      }
      trackModalView(
        'grammarStudio',
        params && typeof params === 'object' && params.rule ? `/grammar?rule=${encodeURIComponent(params.rule)}` : '/grammar',
        'IELTS Grammar Architecture Studio | IELTS Studio'
      );
    },
    () => closeModal('grammarStudio'),
    [openModal, closeModal]
  );

  const grammarMountedRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!grammarMountedRef.current) {
      grammarMountedRef.current = true;
      return;
    }
    const isGrammarOpen = Boolean(modals.grammarStudio);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnGrammarUrl =
      pathname === '/grammar' || pathname.endsWith('/grammar') || pathname.startsWith('/grammar/') ||
      pathname === '/grammar-studio' || pathname.endsWith('/grammar-studio') || pathname.startsWith('/grammar-studio/') ||
      pathname === '/cambridge-grammar' || pathname.endsWith('/cambridge-grammar') ||
      pathname === '/ngu-phap' || pathname.endsWith('/ngu-phap') ||
      hash === '#grammar' || hash === '#grammar-studio' || hash === '#ngu-phap' ||
      hash.startsWith('#grammar?') || hash.startsWith('#grammar-studio');

    if (isGrammarOpen && !isCurrentlyOnGrammarUrl) {
      const payload = typeof modals.grammarStudio === 'object' && modals.grammarStudio !== null ? modals.grammarStudio : null;
      const targetUrl = payload?.rule ? `/grammar?rule=${encodeURIComponent(payload.rule)}` : '/grammar';
      const grammarTitle = 'IELTS Grammar Architecture Studio | IELTS Studio';
      setDocumentTitle(grammarTitle);
      try {
        window.history.pushState({ modal: 'grammarStudio' }, '', targetUrl);
      } catch (e) {
        window.location.hash = 'grammar';
      }
      trackModalView('grammarStudio', targetUrl, grammarTitle);
    } else if (!isGrammarOpen && isCurrentlyOnGrammarUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#grammar') || hash === '#ngu-phap') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.grammarStudio]);

  // 6. Pronunciation Studio (/pronunciation & /luyen-phat-am)
  const extractPronunciationParams = () => {
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const search = new URLSearchParams(window.location.search);
    let tab = search.get('tab');
    if (!tab) {
      if (pathname.endsWith('/phrases')) tab = 'phrases';
      else if (pathname.endsWith('/sentences')) tab = 'sentences';
      else if (pathname.endsWith('/words')) tab = 'words';
    }
    return { tab: tab || undefined };
  };

  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      const isPathMatch =
        pathname === '/pronunciation' || pathname.endsWith('/pronunciation') || pathname.startsWith('/pronunciation/') ||
        pathname === '/luyen-phat-am' || pathname.endsWith('/luyen-phat-am');
      const isHashMatch =
        hash === '#pronunciation' || hash === '#luyen-phat-am' || hash.startsWith('#pronunciation');
      const isSearchMatch =
        search.get('modal') === 'pronunciation' || search.get('mode') === 'pronunciation' ||
        search.get('view') === 'pronunciation' || search.get('page') === 'pronunciation';
      return isPathMatch || isHashMatch || isSearchMatch;
    },
    () => {
      const { tab } = extractPronunciationParams();
      openModal('pronunciation', tab ? { tab } : true);
      trackModalView(
        'pronunciation',
        tab && tab !== 'words' ? `/pronunciation?tab=${tab}` : '/pronunciation',
        'Pronunciation & Intonation Studio | IELTS Studio'
      );
    },
    () => closeModal('pronunciation'),
    [openModal, closeModal]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isPronOpen = Boolean(modals.pronunciation);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnPronunciationUrl =
      pathname === '/pronunciation' || pathname.endsWith('/pronunciation') || pathname.startsWith('/pronunciation/') ||
      pathname === '/luyen-phat-am' || pathname.endsWith('/luyen-phat-am') ||
      hash === '#pronunciation' || hash === '#luyen-phat-am' || hash.startsWith('#pronunciation');

    if (isPronOpen && !isCurrentlyOnPronunciationUrl) {
      const payloadTab = typeof modals.pronunciation === 'object' && modals.pronunciation !== null ? modals.pronunciation.tab : null;
      let targetUrl = '/pronunciation';
      if (payloadTab && payloadTab !== 'words') {
        targetUrl = `/pronunciation?tab=${payloadTab}`;
      }
      const pronTitle = 'Pronunciation & Intonation Studio | IELTS Studio';
      setDocumentTitle(pronTitle);
      try {
        window.history.pushState({ modal: 'pronunciation' }, '', targetUrl);
      } catch (e) {
        window.location.hash = 'pronunciation';
      }
      trackModalView('pronunciation', targetUrl, pronTitle);
    } else if (!isPronOpen && isCurrentlyOnPronunciationUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#pronunciation') || hash === '#luyen-phat-am') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.pronunciation]);

  // 7. Conversation Studio (/conversation, /shadowing & /luyen-hoi-thoai)
  const extractConversationParams = () => {
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const search = new URLSearchParams(window.location.search);
    const track = search.get('track');
    const scenario = search.get('scenario');
    const shadowingTask = search.get('task');
    let tab = search.get('tab');
    if (
      !tab &&
      (
        pathname.endsWith('/shadowing') || pathname.endsWith('/speech-shadowing') ||
        hash.startsWith('#shadowing') || hash.startsWith('#speech-shadowing') ||
        search.get('mode') === 'shadowing' || search.get('view') === 'shadowing'
      )
    ) {
      tab = 'shadowing';
    }
    return (track || scenario || tab || shadowingTask)
      ? {
          track: track || undefined,
          scenario: scenario || undefined,
          tab: tab || undefined,
          shadowingTask: shadowingTask || undefined
        }
      : true;
  };

  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      const isPathMatch =
        pathname === '/conversation' || pathname.endsWith('/conversation') || pathname.startsWith('/conversation/') ||
        pathname === '/shadowing' || pathname.endsWith('/shadowing') ||
        pathname === '/speech-shadowing' || pathname.endsWith('/speech-shadowing') ||
        pathname === '/luyen-hoi-thoai' || pathname.endsWith('/luyen-hoi-thoai');
      const isHashMatch =
        hash === '#conversation' || hash === '#shadowing' || hash === '#speech-shadowing' ||
        hash === '#luyen-hoi-thoai' || hash.startsWith('#conversation') || hash.startsWith('#shadowing');
      const modal = search.get('modal');
      const mode = search.get('mode');
      const view = search.get('view');
      const page = search.get('page');
      const isSearchMatch =
        modal === 'conversation' || ['conversation', 'shadowing'].includes(mode) ||
        ['conversation', 'shadowing'].includes(view) || page === 'conversation';
      return isPathMatch || isHashMatch || isSearchMatch;
    },
    () => {
      const params = extractConversationParams();
      openModal('conversation', params);
      trackModalView(
        'conversation',
        params?.tab === 'shadowing' ? '/conversation?tab=shadowing' : '/conversation',
        params?.tab === 'shadowing' ? 'Speech Shadowing Studio | IELTS Studio' : 'Conversation Roleplay Studio | IELTS Studio'
      );
    },
    () => closeModal('conversation'),
    [openModal, closeModal]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isConvOpen = Boolean(modals.conversation);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnConversationUrl =
      pathname === '/conversation' || pathname.endsWith('/conversation') || pathname.startsWith('/conversation/') ||
      pathname === '/shadowing' || pathname.endsWith('/shadowing') ||
      pathname === '/speech-shadowing' || pathname.endsWith('/speech-shadowing') ||
      pathname === '/luyen-hoi-thoai' || pathname.endsWith('/luyen-hoi-thoai') ||
      hash === '#conversation' || hash === '#shadowing' || hash === '#speech-shadowing' ||
      hash === '#luyen-hoi-thoai' || hash.startsWith('#conversation') || hash.startsWith('#shadowing');

    if (isConvOpen && !isCurrentlyOnConversationUrl) {
      const payload = typeof modals.conversation === 'object' && modals.conversation !== null ? modals.conversation : null;
      let targetUrl = '/conversation';
      if (payload?.tab === 'shadowing') {
        targetUrl = '/conversation?tab=shadowing';
      } else if (payload?.track && payload.track !== 'all') {
        targetUrl = `/conversation?track=${payload.track}`;
      }
      const convTitle = payload?.tab === 'shadowing'
        ? 'Speech Shadowing Studio | IELTS Studio'
        : 'Conversation Roleplay Studio | IELTS Studio';
      setDocumentTitle(convTitle);
      try {
        window.history.pushState({ modal: 'conversation' }, '', targetUrl);
      } catch (e) {
        window.location.hash = 'conversation';
      }
      trackModalView('conversation', targetUrl, convTitle);
    } else if (!isConvOpen && isCurrentlyOnConversationUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#conversation') || hash.startsWith('#shadowing') || hash === '#speech-shadowing' || hash === '#luyen-hoi-thoai') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.conversation]);

  // 8. Music & Lyrics Dictation Studio (/music-listening & /luyen-nghe-nhac)
  const extractMusicParams = () => {
    const search = new URLSearchParams(window.location.search);
    const genre = search.get('genre');
    const song = search.get('song');
    const mode = search.get('mode');
    const level = search.get('level');
    return (genre || song || mode || level)
      ? {
          genre: genre || undefined,
          song: song || undefined,
          mode: mode || undefined,
          level: level || undefined
        }
      : true;
  };

  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      const isPathMatch =
        pathname === '/music-listening' || pathname.endsWith('/music-listening') || pathname.startsWith('/music-listening/') ||
        pathname === '/music-dictation' || pathname.endsWith('/music-dictation') ||
        pathname === '/luyen-nghe-nhac' || pathname.endsWith('/luyen-nghe-nhac');
      const isHashMatch =
        hash === '#music-listening' || hash === '#music-dictation' ||
        hash === '#luyen-nghe-nhac' || hash.startsWith('#music-listening');
      const modal = search.get('modal');
      const isSearchMatch =
        ['musicListening', 'music-listening'].includes(modal) ||
        search.get('mode') === 'music-listening' ||
        search.get('view') === 'music-listening' ||
        search.get('page') === 'music-listening';
      return isPathMatch || isHashMatch || isSearchMatch;
    },
    () => {
      openModal('musicListening', extractMusicParams());
      trackModalView('musicListening', '/music-listening', 'Music & Lyrics Dictation Studio | IELTS Studio');
    },
    () => closeModal('musicListening'),
    [openModal, closeModal]
  );

  const musicMountedRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!musicMountedRef.current) {
      musicMountedRef.current = true;
      return;
    }
    const isMusicOpen = Boolean(modals.musicListening);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnMusicUrl =
      pathname === '/music-listening' || pathname.endsWith('/music-listening') || pathname.startsWith('/music-listening/') ||
      pathname === '/music-dictation' || pathname.endsWith('/music-dictation') ||
      pathname === '/luyen-nghe-nhac' || pathname.endsWith('/luyen-nghe-nhac') ||
      hash === '#music-listening' || hash === '#music-dictation' ||
      hash === '#luyen-nghe-nhac' || hash.startsWith('#music-listening');

    if (isMusicOpen && !isCurrentlyOnMusicUrl) {
      const musicTitle = 'Music & Lyrics Dictation Studio | IELTS Studio';
      setDocumentTitle(musicTitle);
      try {
        window.history.pushState({ modal: 'musicListening' }, '', '/music-listening');
      } catch (e) {
        window.location.hash = 'music-listening';
      }
      trackModalView('musicListening', '/music-listening', musicTitle);
    } else if (!isMusicOpen && isCurrentlyOnMusicUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#music-') || hash === '#luyen-nghe-nhac') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.musicListening]);

  // 9. Speech & Oratory Teleprompter Studio (/speech & /shadowing/speech)
  const extractSpeechParams = () => {
    const search = new URLSearchParams(window.location.search);
    const category = search.get('category');
    const talk = search.get('talk');
    const line = search.get('line');
    return (category || talk || line)
      ? {
          category: category || undefined,
          talk: talk || undefined,
          line: line || undefined
        }
      : true;
  };

  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      const isPathMatch =
        pathname === '/speech' || pathname.endsWith('/speech') || pathname.startsWith('/speech/') ||
        pathname === '/shadowing/speech' || pathname.endsWith('/shadowing/speech');
      const isHashMatch =
        hash === '#speech' || hash.startsWith('#speech?') || hash === '#shadowing/speech';
      const modal = search.get('modal');
      const isSearchMatch =
        ['speechOratory', 'speech'].includes(modal) ||
        search.get('mode') === 'speech' ||
        search.get('view') === 'speech' ||
        search.get('page') === 'speech';
      return isPathMatch || isHashMatch || isSearchMatch;
    },
    () => {
      openModal('speechOratory', extractSpeechParams());
      trackModalView('speechOratory', '/speech', 'Speech & Oratory Teleprompter Studio | IELTS Studio');
    },
    () => closeModal('speechOratory'),
    [openModal, closeModal]
  );

  const speechMountedRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!speechMountedRef.current) {
      speechMountedRef.current = true;
      return;
    }
    const isSpeechOpen = Boolean(modals.speechOratory);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnSpeechUrl =
      pathname === '/speech' || pathname.endsWith('/speech') || pathname.startsWith('/speech/') ||
      pathname === '/shadowing/speech' || pathname.endsWith('/shadowing/speech') ||
      hash === '#speech' || hash.startsWith('#speech?') || hash === '#shadowing/speech';

    if (isSpeechOpen && !isCurrentlyOnSpeechUrl) {
      const speechTitle = 'Speech & Oratory Teleprompter Studio | IELTS Studio';
      setDocumentTitle(speechTitle);
      try {
        window.history.pushState({ modal: 'speechOratory' }, '', '/speech');
      } catch (e) {
        window.location.hash = 'speech';
      }
      trackModalView('speechOratory', '/speech', speechTitle);
    } else if (!isSpeechOpen && isCurrentlyOnSpeechUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#speech') || hash === '#shadowing/speech') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.speechOratory]);

  // 10. IELTS Dictation Studio (/dictation, /chep-chinh-ta)
  const extractDictationParams = () => {
    const search = new URLSearchParams(window.location.search);
    const channel = search.get('channel') || null;
    const id = search.get('id') || null;
    if (!channel && !id) return true;
    return { channel, id };
  };

  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      const isPathMatch =
        pathname === '/dictation' || pathname.endsWith('/dictation') || pathname.startsWith('/dictation/') ||
        pathname === '/chep-chinh-ta' || pathname.endsWith('/chep-chinh-ta');
      const isHashMatch =
        hash === '#dictation' || hash.startsWith('#dictation?') || hash === '#chep-chinh-ta';
      const modal = search.get('modal');
      const isSearchMatch =
        modal === 'dictation' ||
        search.get('mode') === 'dictation' ||
        search.get('view') === 'dictation' ||
        search.get('page') === 'dictation';
      return isPathMatch || isHashMatch || isSearchMatch;
    },
    () => {
      openModal('dictation', extractDictationParams());
      trackModalView('dictation', '/dictation', 'IELTS Dictation Studio | IELTS Studio');
    },
    () => closeModal('dictation'),
    [openModal, closeModal]
  );

  const dictationMountedRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!dictationMountedRef.current) {
      dictationMountedRef.current = true;
      return;
    }
    const isDictationOpen = Boolean(modals.dictation);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnDictationUrl =
      pathname === '/dictation' || pathname.endsWith('/dictation') || pathname.startsWith('/dictation/') ||
      pathname === '/chep-chinh-ta' || pathname.endsWith('/chep-chinh-ta') ||
      hash === '#dictation' || hash.startsWith('#dictation?') || hash === '#chep-chinh-ta';

    if (isDictationOpen && !isCurrentlyOnDictationUrl) {
      const dictationTitle = 'IELTS Dictation Studio | IELTS Studio';
      setDocumentTitle(dictationTitle);
      try {
        window.history.pushState({ modal: 'dictation' }, '', '/dictation');
      } catch (e) {
        window.location.hash = 'dictation';
      }
      trackModalView('dictation', '/dictation', dictationTitle);
    } else if (!isDictationOpen && isCurrentlyOnDictationUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#dictation') || hash === '#chep-chinh-ta') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.dictation]);

  // 11. Book Review & Expressive Audiobook Studio (/book-review, /book-review/vocab|flashcard|practice|quiz|wordlist)
  const extractBookReviewParams = () => {
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const search = new URLSearchParams(window.location.search);
    const book = search.get('book') || null;
    let tab = search.get('tab') || null;
    if (!tab && pathname.startsWith('/book-review/')) {
      const sub = pathname.slice('/book-review/'.length).split('/')[0];
      if (['vocab', 'daily', 'flashcard', 'flashcards', 'practice', 'quiz', 'weekend', 'wordlist', 'export'].includes(sub)) {
        tab = sub;
      }
    }
    if (!book && !tab) return true;
    return { book, tab };
  };

  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      const isPathMatch =
        pathname === '/book-review' || pathname.endsWith('/book-review') || pathname.startsWith('/book-review/') ||
        pathname === '/tools/book-review' || pathname.endsWith('/tools/book-review') ||
        pathname === '/tom-tat-sach' || pathname.endsWith('/tom-tat-sach');
      const isHashMatch =
        hash === '#book-review' || hash.startsWith('#book-review?') || hash === '#tom-tat-sach';
      const modal = search.get('modal');
      const isSearchMatch =
        modal === 'bookReview' ||
        search.get('mode') === 'book-review' ||
        search.get('view') === 'book-review' ||
        search.get('page') === 'book-review';
      return isPathMatch || isHashMatch || isSearchMatch;
    },
    () => {
      openModal('bookReview', extractBookReviewParams());
      trackModalView('bookReview', '/book-review', 'Book Review Studio | IELTS Studio');
    },
    () => closeModal('bookReview'),
    [openModal, closeModal]
  );

  const bookReviewMountedRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!bookReviewMountedRef.current) {
      bookReviewMountedRef.current = true;
      return;
    }
    const isBookOpen = Boolean(modals.bookReview);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnBookUrl =
      pathname === '/book-review' || pathname.endsWith('/book-review') || pathname.startsWith('/book-review/') ||
      pathname === '/tools/book-review' || pathname.endsWith('/tools/book-review') ||
      pathname === '/tom-tat-sach' || pathname.endsWith('/tom-tat-sach') ||
      hash === '#book-review' || hash.startsWith('#book-review?') || hash === '#tom-tat-sach';

    if (isBookOpen && !isCurrentlyOnBookUrl) {
      const bookTitle = 'Book Review Studio | IELTS Studio';
      setDocumentTitle(bookTitle);
      try {
        window.history.pushState({ modal: 'bookReview' }, '', '/book-review');
      } catch (e) {
        window.location.hash = 'book-review';
      }
      trackModalView('bookReview', '/book-review', bookTitle);
    } else if (!isBookOpen && isCurrentlyOnBookUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#book-review') || hash === '#tom-tat-sach') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.bookReview]);

  // 12. Movie Review & Award-Winning Cinema Studio (/movie-review, /tools/movie-review, /review-phim)
  const extractMovieReviewParams = () => {
    const search = new URLSearchParams(window.location.search);
    const movie = search.get('movie') || null;
    let tab = search.get('tab') || null;
    const lowerPath = window.location.pathname.toLowerCase();
    if (lowerPath.startsWith('/movie-review/')) {
      const sub = lowerPath.slice('/movie-review/'.length).split('/')[0];
      if (['vocab', 'daily', 'flashcard', 'flashcards', 'practice', 'quiz', 'weekend', 'wordlist', 'export'].includes(sub)) {
        tab = sub;
      }
    }
    if (movie || tab) return { ...(movie ? { movie } : {}), ...(tab ? { tab } : {}) };
    return true;
  };

  useRouteListener(
    () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      const search = new URLSearchParams(window.location.search);
      const isPathMatch =
        pathname === '/movie-review' || pathname.endsWith('/movie-review') || pathname.startsWith('/movie-review/') ||
        pathname === '/tools/movie-review' || pathname.endsWith('/tools/movie-review') ||
        pathname === '/review-phim' || pathname.endsWith('/review-phim');
      const isHashMatch =
        hash === '#movie-review' || hash.startsWith('#movie-review?') || hash === '#review-phim';
      const modal = search.get('modal');
      const isSearchMatch =
        modal === 'movieReview' ||
        search.get('mode') === 'movie-review' ||
        search.get('view') === 'movie-review' ||
        search.get('page') === 'movie-review';
      return isPathMatch || isHashMatch || isSearchMatch;
    },
    () => {
      openModal('movieReview', extractMovieReviewParams());
      trackModalView('movieReview', '/movie-review', 'Movie Review Studio | IELTS Studio');
    },
    () => closeModal('movieReview'),
    [openModal, closeModal]
  );

  const movieReviewMountedRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!movieReviewMountedRef.current) {
      movieReviewMountedRef.current = true;
      return;
    }
    const isMovieOpen = Boolean(modals.movieReview);
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const isCurrentlyOnMovieUrl =
      pathname === '/movie-review' || pathname.endsWith('/movie-review') || pathname.startsWith('/movie-review/') ||
      pathname === '/tools/movie-review' || pathname.endsWith('/tools/movie-review') ||
      pathname === '/review-phim' || pathname.endsWith('/review-phim') ||
      hash === '#movie-review' || hash.startsWith('#movie-review?') || hash === '#review-phim';

    if (isMovieOpen && !isCurrentlyOnMovieUrl) {
      const movieTitle = 'Movie Review Studio | IELTS Studio';
      setDocumentTitle(movieTitle);
      try {
        window.history.pushState({ modal: 'movieReview' }, '', '/movie-review');
      } catch (e) {
        window.location.hash = 'movie-review';
      }
      trackModalView('movieReview', '/movie-review', movieTitle);
    } else if (!isMovieOpen && isCurrentlyOnMovieUrl) {
      restoreSkillTitle();
      try {
        if (hash.startsWith('#movie-review') || hash === '#review-phim') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        } else {
          window.history.pushState(null, '', '/');
        }
      } catch (e) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [modals.movieReview]);
}
