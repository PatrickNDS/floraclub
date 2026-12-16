/* ==========================================================================
   FLORACTIVE ACADEMY — MINIMALIST ENGINE (LIGHT/DARK THEME, PLAYER & SIDEBAR)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     0. LIGHT / DARK THEME SWITCHER
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const themeSwitchBtns = document.querySelectorAll('[data-theme-switch]');
  const themeLabels = document.querySelectorAll('[data-theme-label]');

  const setTheme = (theme) => {
    htmlEl.setAttribute('data-theme', theme);
    localStorage.setItem('fa_theme', theme);
    const nextLabel = theme === 'dark' ? 'Modo Claro' : 'Modo Escuro';
    themeLabels.forEach((el) => {
      el.textContent = nextLabel;
    });
  };

  const savedTheme = localStorage.getItem('fa_theme') || 'dark';
  setTheme(savedTheme);

  themeSwitchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = htmlEl.getAttribute('data-theme') || 'dark';
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  });

  /* ------------------------------------------------------------------------
     1. CURRICULUM DATA (PERSISTED IN LOCALSTORAGE + DEFAULT SEED)
     ------------------------------------------------------------------------ */
  const CURRICULUM_STORAGE_KEY = 'fa_curriculum_v1';

  const defaultCurriculumModules = [
    {
      id: 1,
      title: 'Introdução',
      lessons: [
        {
          id: 'l-101',
          moduleId: 1,
          moduleName: 'Introdução',
          title: 'Sobre o Floraclub',
          duration: '04:19',
          thumb: './hero-poster.jpg',
          youtubeUrl: 'https://youtu.be/-EUdeVnmskE',
          videoTime: 0,
          completed: true,
          rating: 5,
          description: `
            <p>Apresentação oficial do Floraclub: descontos de até 40% direto da fábrica, acesso à plataforma educacional, descontos nos cursos presenciais e sorteios de eventos nacional e internacional.</p>
            <p>Grupo do WhatsApp: <a href="https://wa.me/5511999999999" target="_blank" rel="noopener">https://floractive.com.br/floraclub-grupo-whatsapp/</a></p>
            <p>Suporte: <a href="./index.html#inscricao">https://api.whatsapp.com/send?phone=5511999999999</a></p>
          `
        },
        {
          id: 'l-102',
          moduleId: 1,
          moduleName: 'Introdução',
          title: 'Introdução às Regras de Níveis & Pedido Mínimo - Aula Bônus',
          duration: '08:15',
          thumb: './CampanhaBrasilProtein-394.jpg.jpeg',
          youtubeUrl: '',
          videoTime: 3,
          completed: true,
          rating: 5,
          description: `
            <p>Como manter seu ciclo mensal em dia comprando direto da fábrica, critérios objetivos para evoluir do Nível Inicial ao Avançado e funcionamento dos avisos no grupo do WhatsApp.</p>
            <p>Grupo do WhatsApp: <a href="https://wa.me/5511999999999" target="_blank" rel="noopener">https://floractive.com.br/floraclub-grupo-whatsapp/</a></p>
            <p>Suporte: <a href="./index.html#inscricao">https://api.whatsapp.com/send?phone=5511999999999</a></p>
          `
        }
      ]
    },
    {
      id: 2,
      title: 'Aulas',
      lessons: [
        {
          id: 'l-201',
          moduleId: 2,
          moduleName: 'Aulas',
          title: 'Aula 01 - Biotecnologia W One & Brasil Protein (Derik)',
          duration: '18:45',
          thumb: './derik.jpg',
          videoTime: 6,
          completed: false,
          rating: 5,
          description: `
            <p>Diagnóstico da fibra capilar, tempo de pausa por estrutura de fio, enxágue e pranchamento técnico para alinhamento seguro na bancada.</p>
            <p>Suporte: <a href="./index.html#inscricao">https://api.whatsapp.com/send?phone=5511999999999</a></p>
          `
        },
        {
          id: 'l-202',
          moduleId: 2,
          moduleName: 'Aulas',
          title: 'Aula 02 - Loiros Saudáveis & Compatibilidade Química',
          duration: '22:10',
          thumb: './DSC00035.jpg.jpeg',
          videoTime: 9,
          completed: false,
          rating: 5,
          description: `
            <p>Protocolo de teste de mecha, preservação do córtex capilar e tratamento pós-química em cabelos descoloridos.</p>
            <p>Suporte: <a href="./index.html#inscricao">https://api.whatsapp.com/send?phone=5511999999999</a></p>
          `
        }
      ]
    },
    {
      id: 3,
      title: 'Ritual dos Anjos & Colorimetria',
      lessons: [
        {
          id: 'l-301',
          moduleId: 3,
          moduleName: 'Ritual dos Anjos & Colorimetria',
          title: 'Aula 03 - Curvaturas 2A a 4C com Ritual dos Anjos (Severo)',
          duration: '19:30',
          thumb: './severo.jpg',
          videoTime: 12,
          completed: false,
          rating: 5,
          description: `
            <p>Passo a passo da linha Ritual dos Anjos para nutrição, definição de cachos e controle de frizz no salão.</p>
            <p>Suporte: <a href="./index.html#inscricao">https://api.whatsapp.com/send?phone=5511999999999</a></p>
          `
        },
        {
          id: 'l-302',
          moduleId: 3,
          moduleName: 'Ritual dos Anjos & Colorimetria',
          title: 'Aula 04 - Colorimetria & Linha Hibisco (Flower Color Precision)',
          duration: '24:15',
          thumb: './15.png',
          videoTime: 4,
          completed: false,
          rating: 5,
          description: `
            <p>Fundo de clareamento, neutralização e cobertura com Flower Color Precision combinada à linha Hibisco.</p>
            <p>Suporte: <a href="./index.html#inscricao">https://api.whatsapp.com/send?phone=5511999999999</a></p>
          `
        }
      ]
    },
    {
      id: 4,
      title: 'Gestão de Salões, Reels & Vendas',
      lessons: [
        {
          id: 'l-401',
          moduleId: 4,
          moduleName: 'Gestão de Salões, Reels & Vendas',
          title: 'Aula 05 - Produção de Reels & Stories de Transformação',
          duration: '15:40',
          thumb: './EnsaioRitualDosAnjos-258.jpg.jpeg',
          videoTime: 7,
          completed: false,
          rating: 5,
          description: `
            <p>Como gravar resultados de antes e depois no salão e registrar suas entregas mensais no painel do Floraclub.</p>
          `
        },
        {
          id: 'l-402',
          moduleId: 4,
          moduleName: 'Gestão de Salões, Reels & Vendas',
          title: 'Aula 06 - Precificação, Pedido Mínimo e Margem de 40% OFF',
          duration: '17:20',
          thumb: './CampanhaBrasilProtein-394.jpg.jpeg',
          videoTime: 10,
          completed: false,
          rating: 5,
          description: `
            <p>Cálculo de custo por aplicação com desconto direto de fábrica e organização do estoque mensal do salão.</p>
          `
        }
      ]
    }
  ];

  const PROGRESS_STORAGE_KEY = 'fa_member_progress_v1';
  const ADMIN_KEY_SESSION = 'floraclub_admin_key';

  const getStoredAdminKey = () => {
    try {
      return sessionStorage.getItem(ADMIN_KEY_SESSION) || '';
    } catch (_) {
      return '';
    }
  };

  const setStoredAdminKey = (key) => {
    try {
      if (key) {
        sessionStorage.setItem(ADMIN_KEY_SESSION, key);
      } else {
        sessionStorage.removeItem(ADMIN_KEY_SESSION);
      }
    } catch (_) {}
  };

  let memberProgress = { completed: {}, ratings: {} };
  try {
    const savedProg = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) || 'null');
    if (savedProg && typeof savedProg === 'object') {
      memberProgress = {
        completed: savedProg.completed && typeof savedProg.completed === 'object' ? savedProg.completed : {},
        ratings: savedProg.ratings && typeof savedProg.ratings === 'object' ? savedProg.ratings : {}
      };
    }
  } catch (_) {}

  const saveMemberProgress = () => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(memberProgress));
    } catch (_) {}
  };

  const applyMemberProgress = (modules) => {
    modules.forEach((mod) => {
      (mod.lessons || []).forEach((lesson) => {
        if (Object.prototype.hasOwnProperty.call(memberProgress.completed, lesson.id)) {
          lesson.completed = Boolean(memberProgress.completed[lesson.id]);
        }
        if (Object.prototype.hasOwnProperty.call(memberProgress.ratings, lesson.id)) {
          lesson.rating = Number(memberProgress.ratings[lesson.id]) || 5;
        }
      });
    });
    return modules;
  };

  const cloneModules = (modules) => JSON.parse(JSON.stringify(modules));

  const serializeCurriculumForServer = () =>
    curriculumModules.map((mod) => ({
      id: mod.id,
      title: mod.title,
      lessons: (mod.lessons || []).map((lesson) => ({
        id: lesson.id,
        moduleId: lesson.moduleId,
        moduleName: lesson.moduleName,
        title: lesson.title,
        duration: lesson.duration || '10:00',
        thumb: lesson.thumb || './hero-poster.jpg',
        youtubeUrl: lesson.youtubeUrl || '',
        videoTime: lesson.videoTime || 0,
        completed: false,
        rating: 5,
        description: lesson.description || '<p>Aula técnica oficial da Floractive Academy.</p>'
      }))
    }));

  let curriculumModules = applyMemberProgress(cloneModules(defaultCurriculumModules));

  const getAllLessons = () => curriculumModules.flatMap((m) => m.lessons);
  let activeLessonId = getAllLessons()[0]?.id || 'l-101';
  let openModuleIds = new Set([1, 2]);
  let orderConfirmed = false;

  /* ------------------------------------------------------------------------
     2. DOM REFERENCES
     ------------------------------------------------------------------------ */
  const loginScreen = document.getElementById('faLoginScreen');
  const loginForm = document.getElementById('faLoginForm');
  const loginEmailInput = document.getElementById('faLoginEmail');
  const loginPasswordInput = document.getElementById('faLoginPassword');
  const quickDemoBtn = document.getElementById('faQuickDemoBtn');
  const forgotLink = document.getElementById('faForgotLink');
  const logoutBtn = document.getElementById('faLogoutBtn');
  const userAvatarInitials = document.getElementById('faUserAvatarInitials');
  const userDisplayName = document.getElementById('faUserDisplayName');

  const overviewView = document.getElementById('faOverviewView');
  const playerView = document.getElementById('faPlayerView');
  const topHomeBtn = document.getElementById('faTopHomeBtn');
  const brandHomeTrigger = document.getElementById('faBrandHomeTrigger');
  const topSearchBtn = document.getElementById('faTopSearchBtn');

  const heroCourseDesc = document.getElementById('faHeroCourseDesc');
  const toggleDescBtn = document.getElementById('faToggleDescBtn');
  const overallProgressText = document.getElementById('faOverallProgressText');
  const overallProgressBar = document.getElementById('faOverallProgressBar');
  const continueWatchingBtn = document.getElementById('faContinueWatchingBtn');
  const overviewSearchInput = document.getElementById('faOverviewSearchInput');
  const modulesGrid = document.getElementById('faModulesGrid');
  const viewListBtn = document.getElementById('faViewListBtn');
  const viewGridBtn = document.getElementById('faViewGridBtn');

  const backToOverviewBtn = document.getElementById('faBackToOverviewBtn');
  const prevLessonBtn = document.getElementById('faPrevLessonBtn');
  const nextLessonBtn = document.getElementById('faNextLessonBtn');
  const stageModuleEyebrow = document.getElementById('faStageModuleEyebrow');
  const stageLessonTitle = document.getElementById('faStageLessonTitle');
  const stageLessonDesc = document.getElementById('faStageLessonDesc');
  const videoWrapper = document.getElementById('faVideoWrapper');
  const ytMount = document.getElementById('faYoutubeMount');
  const ytShield = document.getElementById('faYoutubeShield');
  const ytControls = document.getElementById('faYoutubeControls');
  const ytPlayBtn = document.getElementById('faYtPlayBtn');
  const ytTime = document.getElementById('faYtTime');
  const ytSeek = document.getElementById('faYtSeek');
  const ytMuteBtn = document.getElementById('faYtMuteBtn');
  const ytFullscreenBtn = document.getElementById('faYtFullscreenBtn');
  const ytEndOverlay = document.getElementById('faYoutubeEndOverlay');
  const ytReplayBtn = document.getElementById('faYtReplayBtn');
  const ytNextBtn = document.getElementById('faYtNextBtn');
  const lessonVideo = document.getElementById('faLessonVideo');
  const videoUnmutePill = document.getElementById('faVideoUnmutePill');
  const markCompleteBtn = document.getElementById('faMarkCompleteBtn');
  const markCompleteLabel = document.getElementById('faMarkCompleteLabel');
  const starBtns = document.querySelectorAll('#faStarRating .fa-star-btn');

  const sidebarModulesList = document.getElementById('faSidebarModulesList');
  const sidebarSearchInput = document.getElementById('faSidebarSearchInput');
  const collapseSidebarBtn = document.getElementById('faCollapseSidebarBtn');

  /* ------------------------------------------------------------------------
     3. LOGIN FLOW
     ------------------------------------------------------------------------ */
  const MEMBER_SESSION_KEY = 'floraclub_member_session';

  const performLogin = (emailOrName, options = {}) => {
    const raw = (options.identifier || emailOrName || 'Parceiro Floraclub').trim();
    const displayName = options.displayName
      ? options.displayName
      : raw.includes('@')
      ? raw
          .split('@')[0]
          .replace(/[._-]/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase())
      : raw;
    const initials = displayName
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'PF';

    try {
      localStorage.setItem(
        MEMBER_SESSION_KEY,
        JSON.stringify({
          active: true,
          identifier: raw,
          displayName,
          initials,
          loggedAt: new Date().toISOString()
        })
      );
    } catch (_) {}

    if (!options.skipRedirect && new URLSearchParams(window.location.search).get('next') === 'pedidos') {
      window.location.replace('./pedidos.html');
      return;
    }

    if (userDisplayName) userDisplayName.textContent = displayName;
    if (userAvatarInitials) userAvatarInitials.textContent = initials;

    if (loginScreen) loginScreen.classList.add('is-hidden');
    updateAllProgressIndicators();
    renderSidebar('');
  };

  const showLoginError = (msg) => {
    if (!loginForm) return;
    let errEl = document.getElementById('faLoginError');
    if (!errEl) {
      errEl = document.createElement('div');
      errEl.id = 'faLoginError';
      errEl.style.cssText =
        'padding:10px 12px;border-radius:8px;background:rgba(185,28,28,0.14);border:1px solid rgba(185,28,28,0.45);color:#fca5a5;font-size:12px;line-height:1.45;';
      loginForm.insertBefore(errEl, loginForm.querySelector('button[type="submit"]'));
    }
    errEl.textContent = msg;
    errEl.style.display = 'block';
  };

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const prevErr = document.getElementById('faLoginError');
      if (prevErr) prevErr.style.display = 'none';

      const identifier = (loginEmailInput?.value || '').trim();
      const password = (loginPasswordInput?.value || '').trim();
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await fetch('/api/club/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          showLoginError(data.error || 'E-mail/CPF ou senha inválidos.');
          return;
        }
        performLogin(data.member.displayName, {
          displayName: data.member.displayName,
          identifier: data.member.email || identifier
        });
      } catch (_) {
        showLoginError('Não foi possível validar o acesso no momento. Tente novamente.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  if (quickDemoBtn) {
    quickDemoBtn.addEventListener('click', () => {
      performLogin('Juliana Costa', { displayName: 'Juliana Costa', identifier: 'demo@floraclub.com.br' });
    });
  }

  if (forgotLink) {
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Enviamos as instruções de redefinição para seu e-mail cadastrado.');
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem(MEMBER_SESSION_KEY);
      } catch (_) {}
      stopLessonMedia();
      if (loginScreen) loginScreen.classList.remove('is-hidden');
    });
  }

  const nextTarget = new URLSearchParams(window.location.search).get('next');
  let restoredMember = null;
  try {
    const savedSession = JSON.parse(localStorage.getItem(MEMBER_SESSION_KEY) || 'null');
    if (savedSession && savedSession.active) restoredMember = savedSession;
  } catch (_) {}

  if (window.location.search.includes('demo=1')) {
    performLogin('Juliana Costa');
  } else if (restoredMember) {
    if (nextTarget === 'pedidos') {
      window.location.replace('./pedidos.html');
    } else {
      performLogin(restoredMember.identifier || restoredMember.displayName, { skipRedirect: true });
    }
  } else if (nextTarget === 'pedidos') {
    const loginSub = document.querySelector('.fa-login-card__subtitle');
    if (loginSub) {
      loginSub.textContent =
        'Faça login com sua conta de membro do Floractive Club para acessar a Plataforma de Pedidos (até 40% OFF).';
    }
  }

  /* ------------------------------------------------------------------------
     4. PROGRESS CALCULATION
     ------------------------------------------------------------------------ */
  const updateAllProgressIndicators = () => {
    const allLessons = getAllLessons();
    const totalCount = allLessons.length;
    const completedCount = allLessons.filter((l) => l.completed).length;
    const overallPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    if (overallProgressText) {
      overallProgressText.textContent = `${completedCount}/${totalCount} conteúdos — ${overallPct}%`;
    }
    if (overallProgressBar) {
      overallProgressBar.style.width = `${overallPct}%`;
    }

    curriculumModules.forEach((mod) => {
      const modTotal = mod.lessons.length;
      const modDone = mod.lessons.filter((l) => l.completed).length;
      const modPct = modTotal > 0 ? Math.round((modDone / modTotal) * 100) : 0;

      const statusContainer = document.getElementById(`faModCardStatus${mod.id}`);
      if (!statusContainer) return;

      if (modPct === 100) {
        statusContainer.innerHTML = `
          <span class="fa-status-complete">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            Completo
          </span>
        `;
      } else {
        statusContainer.innerHTML = `
          <span>${modPct}%</span>
          <div class="fa-module-progress-bar">
            <div class="fa-module-progress-fill" style="width: ${modPct}%;"></div>
          </div>
        `;
      }
    });
  };

  /* ------------------------------------------------------------------------
     5. VIEW SWITCHING: OVERVIEW <-> PLAYER (YOUTUBE + MP4 FALLBACK)
     ------------------------------------------------------------------------ */
  const extractYouTubeId = (url) => {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(
      /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : '';
  };

  const formatYtTime = (sec) => {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  };

  let ytPlayer = null;
  let ytPlayerReady = false;
  let ytInitializing = false;
  let pendingYoutubeId = '';
  let ytProgressTimer = null;
  let ytIsSeeking = false;

  const stopYtProgressTimer = () => {
    if (ytProgressTimer) {
      window.clearInterval(ytProgressTimer);
      ytProgressTimer = null;
    }
  };

  const updateYtProgressUI = () => {
    if (!ytPlayer || !ytPlayerReady || typeof ytPlayer.getCurrentTime !== 'function') return;
    const dur = ytPlayer.getDuration() || 0;
    const cur = ytPlayer.getCurrentTime() || 0;
    if (ytTime) ytTime.textContent = `${formatYtTime(cur)} / ${formatYtTime(dur)}`;
    if (ytSeek && !ytIsSeeking && dur > 0) {
      ytSeek.value = String(Math.round((cur / dur) * 1000));
    }
  };

  const startYtProgressTimer = () => {
    stopYtProgressTimer();
    updateYtProgressUI();
    ytProgressTimer = window.setInterval(updateYtProgressUI, 250);
  };

  const loadYouTubeApi = () =>
    new Promise((resolve) => {
      if (window.YT && window.YT.Player) return resolve(window.YT);
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        resolve(window.YT);
      };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    });

  const toggleYtPlayPause = () => {
    if (!ytPlayer || !ytPlayerReady || typeof ytPlayer.getPlayerState !== 'function') return;
    const st = ytPlayer.getPlayerState();
    if (window.YT && st === window.YT.PlayerState.PLAYING) {
      ytPlayer.pauseVideo();
    } else {
      ytEndOverlay?.classList.add('is-hidden');
      ytPlayer.playVideo();
    }
  };

  const toggleYtFullscreen = () => {
    if (!videoWrapper) return;
    if (!document.fullscreenElement) {
      if (videoWrapper.requestFullscreen) videoWrapper.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  };

  if (videoWrapper) {
    videoWrapper.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  if (ytShield) {
    ytShield.addEventListener('click', toggleYtPlayPause);
    ytShield.addEventListener('dblclick', toggleYtFullscreen);
  }
  if (ytPlayBtn) ytPlayBtn.addEventListener('click', toggleYtPlayPause);
  if (ytFullscreenBtn) ytFullscreenBtn.addEventListener('click', toggleYtFullscreen);
  if (ytMuteBtn) {
    ytMuteBtn.addEventListener('click', () => {
      if (!ytPlayer || !ytPlayerReady || typeof ytPlayer.isMuted !== 'function') return;
      if (ytPlayer.isMuted()) {
        ytPlayer.unMute();
        ytMuteBtn.textContent = '🔊';
        ytMuteBtn.setAttribute('aria-label', 'Silenciar');
      } else {
        ytPlayer.mute();
        ytMuteBtn.textContent = '🔇';
        ytMuteBtn.setAttribute('aria-label', 'Ativar som');
      }
    });
  }
  if (ytSeek) {
    ytSeek.addEventListener('input', () => {
      ytIsSeeking = true;
    });
    ytSeek.addEventListener('change', () => {
      ytIsSeeking = false;
      if (!ytPlayer || !ytPlayerReady || typeof ytPlayer.getDuration !== 'function') return;
      const dur = ytPlayer.getDuration() || 0;
      if (dur > 0) {
        ytPlayer.seekTo((Number(ytSeek.value) / 1000) * dur, true);
      }
    });
  }
  if (ytReplayBtn) {
    ytReplayBtn.addEventListener('click', () => {
      ytEndOverlay?.classList.add('is-hidden');
      if (ytPlayer && ytPlayerReady) {
        ytPlayer.seekTo(0, true);
        ytPlayer.playVideo();
      }
    });
  }
  if (ytNextBtn) {
    ytNextBtn.addEventListener('click', () => {
      const allLessons = getAllLessons();
      const idx = allLessons.findIndex((l) => l.id === activeLessonId);
      if (idx >= 0 && idx < allLessons.length - 1) openLessonPlayer(allLessons[idx + 1].id);
    });
  }

  const stopLessonMedia = () => {
    if (lessonVideo) lessonVideo.pause();
    stopYtProgressTimer();
    pendingYoutubeId = '';
    ytEndOverlay?.classList.add('is-hidden');
    if (ytPlayer && ytPlayerReady && typeof ytPlayer.pauseVideo === 'function') {
      try {
        ytPlayer.pauseVideo();
      } catch (_) {}
    }
  };

  const showOverviewView = () => {
    stopLessonMedia();
    overviewView?.classList.remove('is-hidden');
    playerView?.classList.add('is-hidden');
    updateAllProgressIndicators();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLessonPlayer = (lessonId) => {
    const allLessons = getAllLessons();
    const currentIdx = allLessons.findIndex((l) => l.id === lessonId);
    const targetLesson = currentIdx >= 0 ? allLessons[currentIdx] : allLessons[0];
    if (!targetLesson) return;

    activeLessonId = targetLesson.id;
    openModuleIds.add(targetLesson.moduleId);

    overviewView?.classList.add('is-hidden');
    playerView?.classList.remove('is-hidden');

    if (stageModuleEyebrow) stageModuleEyebrow.textContent = targetLesson.moduleName;
    if (stageLessonTitle) stageLessonTitle.textContent = targetLesson.title;
    if (stageLessonDesc) stageLessonDesc.innerHTML = targetLesson.description;

    syncCompletionButtonUI(targetLesson.completed);
    syncStarRatingUI(targetLesson.rating || 5);

    const hasNext = allLessons.findIndex((l) => l.id === targetLesson.id) < allLessons.length - 1;
    if (ytNextBtn) ytNextBtn.classList.toggle('is-hidden', !hasNext);

    const youtubeId = extractYouTubeId(targetLesson.youtubeUrl);

    if (youtubeId && ytMount) {
      if (lessonVideo) {
        lessonVideo.pause();
        lessonVideo.classList.add('is-hidden');
      }
      if (videoUnmutePill) {
        videoUnmutePill.classList.add('is-hidden');
      }
      ytMount.classList.remove('is-hidden');
      ytShield?.classList.remove('is-hidden');
      ytControls?.classList.remove('is-hidden');
      ytEndOverlay?.classList.add('is-hidden');
      if (ytTime) ytTime.textContent = '0:00 / 0:00';
      if (ytSeek) ytSeek.value = '0';

      pendingYoutubeId = youtubeId;
      if (ytPlayer && ytPlayerReady && typeof ytPlayer.loadVideoById === 'function') {
        ytPlayer.loadVideoById(youtubeId);
        startYtProgressTimer();
      } else if (!ytInitializing) {
        ytInitializing = true;
        loadYouTubeApi().then((YT) => {
          ytPlayer = new YT.Player('faYoutubeMount', {
            videoId: pendingYoutubeId || youtubeId,
            host: 'https://www.youtube-nocookie.com',
            playerVars: {
              autoplay: 1,
              controls: 0,
              disablekb: 1,
              fs: 0,
              rel: 0,
              iv_load_policy: 3,
              modestbranding: 1,
              playsinline: 1,
              origin: window.location.origin
            },
            events: {
              onReady: (event) => {
                ytPlayerReady = true;
                ytInitializing = false;
                if (!pendingYoutubeId) {
                  event.target.pauseVideo();
                  return;
                }
                if (typeof event.target.loadVideoById === 'function' && pendingYoutubeId !== youtubeId) {
                  event.target.loadVideoById(pendingYoutubeId);
                } else {
                  event.target.playVideo();
                }
                startYtProgressTimer();
              },
              onStateChange: (event) => {
                const PS = YT.PlayerState;
                if (event.data === PS.PLAYING) {
                  ytEndOverlay?.classList.add('is-hidden');
                  if (ytPlayBtn) {
                    ytPlayBtn.textContent = '❚❚';
                    ytPlayBtn.setAttribute('aria-label', 'Pausar aula');
                  }
                  startYtProgressTimer();
                } else if (event.data === PS.PAUSED) {
                  if (ytPlayBtn) {
                    ytPlayBtn.textContent = '▶';
                    ytPlayBtn.setAttribute('aria-label', 'Reproduzir aula');
                  }
                } else if (event.data === PS.ENDED) {
                  stopYtProgressTimer();
                  if (ytPlayBtn) {
                    ytPlayBtn.textContent = '▶';
                    ytPlayBtn.setAttribute('aria-label', 'Reproduzir aula');
                  }
                  ytEndOverlay?.classList.remove('is-hidden');
                }
              }
            }
          });
        });
      }
    } else {
      stopYtProgressTimer();
      pendingYoutubeId = '';
      if (ytPlayer && ytPlayerReady && typeof ytPlayer.pauseVideo === 'function') {
        try {
          ytPlayer.pauseVideo();
        } catch (_) {}
      }
      ytMount?.classList.add('is-hidden');
      ytShield?.classList.add('is-hidden');
      ytControls?.classList.add('is-hidden');
      ytEndOverlay?.classList.add('is-hidden');
      if (lessonVideo) {
        lessonVideo.classList.remove('is-hidden');
        lessonVideo.poster = targetLesson.thumb;
        try {
          lessonVideo.currentTime = targetLesson.videoTime || 0;
        } catch (_) {}
        lessonVideo.muted = true;
        lessonVideo.play().catch(() => {});
      }
      if (videoUnmutePill) {
        videoUnmutePill.classList.remove('is-hidden');
      }
    }

    renderSidebar(sidebarSearchInput?.value || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ------------------------------------------------------------------------
     6. RENDER RIGHT CURRICULUM SIDEBAR
     ------------------------------------------------------------------------ */
  const renderSidebar = (searchQuery = '') => {
    if (!sidebarModulesList) return;
    const q = searchQuery.trim().toLowerCase();

    sidebarModulesList.innerHTML = '';

    curriculumModules.forEach((mod) => {
      const filteredLessons = q
        ? mod.lessons.filter(
            (l) =>
              l.title.toLowerCase().includes(q) ||
              mod.title.toLowerCase().includes(q)
          )
        : mod.lessons;

      if (q && filteredLessons.length === 0) return;

      const modTotal = mod.lessons.length;
      const modDone = mod.lessons.filter((l) => l.completed).length;
      const modPct = modTotal > 0 ? Math.round((modDone / modTotal) * 100) : 0;
      const isOpen = q ? true : openModuleIds.has(mod.id);

      const modEl = document.createElement('div');
      modEl.className = `fa-acc-module${isOpen ? ' is-open' : ''}`;

      const statusHtml =
        modPct === 100
          ? `<span class="fa-status-complete">
               <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                 <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
               </svg>
               Completo
             </span>`
          : `<span>${modPct}%</span>
             <div class="fa-module-progress-bar" style="max-width: 90px;">
               <div class="fa-module-progress-fill" style="width: ${modPct}%;"></div>
             </div>`;

      modEl.innerHTML = `
        <button type="button" class="fa-acc-module__header" data-toggle-mod="${mod.id}">
          <div class="fa-acc-module__left">
            <span class="fa-acc-module__num">${mod.id}</span>
            <div class="fa-acc-module__info">
              <div class="fa-acc-module__title">${mod.title}</div>
              <div class="fa-acc-module__status">${statusHtml}</div>
            </div>
          </div>
          <span class="fa-acc-module__chevron">⌄</span>
        </button>
        <div class="fa-acc-module__lessons"></div>
      `;

      const lessonsContainer = modEl.querySelector('.fa-acc-module__lessons');

      filteredLessons.forEach((lesson) => {
        const isCurrent = lesson.id === activeLessonId;
        const itemEl = document.createElement('div');
        itemEl.className = `fa-lesson-item${isCurrent ? ' is-active' : ''}${
          lesson.completed ? ' is-completed' : ''
        }`;

        itemEl.innerHTML = `
          <div class="fa-lesson-item__thumb">
            <img src="${lesson.thumb}" alt="${lesson.title}" />
            <span class="fa-lesson-item__duration">${lesson.duration}</span>
            <div class="fa-lesson-item__playing-overlay">
              <span>▶</span>
              <span>Tocando agora</span>
            </div>
          </div>
          <div class="fa-lesson-item__title">${lesson.title}</div>
          <span class="fa-lesson-item__check" data-check-lesson="${lesson.id}" title="Marcar conclusão">✔</span>
        `;

        itemEl.addEventListener('click', (e) => {
          const checkTarget = e.target.closest('[data-check-lesson]');
          if (checkTarget) {
            e.stopPropagation();
            lesson.completed = !lesson.completed;
            memberProgress.completed[lesson.id] = lesson.completed;
            saveMemberProgress();
            if (lesson.id === activeLessonId) {
              syncCompletionButtonUI(lesson.completed);
            }
            updateAllProgressIndicators();
            renderSidebar(sidebarSearchInput?.value || '');
            return;
          }
          openLessonPlayer(lesson.id);
        });

        lessonsContainer.appendChild(itemEl);
      });

      const headerBtn = modEl.querySelector('.fa-acc-module__header');
      headerBtn.addEventListener('click', () => {
        if (openModuleIds.has(mod.id)) {
          openModuleIds.delete(mod.id);
        } else {
          openModuleIds.add(mod.id);
        }
        renderSidebar(sidebarSearchInput?.value || '');
      });

      sidebarModulesList.appendChild(modEl);
    });
  };

  /* ------------------------------------------------------------------------
     7. PLAYER CONTROLS
     ------------------------------------------------------------------------ */
  const syncCompletionButtonUI = (isCompleted) => {
    if (!markCompleteBtn || !markCompleteLabel) return;
    markCompleteBtn.classList.toggle('is-completed', isCompleted);
    markCompleteLabel.textContent = isCompleted ? 'Concluída' : 'Marcar como concluída';
  };

  const syncStarRatingUI = (rating) => {
    starBtns.forEach((btn) => {
      const starVal = parseInt(btn.getAttribute('data-star') || '5', 10);
      btn.classList.toggle('is-empty', starVal > rating);
    });
  };

  if (markCompleteBtn) {
    markCompleteBtn.addEventListener('click', () => {
      const allLessons = getAllLessons();
      const current = allLessons.find((l) => l.id === activeLessonId);
      if (!current) return;
      current.completed = !current.completed;
      memberProgress.completed[current.id] = current.completed;
      saveMemberProgress();
      syncCompletionButtonUI(current.completed);
      updateAllProgressIndicators();
      renderSidebar(sidebarSearchInput?.value || '');
    });
  }

  starBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = parseInt(btn.getAttribute('data-star') || '5', 10);
      const allLessons = getAllLessons();
      const current = allLessons.find((l) => l.id === activeLessonId);
      if (current) {
        current.rating = val;
        memberProgress.ratings[current.id] = val;
        saveMemberProgress();
      }
      syncStarRatingUI(val);
    });
  });

  if (prevLessonBtn) {
    prevLessonBtn.addEventListener('click', () => {
      const allLessons = getAllLessons();
      const idx = allLessons.findIndex((l) => l.id === activeLessonId);
      if (idx > 0) openLessonPlayer(allLessons[idx - 1].id);
    });
  }

  if (nextLessonBtn) {
    nextLessonBtn.addEventListener('click', () => {
      const allLessons = getAllLessons();
      const idx = allLessons.findIndex((l) => l.id === activeLessonId);
      if (idx >= 0 && idx < allLessons.length - 1) openLessonPlayer(allLessons[idx + 1].id);
    });
  }

  if (videoUnmutePill && lessonVideo) {
    videoUnmutePill.addEventListener('click', () => {
      lessonVideo.muted = false;
      lessonVideo.play().catch(() => {});
      videoUnmutePill.classList.add('is-hidden');
    });

    lessonVideo.addEventListener('volumechange', () => {
      if (!lessonVideo.muted) videoUnmutePill.classList.add('is-hidden');
    });
  }

  /* ------------------------------------------------------------------------
     8. OVERVIEW TABS & CICLO MENSAL / WHATSAPP LOGS / ADMIN
     ------------------------------------------------------------------------ */
  const tabBtns = document.querySelectorAll('.fa-tab-btn[data-fa-tab]');
  const tabConteudos = document.getElementById('faTabConteudos');
  const tabCiclo = document.getElementById('faTabCiclo');
  const tabSobre = document.getElementById('faTabSobre');
  const tabAdmin = document.getElementById('faTabAdmin');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-fa-tab');
      tabBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      if (tabConteudos) tabConteudos.style.display = target === 'conteudos' ? 'block' : 'none';
      tabCiclo?.classList.toggle('is-active', target === 'ciclo');
      tabSobre?.classList.toggle('is-active', target === 'sobre');
      tabAdmin?.classList.toggle('is-active', target === 'admin');
    });
  });

  if (viewListBtn && viewGridBtn && modulesGrid) {
    viewListBtn.addEventListener('click', () => {
      modulesGrid.classList.add('is-list-mode');
      viewListBtn.classList.add('is-active');
      viewGridBtn.classList.remove('is-active');
    });
    viewGridBtn.addEventListener('click', () => {
      modulesGrid.classList.remove('is-list-mode');
      viewGridBtn.classList.add('is-active');
      viewListBtn.classList.remove('is-active');
    });
  }

  document.querySelectorAll('.fa-module-card[data-open-module]').forEach((card) => {
    card.addEventListener('click', () => {
      const modId = parseInt(card.getAttribute('data-open-module') || '1', 10);
      const targetMod = curriculumModules.find((m) => m.id === modId);
      if (targetMod && targetMod.lessons.length > 0) {
        openLessonPlayer(targetMod.lessons[0].id);
      }
    });
  });

  if (continueWatchingBtn) {
    continueWatchingBtn.addEventListener('click', () => {
      const allLessons = getAllLessons();
      const firstIncomplete = allLessons.find((l) => !l.completed) || allLessons[0];
      if (firstIncomplete) openLessonPlayer(firstIncomplete.id);
    });
  }

  if (backToOverviewBtn) backToOverviewBtn.addEventListener('click', showOverviewView);
  if (topHomeBtn) topHomeBtn.addEventListener('click', showOverviewView);
  if (brandHomeTrigger) brandHomeTrigger.addEventListener('click', showOverviewView);

  if (toggleDescBtn && heroCourseDesc) {
    toggleDescBtn.addEventListener('click', () => {
      const isClamped = heroCourseDesc.classList.toggle('is-clamped');
      toggleDescBtn.textContent = isClamped ? 'Mostrar mais' : 'Mostrar menos';
    });
  }

  if (overviewSearchInput) {
    overviewSearchInput.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll('#faModulesGrid .fa-module-card').forEach((card) => {
        const text = card.textContent.toLowerCase();
        card.style.display = !q || text.includes(q) ? 'flex' : 'none';
      });
    });
  }

  if (sidebarSearchInput) {
    sidebarSearchInput.addEventListener('input', (e) => {
      renderSidebar(e.target.value);
    });
  }

  if (topSearchBtn) {
    topSearchBtn.addEventListener('click', () => {
      if (!playerView?.classList.contains('is-hidden')) {
        sidebarSearchInput?.focus();
      } else {
        overviewSearchInput?.focus();
      }
    });
  }

  if (collapseSidebarBtn && playerView) {
    collapseSidebarBtn.addEventListener('click', () => {
      playerView.classList.toggle('is-sidebar-collapsed');
    });
  }

  // Minimalist Cycle & WhatsApp Log Actions
  const simulateOrderBtn = document.getElementById('faSimulateOrderBtn');
  const cycleVolumeText = document.getElementById('faCycleVolumeText');
  const cycleRemainingText = document.getElementById('faCycleRemainingText');
  const testWaDispatchBtn = document.getElementById('faTestWaDispatchBtn');
  const waLogList = document.getElementById('faWaLogList');

  if (simulateOrderBtn) {
    simulateOrderBtn.addEventListener('click', () => {
      orderConfirmed = !orderConfirmed;
      if (orderConfirmed) {
        if (cycleVolumeText) cycleVolumeText.textContent = '100% da meta mensal';
        if (cycleRemainingText) cycleRemainingText.textContent = 'Concluído (Meta atingida)';
        simulateOrderBtn.textContent = 'Restaurar estado pendente (78%)';
      } else {
        if (cycleVolumeText) cycleVolumeText.textContent = '78% da meta mensal';
        if (cycleRemainingText) cycleRemainingText.textContent = '22% restante (Fechamento dia 28)';
        simulateOrderBtn.textContent = 'Simular confirmação do pedido mínimo';
      }
    });
  }

  if (testWaDispatchBtn && waLogList) {
    testWaDispatchBtn.addEventListener('click', () => {
      const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const item = document.createElement('div');
      item.className = 'fa-wa-log-item';
      item.innerHTML = `
        <div class="fa-wa-log-item__meta">
          <span>Grupo Oficial · Disparo Manual</span>
          <span>Enviado às ${now}</span>
        </div>
        Lembrete do ciclo mensal: O prazo para fechamento do pedido mínimo direto da fábrica (até 40% OFF) encerra no dia 28.
      `;
      waLogList.prepend(item);
    });
  }

  /* ------------------------------------------------------------------------
     9. ADMIN PANEL — MANAGE MODULES, LESSONS & YOUTUBE VIDEOS
     ------------------------------------------------------------------------ */
  const adminForm = document.getElementById('faAdminLessonForm');
  const adminFormHeading = document.getElementById('faAdminFormHeading');
  const adminLessonIdInput = document.getElementById('faAdminLessonId');
  const adminModuleSelect = document.getElementById('faAdminModuleSelect');
  const adminTitleInput = document.getElementById('faAdminTitleInput');
  const adminYoutubeInput = document.getElementById('faAdminYoutubeInput');
  const adminYtPreview = document.getElementById('faAdminYtPreview');
  const adminYtThumb = document.getElementById('faAdminYtThumb');
  const adminYtIdText = document.getElementById('faAdminYtIdText');
  const adminDurationInput = document.getElementById('faAdminDurationInput');
  const adminThumbSelect = document.getElementById('faAdminThumbSelect');
  const adminDescInput = document.getElementById('faAdminDescInput');
  const adminSubmitBtn = document.getElementById('faAdminSubmitBtn');
  const adminCancelEditBtn = document.getElementById('faAdminCancelEditBtn');
  const adminFeedback = document.getElementById('faAdminFeedback');
  const adminFilterModule = document.getElementById('faAdminFilterModule');
  const adminCountLabel = document.getElementById('faAdminCountLabel');
  const adminLessonsList = document.getElementById('faAdminLessonsList');
  const adminExportBtn = document.getElementById('faAdminExportBtn');
  const adminResetBtn = document.getElementById('faAdminResetBtn');
  const adminTabBtn = document.getElementById('faAdminTabBtn');
  const adminKeyBar = document.getElementById('faAdminKeyBar');
  const adminKeyStatus = document.getElementById('faAdminKeyStatus');
  const adminKeyControls = document.getElementById('faAdminKeyControls');
  const adminKeyInput = document.getElementById('faAdminKeyInput');
  const adminUnlockBtn = document.getElementById('faAdminUnlockBtn');

  const syncAdminKeyBarUI = (unlocked) => {
    if (!adminKeyBar) return;
    adminKeyBar.classList.toggle('is-unlocked', unlocked);
    adminKeyControls?.classList.toggle('is-hidden', unlocked);
    if (adminKeyStatus) {
      adminKeyStatus.textContent = unlocked
        ? 'Publicação global liberada · alterações salvas para todos os membros'
        : 'Publicação global bloqueada · informe sua CLUB_ADMIN_KEY';
    }
  };

  const verifyAdminKey = async (key) => {
    const cleanKey = String(key || '').trim();
    if (!cleanKey) {
      syncAdminKeyBarUI(false);
      return false;
    }
    try {
      const res = await fetch('/api/admin/status', {
        headers: { 'X-Admin-Key': cleanKey },
        cache: 'no-store'
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.authorized) {
        setStoredAdminKey(cleanKey);
        syncAdminKeyBarUI(true);
        adminTabBtn?.classList.remove('is-hidden');
        return true;
      }
    } catch (_) {}
    syncAdminKeyBarUI(false);
    return false;
  };

  const syncCurriculumToServer = async (successMsg) => {
    const adminKey = getStoredAdminKey();
    if (!adminKey) {
      showAdminFeedback('Informe e libere sua CLUB_ADMIN_KEY acima para publicar para todos os membros.', true);
      return false;
    }
    try {
      const res = await fetch('/api/admin/academy/aulas', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': adminKey
        },
        body: JSON.stringify({ modules: serializeCurriculumForServer() })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
          setStoredAdminKey('');
          syncAdminKeyBarUI(false);
        }
        showAdminFeedback(data.error || 'Não foi possível salvar no servidor.', true);
        return false;
      }
      showAdminFeedback(successMsg || 'Aulas salvas no servidor para todos os membros.');
      return true;
    } catch (_) {
      showAdminFeedback('Erro de conexão ao salvar aulas no servidor.', true);
      return false;
    }
  };

  if (adminUnlockBtn && adminKeyInput) {
    adminUnlockBtn.addEventListener('click', async () => {
      const ok = await verifyAdminKey(adminKeyInput.value);
      if (ok) {
        adminKeyInput.value = '';
        showAdminFeedback('Chave admin validada! Suas publicações agora valem para todos os membros.');
      } else {
        showAdminFeedback('CLUB_ADMIN_KEY inválida.', true);
      }
    });
  }

  const isAdminQuery = new URLSearchParams(window.location.search).get('admin') === '1';
  if (isAdminQuery || getStoredAdminKey()) {
    adminTabBtn?.classList.remove('is-hidden');
  }
  const storedKey = getStoredAdminKey();
  if (storedKey) {
    verifyAdminKey(storedKey).then((ok) => {
      if (ok && isAdminQuery) {
        if (!restoredMember) {
          performLogin('Admin Floractive', {
            displayName: 'Admin Floractive',
            identifier: 'admin@floraclub',
            skipRedirect: true
          });
        }
        adminTabBtn?.click();
      }
    });
  } else if (isAdminQuery && restoredMember) {
    adminTabBtn?.click();
  }

  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const textToParagraphs = (text) => {
    const lines = String(text || '')
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      return '<p>Aula técnica oficial da Floractive Academy.</p>';
    }
    return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('\n');
  };

  const htmlToPlainText = (html) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html || '';
    return Array.from(tmp.querySelectorAll('p'))
      .map((p) => p.textContent.trim())
      .filter(Boolean)
      .join('\n') || tmp.textContent.trim();
  };

  const showAdminFeedback = (message, isError = false) => {
    if (!adminFeedback) return;
    adminFeedback.textContent = message;
    adminFeedback.classList.toggle('is-error', isError);
    adminFeedback.classList.remove('is-hidden');
    window.clearTimeout(adminFeedback._hideTimer);
    adminFeedback._hideTimer = window.setTimeout(() => {
      adminFeedback.classList.add('is-hidden');
    }, 4500);
  };

  const updateAdminYoutubePreview = () => {
    if (!adminYoutubeInput || !adminYtPreview) return;
    const ytId = extractYouTubeId(adminYoutubeInput.value);
    if (ytId) {
      if (adminYtThumb) adminYtThumb.src = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
      if (adminYtIdText) adminYtIdText.textContent = `ID: ${ytId} · Pronto para reprodução`;
      adminYtPreview.classList.remove('is-hidden');
    } else {
      adminYtPreview.classList.add('is-hidden');
    }
  };

  const resetAdminForm = () => {
    adminForm?.reset();
    if (adminLessonIdInput) adminLessonIdInput.value = '';
    if (adminDurationInput) adminDurationInput.value = '10:00';
    if (adminFormHeading) adminFormHeading.textContent = 'Adicionar nova aula';
    if (adminSubmitBtn) adminSubmitBtn.textContent = 'Publicar aula';
    adminCancelEditBtn?.classList.add('is-hidden');
    updateAdminYoutubePreview();
  };

  const startEditLesson = (lessonId) => {
    const lesson = getAllLessons().find((l) => l.id === lessonId);
    if (!lesson) return;

    if (adminLessonIdInput) adminLessonIdInput.value = lesson.id;
    if (adminModuleSelect) adminModuleSelect.value = String(lesson.moduleId);
    if (adminTitleInput) adminTitleInput.value = lesson.title;
    if (adminYoutubeInput) adminYoutubeInput.value = lesson.youtubeUrl || '';
    if (adminDurationInput) adminDurationInput.value = lesson.duration || '10:00';
    if (adminDescInput) adminDescInput.value = htmlToPlainText(lesson.description);

    if (adminThumbSelect) {
      const hasOption = Array.from(adminThumbSelect.options).some((opt) => opt.value === lesson.thumb);
      if (lesson.thumb && lesson.thumb.includes('img.youtube.com')) {
        adminThumbSelect.value = 'auto-youtube';
      } else if (hasOption) {
        adminThumbSelect.value = lesson.thumb;
      } else {
        adminThumbSelect.value = './hero-poster.jpg';
      }
    }

    if (adminFormHeading) adminFormHeading.textContent = 'Editar aula selecionada';
    if (adminSubmitBtn) adminSubmitBtn.textContent = 'Salvar alterações';
    adminCancelEditBtn?.classList.remove('is-hidden');
    updateAdminYoutubePreview();
    adminForm?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const renderAdminLessonsList = () => {
    if (!adminLessonsList) return;
    const filterVal = adminFilterModule?.value || 'all';
    const allLessons = getAllLessons();
    const filtered =
      filterVal === 'all'
        ? allLessons
        : allLessons.filter((l) => String(l.moduleId) === filterVal);

    if (adminCountLabel) {
      adminCountLabel.textContent = `${filtered.length} ${filtered.length === 1 ? 'aula' : 'aulas'}`;
    }

    adminLessonsList.innerHTML = '';

    if (filtered.length === 0) {
      adminLessonsList.innerHTML =
        '<div class="fa-wa-log-item">Nenhuma aula cadastrada neste módulo ainda.</div>';
      return;
    }

    filtered.forEach((lesson) => {
      const hasYt = Boolean(extractYouTubeId(lesson.youtubeUrl));
      const row = document.createElement('div');
      row.className = 'fa-admin-lesson-row';
      row.innerHTML = `
        <img class="fa-admin-lesson-row__thumb" src="${escapeHtml(lesson.thumb || './hero-poster.jpg')}" alt="${escapeHtml(lesson.title)}" />
        <div class="fa-admin-lesson-row__body">
          <div class="fa-admin-lesson-row__meta">
            <span>Módulo ${lesson.moduleId} · ${escapeHtml(lesson.duration || '10:00')}</span>
            <span class="fa-admin-badge ${hasYt ? 'is-youtube' : ''}">
              ${hasYt ? 'YouTube' : 'MP4 Local'}
            </span>
          </div>
          <div class="fa-admin-lesson-row__title">${escapeHtml(lesson.title)}</div>
        </div>
        <div class="fa-admin-lesson-row__actions">
          <button type="button" class="fa-admin-mini-btn" data-admin-watch="${escapeHtml(lesson.id)}">Assistir</button>
          <button type="button" class="fa-admin-mini-btn" data-admin-edit="${escapeHtml(lesson.id)}">Editar</button>
          <button type="button" class="fa-admin-mini-btn is-danger" data-admin-delete="${escapeHtml(lesson.id)}">Excluir</button>
        </div>
      `;

      row.querySelector('[data-admin-watch]')?.addEventListener('click', () => {
        openLessonPlayer(lesson.id);
      });
      row.querySelector('[data-admin-edit]')?.addEventListener('click', () => {
        startEditLesson(lesson.id);
      });
      row.querySelector('[data-admin-delete]')?.addEventListener('click', async () => {
        if (!window.confirm(`Remover a aula "${lesson.title}"?`)) return;
        const mod = curriculumModules.find((m) => m.id === lesson.moduleId);
        if (mod) {
          mod.lessons = mod.lessons.filter((l) => l.id !== lesson.id);
          if (activeLessonId === lesson.id) {
            activeLessonId = getAllLessons()[0]?.id || '';
          }
          updateAllProgressIndicators();
          renderSidebar(sidebarSearchInput?.value || '');
          renderAdminLessonsList();
          if (adminLessonIdInput?.value === lesson.id) resetAdminForm();
          await syncCurriculumToServer('Aula removida do catálogo.');
        }
      });

      adminLessonsList.appendChild(row);
    });
  };

  if (adminYoutubeInput) {
    adminYoutubeInput.addEventListener('input', updateAdminYoutubePreview);
  }

  if (adminCancelEditBtn) {
    adminCancelEditBtn.addEventListener('click', resetAdminForm);
  }

  if (adminFilterModule) {
    adminFilterModule.addEventListener('change', renderAdminLessonsList);
  }

  if (adminForm) {
    adminForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const editingId = adminLessonIdInput?.value.trim() || '';
      const targetModuleId = parseInt(adminModuleSelect?.value || '1', 10);
      const title = adminTitleInput?.value.trim() || '';
      const rawYoutube = adminYoutubeInput?.value.trim() || '';
      const ytId = extractYouTubeId(rawYoutube);
      const duration = adminDurationInput?.value.trim() || '10:00';
      const thumbChoice = adminThumbSelect?.value || 'auto-youtube';
      const descText = adminDescInput?.value.trim() || '';

      if (!title) {
        showAdminFeedback('Informe o título da aula.', true);
        return;
      }

      if (rawYoutube && !ytId) {
        showAdminFeedback('Link do YouTube inválido. Cole uma URL como https://youtu.be/...', true);
        return;
      }

      const targetModule = curriculumModules.find((m) => m.id === targetModuleId);
      if (!targetModule) return;

      const resolvedThumb =
        thumbChoice === 'auto-youtube'
          ? ytId
            ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
            : './hero-poster.jpg'
          : thumbChoice;

      if (editingId) {
        let existingLesson = null;
        let oldModule = null;
        curriculumModules.forEach((mod) => {
          const found = mod.lessons.find((l) => l.id === editingId);
          if (found) {
            existingLesson = found;
            oldModule = mod;
          }
        });

        if (existingLesson) {
          existingLesson.title = title;
          existingLesson.youtubeUrl = rawYoutube;
          existingLesson.duration = duration;
          existingLesson.thumb = resolvedThumb;
          existingLesson.description = textToParagraphs(descText);
          existingLesson.moduleId = targetModule.id;
          existingLesson.moduleName = targetModule.title;

          if (oldModule && oldModule.id !== targetModule.id) {
            oldModule.lessons = oldModule.lessons.filter((l) => l.id !== editingId);
            targetModule.lessons.push(existingLesson);
          }
        }
        showAdminFeedback('Alterações salvas localmente...');
      } else {
        const newLesson = {
          id: `l-${Date.now()}`,
          moduleId: targetModule.id,
          moduleName: targetModule.title,
          title,
          duration,
          thumb: resolvedThumb,
          youtubeUrl: rawYoutube,
          videoTime: 0,
          completed: false,
          rating: 5,
          description: textToParagraphs(descText)
        };
        targetModule.lessons.push(newLesson);
        openModuleIds.add(targetModule.id);
      }

      updateAllProgressIndicators();
      renderSidebar(sidebarSearchInput?.value || '');
      renderAdminLessonsList();
      resetAdminForm();
      await syncCurriculumToServer(
        editingId ? 'Alterações salvas e publicadas para todos os membros.' : 'Aula publicada na Floractive Academy para todos os membros.'
      );
    });
  }

  if (adminExportBtn) {
    adminExportBtn.addEventListener('click', async () => {
      const jsonText = JSON.stringify(curriculumModules, null, 2);
      try {
        await navigator.clipboard.writeText(jsonText);
        showAdminFeedback('JSON das aulas copiado para a área de transferência.');
      } catch (_) {
        const blob = new Blob([jsonText], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'floractive-academy-aulas.json';
        link.click();
        URL.revokeObjectURL(url);
        showAdminFeedback('JSON baixado como floractive-academy-aulas.json.');
      }
    });
  }

  if (adminResetBtn) {
    adminResetBtn.addEventListener('click', async () => {
      if (!window.confirm('Restaurar todas as aulas para o catálogo padrão original?')) return;
      curriculumModules = applyMemberProgress(cloneModules(defaultCurriculumModules));
      activeLessonId = getAllLessons()[0]?.id || 'l-101';
      updateAllProgressIndicators();
      renderSidebar(sidebarSearchInput?.value || '');
      renderAdminLessonsList();
      resetAdminForm();
      await syncCurriculumToServer('Catálogo padrão restaurado para todos os membros.');
    });
  }

  const loadCurriculumFromServer = async () => {
    try {
      const res = await fetch('/api/academy/aulas', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.modules) && data.modules.length > 0) {
        curriculumModules = applyMemberProgress(cloneModules(data.modules));
        if (!getAllLessons().some((l) => l.id === activeLessonId)) {
          activeLessonId = getAllLessons()[0]?.id || 'l-101';
        }
        updateAllProgressIndicators();
        renderSidebar(sidebarSearchInput?.value || '');
        renderAdminLessonsList();
      }
    } catch (_) {}
  };

  updateAllProgressIndicators();
  renderSidebar('');
  renderAdminLessonsList();
  loadCurriculumFromServer();
});
