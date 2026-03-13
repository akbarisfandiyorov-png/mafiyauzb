(function () {
  'use strict';

  function vibrate() {
    try {
      if (navigator.vibrate) navigator.vibrate(50);
    } catch (e) {}
  }

  function playClickSound() {
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      var ctx = new C();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 600;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {}
  }

  function buttonFeedback() {
    vibrate();
    playClickSound();
  }

  const MIN_PLAYERS = 3;
  const MAX_PLAYERS = 15;

  const playerListEl = document.getElementById('playerList');
  const playerInputEl = document.getElementById('playerInput');
  const btnAddEl = document.getElementById('btnAdd');
  const hintEl = document.getElementById('hint');
  const bottomBarEl = document.getElementById('bottomBar');
  const bottomBarCountEl = document.getElementById('bottomBarCount');

  const messages = {
    zero: 'Davom etish uchun kamida 3 ta o\'yinchi qo\'shing',
    needTwo: 'Yana 2 ta qo\'shing',
    needOne: 'Yana 1 ta qo\'shing',
    maxReached: 'Maksimum 15 ta o\'yinchi',
  };

  const PLAYERS_KEY = 'mafiya-players';
  let players = [];

  function savePlayers() {
    try {
      localStorage.setItem(PLAYERS_KEY, JSON.stringify(players));
    } catch (e) {}
  }

  function loadPlayers() {
    try {
      var saved = localStorage.getItem(PLAYERS_KEY);
      if (saved) {
        var arr = JSON.parse(saved);
        if (Array.isArray(arr)) {
          players = arr.filter(function (p) { return typeof p === 'string' && p.trim().length > 0; }).slice(0, MAX_PLAYERS);
        }
      }
    } catch (e) {}
  }

  function renderAllPlayers() {
    playerListEl.innerHTML = '';
    for (var i = 0; i < players.length; i++) {
      var name = players[i];
      var item = document.createElement('div');
      item.className = 'player-item';
      item.setAttribute('role', 'listitem');
      item.dataset.index = String(i);

      var nameSpan = document.createElement('span');
      nameSpan.className = 'name';
      nameSpan.textContent = name;

      var removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn-remove';
      removeBtn.setAttribute('aria-label', "O'yinchini o'chirish");
      removeBtn.innerHTML = '<span class="icon-x">×</span>';
      removeBtn.addEventListener('click', function () {
        removePlayerByIndex(Number(item.dataset.index));
      });

      item.appendChild(nameSpan);
      item.appendChild(removeBtn);
      playerListEl.appendChild(item);
    }
    updateIndices();
  }

  function getHintText() {
    const n = players.length;
    if (n >= MIN_PLAYERS) return '';
    if (n === 0) return messages.zero;
    if (n === 1) return messages.needTwo;
    return messages.needOne;
  }

  function renderHint() {
    const text = getHintText();
    const wasHidden = hintEl.classList.contains('hidden');
    hintEl.textContent = text;
    if (players.length >= MIN_PLAYERS) {
      hintEl.classList.add('hidden');
    } else {
      hintEl.classList.remove('hidden');
      if (wasHidden) {
        hintEl.classList.add('hint-enter');
        setTimeout(function () { hintEl.classList.remove('hint-enter'); }, 450);
      }
    }
  }

  function renderBottomBar() {
    if (players.length >= MIN_PLAYERS) {
      bottomBarEl.classList.remove('hidden');
      bottomBarEl.setAttribute('aria-hidden', 'false');
      bottomBarEl.setAttribute('tabindex', '0');
      bottomBarCountEl.textContent = players.length + " ta o'yinchi";
      requestAnimationFrame(function () {
        bottomBarEl.focus({ preventScroll: true });
      });
    } else {
      bottomBarEl.classList.add('hidden');
      bottomBarEl.setAttribute('aria-hidden', 'true');
      bottomBarEl.setAttribute('tabindex', '-1');
    }
  }

  function addPlayer(name) {
    const trimmed = (name || '').trim();
    if (!trimmed || players.length >= MAX_PLAYERS) return;
    if (players.some(function (p) { return p.toLowerCase() === trimmed.toLowerCase(); })) return;

    players.push(trimmed);

    const item = document.createElement('div');
    item.className = 'player-item';
    item.setAttribute('role', 'listitem');
    item.dataset.index = String(players.length - 1);

    const nameSpan = document.createElement('span');
    nameSpan.className = 'name';
    nameSpan.textContent = trimmed;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn-remove';
    removeBtn.setAttribute('aria-label', "O'yinchini o'chirish");
    removeBtn.innerHTML = '<span class="icon-x">×</span>';
    removeBtn.addEventListener('click', function () {
      removePlayerByIndex(Number(item.dataset.index));
    });

    item.appendChild(nameSpan);
    item.appendChild(removeBtn);
    playerListEl.appendChild(item);

    updateIndices();
    playerInputEl.value = '';
    savePlayers();
    renderHint();
    renderBottomBar();
    updateAddButton();
  }

  function removePlayerByIndex(index) {
    const item = playerListEl.querySelector('[data-index="' + index + '"]');
    if (!item) return;
    item.classList.add('removing');
    setTimeout(function () {
      players.splice(index, 1);
      item.remove();
      updateIndices();
      savePlayers();
      renderHint();
      renderBottomBar();
      updateAddButton();
    }, 250);
  }

  function updateIndices() {
    var items = playerListEl.querySelectorAll('.player-item');
    items.forEach(function (node, i) {
      node.dataset.index = String(i);
    });
  }

  function updateAddButton() {
    const atMax = players.length >= MAX_PLAYERS;
    btnAddEl.disabled = atMax;
    btnAddEl.setAttribute('title', atMax ? messages.maxReached : '');
    btnAddEl.setAttribute('aria-label', atMax ? messages.maxReached : 'O\'yinchi qo\'shish');
  }

  function submitAdd() {
    addPlayer(playerInputEl.value);
  }

  btnAddEl.addEventListener('click', submitAdd);

  playerInputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitAdd();
    }
  });

  const appEl = document.getElementById('app');
  const viewPlayers = document.getElementById('viewPlayers');
  const viewCategories = document.getElementById('viewCategories');
  const viewSettings = document.getElementById('viewSettings');
  const btnBackToPlayers = document.getElementById('btnBackToPlayers');
  const btnBackToCategories = document.getElementById('btnBackToCategories');
  const categoryPlayerCountEl = document.getElementById('categoryPlayerCount');
  const categoryCard = document.getElementById('categoryCard');

  function showCategories() {
    if (categoryPlayerCountEl) categoryPlayerCountEl.textContent = players.length + " ta o'yinchi";
    appEl.classList.remove('show-settings');
    appEl.classList.add('show-categories');
    if (viewPlayers) viewPlayers.setAttribute('aria-hidden', 'true');
    if (viewCategories) viewCategories.setAttribute('aria-hidden', 'false');
    if (viewSettings) viewSettings.setAttribute('aria-hidden', 'true');
  }

  function showPlayers() {
    appEl.classList.remove('show-categories', 'show-settings');
    if (viewPlayers) viewPlayers.setAttribute('aria-hidden', 'false');
    if (viewCategories) viewCategories.setAttribute('aria-hidden', 'true');
    if (viewSettings) viewSettings.setAttribute('aria-hidden', 'true');
  }

  function showSettings() {
    appEl.classList.add('show-settings');
    if (viewCategories) viewCategories.setAttribute('aria-hidden', 'true');
    if (viewSettings) viewSettings.setAttribute('aria-hidden', 'false');
    loadSettingsIntoUI();
  }

  function onStartGame() {
    if (players.length >= MIN_PLAYERS) {
      showCategories();
    }
  }

  bottomBarEl.addEventListener('click', onStartGame);

  bottomBarEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onStartGame();
    }
  });

  // Sozlamalar modali — pastdan chiqadi, faqat til
  const modalOverlay = document.getElementById('modalOverlay');
  const modalOptions = document.getElementById('modalOptions');
  const btnSettings = document.getElementById('btnSettings');
  const btnModalClose = document.getElementById('btnModalClose');
  const btnLanguage = document.getElementById('btnLanguage');
  const panelOptions = document.getElementById('panelOptions');
  const panelLang = document.getElementById('panelLang');
  const btnLangBack = document.getElementById('btnLangBack');
  const langItems = document.querySelectorAll('.modal-lang-item');

  const LANG_KEY = 'mafiya-lang';

  function getLang() {
    return localStorage.getItem(LANG_KEY) || 'uz';
  }

  function setLang(code) {
    localStorage.setItem(LANG_KEY, code);
    langItems.forEach(function (btn) {
      btn.classList.toggle('selected', btn.getAttribute('data-lang') === code);
    });
  }

  function openModal() {
    modalOptions.classList.remove('lang-open');
    modalOverlay.classList.add('visible');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    btnModalClose.focus();
  }

  function closeModal() {
    modalOverlay.classList.remove('visible');
    modalOptions.classList.remove('lang-open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openLangPanel() {
    modalOptions.classList.add('lang-open');
    panelLang.setAttribute('aria-hidden', 'false');
    if (btnLangBack) btnLangBack.focus();
  }

  function closeLangPanel() {
    modalOptions.classList.remove('lang-open');
    panelLang.setAttribute('aria-hidden', 'true');
  }

  btnSettings.addEventListener('click', function () {
    openModal();
  });

  btnModalClose.addEventListener('click', closeModal);
  btnModalClose.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      closeModal();
    }
  });

  modalOverlay.addEventListener('click', function (e) {
    if (e.target === modalOverlay) closeModal();
  });

  modalOptions.addEventListener('click', function (e) {
    e.stopPropagation();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalOverlay.classList.contains('visible')) {
      if (modalOptions.classList.contains('lang-open')) {
        closeLangPanel();
      } else {
        closeModal();
      }
    }
  });

  btnLanguage.addEventListener('click', function () {
    openLangPanel();
  });

  if (btnLangBack) {
    btnLangBack.addEventListener('click', closeLangPanel);
    btnLangBack.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        closeLangPanel();
      }
    });
  }

  langItems.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLang(btn.getAttribute('data-lang'));
    });
  });

  setLang(getLang());

  if (btnBackToPlayers) {
    btnBackToPlayers.addEventListener('click', showPlayers);
    btnBackToPlayers.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showPlayers();
      }
    });
  }

  if (btnBackToCategories) {
    btnBackToCategories.addEventListener('click', showCategories);
    btnBackToCategories.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showCategories();
      }
    });
  }

  if (categoryCard) {
    categoryCard.addEventListener('click', function () {
      showSettings();
    });
  }

  // O'yin sozlamalari — saqlash va funksiya
  const SETTINGS_KEY = 'mafiya-game-settings';
  var gameSettings = {
    imposters: 1,
    durationMin: 2,
    mysteryTwist: true,
    hintsForImposters: true
  };

  function getMaxImposters() {
    return Math.max(1, players.length - 1);
  }

  function loadSettings() {
    try {
      var saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        var parsed = JSON.parse(saved);
        gameSettings.imposters = Math.min(Math.max(1, parsed.imposters || 1), getMaxImposters());
        gameSettings.durationMin = Math.min(5, Math.max(1, parsed.durationMin || 2));
        gameSettings.mysteryTwist = parsed.mysteryTwist !== false;
        gameSettings.hintsForImposters = parsed.hintsForImposters !== false;
      }
    } catch (e) {}
  }

  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(gameSettings));
    } catch (e) {}
  }

  function loadSettingsIntoUI() {
    loadSettings();
    gameSettings.imposters = Math.min(gameSettings.imposters, getMaxImposters());
    var imposterValueEl = document.getElementById('imposterValue');
    var imposterHintEl = document.getElementById('imposterHint');
    var durationValueEl = document.getElementById('durationValue');
    var playImposterTextEl = document.getElementById('playImposterText');
    if (imposterValueEl) imposterValueEl.textContent = gameSettings.imposters;
    var recommended = players.length <= 5 ? 1 : Math.min(2, getMaxImposters());
    if (imposterHintEl) imposterHintEl.textContent = players.length + " ta o'yinchi uchun tavsiya: " + recommended;
    if (durationValueEl) durationValueEl.textContent = gameSettings.durationMin + ":00";
    if (playImposterTextEl) playImposterTextEl.textContent = gameSettings.imposters + " ta Imposter";
    document.getElementById('imposterMinus').disabled = gameSettings.imposters <= 1;
    document.getElementById('imposterPlus').disabled = gameSettings.imposters >= getMaxImposters();
    document.getElementById('mysteryOff').classList.toggle('toggle-option-active', !gameSettings.mysteryTwist);
    document.getElementById('mysteryOn').classList.toggle('toggle-option-active', gameSettings.mysteryTwist);
    document.getElementById('hintsOff').classList.toggle('toggle-option-active', !gameSettings.hintsForImposters);
    document.getElementById('hintsOn').classList.toggle('toggle-option-active', gameSettings.hintsForImposters);
  }

  function updateImposterUI() {
    var imposterValueEl = document.getElementById('imposterValue');
    var playImposterTextEl = document.getElementById('playImposterText');
    if (imposterValueEl) imposterValueEl.textContent = gameSettings.imposters;
    if (playImposterTextEl) playImposterTextEl.textContent = gameSettings.imposters + " ta Imposter";
    document.getElementById('imposterMinus').disabled = gameSettings.imposters <= 1;
    document.getElementById('imposterPlus').disabled = gameSettings.imposters >= getMaxImposters();
    saveSettings();
  }

  function updateDurationUI() {
    var durationValueEl = document.getElementById('durationValue');
    if (durationValueEl) durationValueEl.textContent = gameSettings.durationMin + ":00";
    saveSettings();
  }

  document.getElementById('imposterMinus').addEventListener('click', function () {
    if (gameSettings.imposters > 1) {
      gameSettings.imposters--;
      updateImposterUI();
    }
  });
  document.getElementById('imposterPlus').addEventListener('click', function () {
    if (gameSettings.imposters < getMaxImposters()) {
      gameSettings.imposters++;
      updateImposterUI();
    }
  });
  document.getElementById('durationMinus').addEventListener('click', function () {
    if (gameSettings.durationMin > 1) {
      gameSettings.durationMin--;
      updateDurationUI();
    }
  });
  document.getElementById('durationPlus').addEventListener('click', function () {
    if (gameSettings.durationMin < 5) {
      gameSettings.durationMin++;
      updateDurationUI();
    }
  });

  document.getElementById('mysteryOff').addEventListener('click', function () {
    gameSettings.mysteryTwist = false;
    document.getElementById('mysteryOff').classList.add('toggle-option-active');
    document.getElementById('mysteryOn').classList.remove('toggle-option-active');
    saveSettings();
  });
  document.getElementById('mysteryOn').addEventListener('click', function () {
    gameSettings.mysteryTwist = true;
    document.getElementById('mysteryOn').classList.add('toggle-option-active');
    document.getElementById('mysteryOff').classList.remove('toggle-option-active');
    saveSettings();
  });
  document.getElementById('hintsOff').addEventListener('click', function () {
    gameSettings.hintsForImposters = false;
    document.getElementById('hintsOff').classList.add('toggle-option-active');
    document.getElementById('hintsOn').classList.remove('toggle-option-active');
    saveSettings();
  });
  document.getElementById('hintsOn').addEventListener('click', function () {
    gameSettings.hintsForImposters = true;
    document.getElementById('hintsOn').classList.add('toggle-option-active');
    document.getElementById('hintsOff').classList.remove('toggle-option-active');
    saveSettings();
  });

  // ========== O'YIN JARAYONI ==========
  const viewGame = document.getElementById('viewGame');
  const gamePhaseReveal = document.getElementById('gamePhaseReveal');
  const gamePhasePass = document.getElementById('gamePhasePass');
  const gamePhaseMoment = document.getElementById('gamePhaseMoment');
  const gamePhaseTimer = document.getElementById('gamePhaseTimer');
  const gamePhaseVoting = document.getElementById('gamePhaseVoting');
  const gamePhaseResults = document.getElementById('gamePhaseResults');

  var gameState = {
    phase: '',
    currentPlayerIndex: 0,
    roles: [],
    secretWord: '',
    imposterIndices: [],
    votes: {},
    timerSeconds: 0,
    timerInterval: null,
    timerPaused: false,
    votedOutIndex: null
  };

  function getRandomWord() {
    var list = window.MAFIYA_ALL_WORDS_UZ;
    if (!list || !list.length) return 'so\'z';
    return list[Math.floor(Math.random() * list.length)];
  }

  function assignRoles() {
    var n = players.length;
    var numImposters = gameSettings.imposters;
    if (gameSettings.mysteryTwist) {
      numImposters = Math.floor(Math.random() * (getMaxImposters() + 1));
    }
    numImposters = Math.min(numImposters, getMaxImposters());
    gameState.secretWord = getRandomWord();
    gameState.roles = [];
    var i;
    for (i = 0; i < n; i++) gameState.roles.push({ isImposter: false, hint: '' });
    var indices = [];
    for (i = 0; i < n; i++) indices.push(i);
    for (i = indices.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = indices[i]; indices[i] = indices[j]; indices[j] = t;
    }
    gameState.imposterIndices = [];
    for (i = 0; i < numImposters; i++) {
      gameState.roles[indices[i]].isImposter = true;
      gameState.imposterIndices.push(indices[i]);
      if (gameSettings.hintsForImposters) {
        gameState.roles[indices[i]].hint = gameState.secretWord.substring(0, 2) + '...';
      }
    }
  }

  function showGamePhase(phaseEl) {
    [gamePhaseReveal, gamePhasePass, gamePhaseMoment, gamePhaseTimer, gamePhaseVoting, gamePhaseResults].forEach(function (el) {
      if (el) {
        if (el === phaseEl) {
          el.style.display = 'flex';
          el.style.visibility = 'visible';
          el.style.opacity = '1';
        } else {
          el.style.display = 'none';
          el.style.visibility = '';
          el.style.opacity = '';
        }
      }
    });
  }

  function startGame() {
    saveSettings();
    if (players.length < MIN_PLAYERS) return;
    loadSettings();
    assignRoles();
    gameState.currentPlayerIndex = 0;
    gameState.phase = 'reveal';
    gameState.votes = {};
    appEl.classList.remove('show-categories', 'show-settings');
    appEl.classList.add('show-game');
    if (viewGame) {
      viewGame.setAttribute('aria-hidden', 'false');
      viewGame.style.visibility = 'visible';
      viewGame.style.display = 'flex';
    }
    showGamePhase(gamePhaseReveal);
    showRevealForPlayer(0);
    requestAnimationFrame(function () {
      if (gamePhaseReveal) {
        gamePhaseReveal.style.display = 'flex';
        gamePhaseReveal.style.visibility = 'visible';
      }
    });
  }

  function showRevealForPlayer(index) {
    gameState.currentPlayerIndex = index;
    gameState.phase = 'reveal';
    showGamePhase(gamePhaseReveal);
    var name = players[index] || (index + 1) + '-o\'yinchi';
    document.getElementById('revealPlayerLabel').textContent = name;
    var role = gameState.roles[index];
    var bottom = document.getElementById('revealBottom');
    var btnCont = document.getElementById('btnRevealContinue');
    var top = document.getElementById('revealTop');
    var card = document.getElementById('revealCard');
    var under = document.getElementById('revealUnder');
    var secretWordEl = document.getElementById('revealSecretWord');
    var roleHintEl = document.getElementById('revealRoleHint');
    if (card) card.classList.remove('revealed');
    if (under) under.classList.remove('revealed');
    btnCont.style.display = 'none';
    bottom.classList.remove('imposter');
    if (role.isImposter) bottom.classList.add('imposter');
    document.getElementById('revealRoleName').textContent = role.isImposter ? 'MAFIYA' : 'JITEL';
    document.getElementById('revealRoleIcon').textContent = role.isImposter ? '🕵️' : '👤';
    if (secretWordEl) {
      if (role.isImposter) {
        secretWordEl.textContent = '';
        secretWordEl.style.display = 'none';
      } else {
        secretWordEl.textContent = gameState.secretWord || '';
        secretWordEl.style.display = 'block';
      }
    }
    if (roleHintEl) {
      if (role.isImposter && role.hint) {
        roleHintEl.textContent = 'Maslahat: ' + role.hint;
        roleHintEl.style.display = 'block';
      } else {
        roleHintEl.textContent = '';
        roleHintEl.style.display = 'none';
      }
    }
    var doReveal = function () {
      if (card) card.classList.add('revealed');
      if (under) under.classList.add('revealed');
      btnCont.style.display = 'block';
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchend', touchEnd);
      if (top) {
        top.removeEventListener('pointerdown', pointerDown);
        top.removeEventListener('pointerup', pointerUp);
        top.removeEventListener('pointercancel', pointerCancel);
      }
    };
    var startY = 0;
    function touchStart(e) { startY = e.touches[0].clientY; }
    function touchEnd(e) {
      var endY = e.changedTouches[0].clientY;
      if (startY - endY > 50) doReveal();
    }
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchend', touchEnd, { passive: true });

    // Desktop / brauzer: faqat yuqoriga "swipe/drag" bilan ochilsin (oddiy click bilan emas)
    var pStartY = 0;
    function pointerDown(e) { pStartY = e.clientY; }
    function pointerUp(e) {
      var dy = pStartY - e.clientY;
      if (dy > 50) doReveal();
    }
    function pointerCancel() { pStartY = 0; }
    if (top) {
      top.addEventListener('pointerdown', pointerDown);
      top.addEventListener('pointerup', pointerUp);
      top.addEventListener('pointercancel', pointerCancel);
    }
  }

  function showPassToNext() {
    var next = gameState.currentPlayerIndex + 1;
    if (next >= players.length) {
      showMomentOfTruth();
      return;
    }
    gameState.phase = 'pass';
    showGamePhase(gamePhasePass);
    document.getElementById('passPlayerName').textContent = players[next] || (next + 1) + '-o\'yinchi';
  }

  function showMomentOfTruth() {
    gameState.phase = 'moment';
    showGamePhase(gamePhaseMoment);
    setTimeout(function () {
      startTimer();
    }, 2500);
  }

  function startTimer() {
    gameState.phase = 'timer';
    gameState.timerSeconds = gameSettings.durationMin * 60;
    gameState.timerPaused = false;
    showGamePhase(gamePhaseTimer);
    updateTimerDisplay();
    if (gameState.timerInterval) clearInterval(gameState.timerInterval);
    gameState.timerInterval = setInterval(function () {
      if (gameState.timerPaused) return;
      gameState.timerSeconds--;
      updateTimerDisplay();
      if (gameState.timerSeconds <= 0) {
        clearInterval(gameState.timerInterval);
        playTimerEndSound();
        showVoting();
      }
    }, 1000);
  }

  function playTimerEndSound() {
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      var ctx = new C();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 440;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {}
  }

  function updateTimerDisplay() {
    var el = document.getElementById('timerValue');
    var w = document.getElementById('timerWave');
    if (el) {
      var m = Math.floor(gameState.timerSeconds / 60);
      var s = gameState.timerSeconds % 60;
      el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }
    if (w) {
      var total = gameSettings.durationMin * 60;
      var pct = total ? ((total - gameState.timerSeconds) / total) * 100 : 0;
      w.style.height = pct + '%';
    }
  }

  function showVoting() {
    gameState.phase = 'voting';
    gameState.votes = {};
    showGamePhase(gamePhaseVoting);
    if (gamePhaseVoting) {
      gamePhaseVoting.style.display = 'flex';
      gamePhaseVoting.style.visibility = 'visible';
    }
    var container = document.getElementById('votingCards');
    if (!container) return;
    container.innerHTML = '';
    var list = players && players.length ? players : [];
    list.forEach(function (name, i) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'game-voting-card game-voting-card-color-' + ((i % 15) + 1);
      var safeName = name || (i + 1) + '-o\'yinchi';
      var initials = (safeName.trim()[0] || '?').toUpperCase();
      card.innerHTML =
        '<span class="game-vote-avatar" aria-hidden="true">' + initials + '</span>' +
        '<span class="game-vote-name">' + safeName + '</span>';
      card.dataset.index = String(i);
      card.onclick = function () {
        container.querySelectorAll('.game-voting-card').forEach(function (c) { c.classList.remove('selected'); });
        card.classList.add('selected');
        gameState.votes.currentVote = i;
      };
      container.appendChild(card);
    });
  }

  function submitVotesAndShowResults() {
    var votedIndex = gameState.votes.currentVote;
    if (votedIndex === undefined) return;
    gameState.votedOutIndex = votedIndex;
    var imposterCaught = gameState.imposterIndices.indexOf(votedIndex) !== -1;
    gameState.phase = 'results';
    showGamePhase(gamePhaseResults);
    var panel = document.getElementById('resultsPanel');
    var msg = document.getElementById('resultsMessage');
    var detail = document.getElementById('resultsDetail');
    var imposterName = document.getElementById('resultsImposterName');
    var secretWord = document.getElementById('resultsSecretWord');
    var imposterIdx = gameState.imposterIndices[0];
    if (gameState.imposterIndices.length) imposterIdx = gameState.imposterIndices[0];
    imposterName.textContent = players[imposterIdx] || (imposterIdx + 1) + '-o\'yinchi';
    secretWord.textContent = gameState.secretWord;
    document.getElementById('gamePhaseResults').classList.remove('imposter-wins');
    if (imposterCaught) {
      msg.textContent = 'O\'yinchilar yutdi!';
      detail.textContent = 'Imposter topildi';
    } else {
      msg.textContent = 'Imposter yutdi!';
      detail.textContent = 'Imposter aniqlanmadi';
      document.getElementById('gamePhaseResults').classList.add('imposter-wins');
    }
  }

  function exitGame() {
    appEl.classList.remove('show-game');
    if (viewGame) viewGame.setAttribute('aria-hidden', 'true');
    if (gameState.timerInterval) {
      clearInterval(gameState.timerInterval);
      gameState.timerInterval = null;
    }
    showSettings();
  }

  document.getElementById('btnPlayGame').addEventListener('click', startGame);

  document.getElementById('btnRevealContinue').addEventListener('click', function () {
    showPassToNext();
  });

  document.getElementById('btnPassContinue').addEventListener('click', function () {
    var next = gameState.currentPlayerIndex + 1;
    if (next < players.length) showRevealForPlayer(next);
    else showMomentOfTruth();
  });

  document.getElementById('btnTimerPause').addEventListener('click', function () {
    gameState.timerPaused = !gameState.timerPaused;
    this.textContent = gameState.timerPaused ? 'Davom etish' : 'To\'xtatish';
  });

  document.getElementById('btnTimerVote').addEventListener('click', function () {
    if (gameState.timerInterval) clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
    showVoting();
  });

  document.getElementById('btnSubmitVotes').addEventListener('click', function () {
    if (gameState.votes.currentVote === undefined) return;
    submitVotesAndShowResults();
  });

  document.getElementById('btnPlayAgain').addEventListener('click', exitGame);

  ['btnGameBack', 'btnPassBack', 'btnTimerBack', 'btnVotingBack'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', exitGame);
  });

  document.addEventListener('click', function (e) {
    if (e.target.closest('button')) buttonFeedback();
  }, true);

  // Sahifa yangilanganda saqlangan o'yinchilar va sozlamalar tiklanadi
  loadPlayers();
  renderAllPlayers();
  renderHint();
  renderBottomBar();
  updateAddButton();
})();
