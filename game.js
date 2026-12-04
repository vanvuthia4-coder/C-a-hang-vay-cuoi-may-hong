(function() {
  'use strict';

  const ACCOUNTS_KEY = 'may_hong_accounts_v1';
  const LAST_USER_KEY = 'may_hong_last_user_v1';
  let currentUser = 'guest';
  let authMode = 'login';
  function getSaveKey() { return 'may_hong_save_' + currentUser; }

  // All game artwork stays local, including the v9 chibi character collection.
  const ITEM_ICONS = {
    d1: "assets/image_b1dd4c5959eb.png",
    h1: "assets/image_15c5f0ecc288.png",
    t1: "assets/image_e33cdfc00da1.png",
    s1: "assets/image_64de90b41741.png",
    v1: "assets/image_3b370563801c.png",
    d2: "assets/image_1ece17b06d68.png",
    h2: "assets/image_230bc80428b6.png",
    t2: "assets/image_595463848676.png",
    s2: "assets/image_3478c9eec500.png",
    v2: "assets/image_8106b87ab8d7.png",
    d3: "assets/image_7e1c9dd49cf3.png",
    h3: "assets/image_79f8712b1a0d.png",
    t3: "assets/image_b25e79400096.png",
    s3: "assets/image_82a972a428b5.png",
    v3: "assets/image_094e0a90e1f1.png",
    d4: "assets/image_ef92c626131f.png",
    h4: "assets/image_dbf556abe688.png",
    t4: "assets/image_0e8b6582e5aa.png",
    s4: "assets/image_f7d6edbcbaf0.png",
    v4: "assets/image_47d3ca9314e0.png",
  };

  const ASSET_URLS = {
    intro_4:   "assets/image_b95e5d6c2533.jpg",
    catwalk:   "assets/image_f235853051af.jpg",
    owner_exp: "assets/image_520beb72953a.png",
    owner_full: "assets/image_3a193b67e224.png",
    interior_old: "assets/image_c7a9961e2e58.jpg",
    bride_exp: "assets/image_7dfb6e1caeeb.png",
    solo_10:   "assets/characters/customers-v9.png",
    couples_5: "assets/characters/couples-v9.png",
    staff_10:  "assets/characters/staff-v9.png",
    ao_dai:    "assets/outfits/ao-dai-v9.png",
    gown_basic: "assets/outfits/basic-gown-v9.png",
    dress_tl:  "assets/image_fedf135871bf.png",
    dress_cc:  "assets/image_0ad8b30fd662.png",
    dress_bb:  "assets/image_e45f1b692cfa.png",
    dress_hg:  "assets/image_c23383943681.png"
  };

  const IMGS = {};
  let characterPreviewsReady = false;
  Object.keys(ASSET_URLS).forEach(k => {
    const im = new Image();
    im.addEventListener('load', refreshCharacterPreviews);
    im.src = ASSET_URLS[k];
    IMGS[k] = im;
  });
  const ICON_IMGS = {};
  Object.keys(ITEM_ICONS).forEach(k => {
    const im = new Image();
    im.addEventListener('load', refreshCharacterPreviews);
    im.src = ITEM_ICONS[k];
    ICON_IMGS[k] = im;
  });

  // Narrative data is authoritative; the legacy config cannot overwrite it.
  const INTRO_STEPS = window.MayHongStory.intro;

  // 4 Styles + Starter 1★
  const STYLES = {
    simple: { id: 'simple', name: 'Giản dị',   stars: 1, pay: 75,  color: '#8A6770', sprite: null },
    tl:     { id: 'tl',     name: 'Thanh lịch',stars: 2, pay: 145, color: '#B07D3A', sprite: 'dress_tl' },
    cc:     { id: 'cc',     name: 'Công chúa', stars: 3, pay: 230, color: '#D64B82', sprite: 'dress_cc' },
    bb:     { id: 'bb',     name: 'Bãi biển',  stars: 3, pay: 250, color: '#2B7BBB', sprite: 'dress_bb' },
    hg:     { id: 'hg',     name: 'Hoàng gia', stars: 5, pay: 480, color: '#8A5AD1', sprite: 'dress_hg' }
  };

  // Modular Wardrobe Items (5 Tabs)
  const WARDROBE = {
    hair: [
      { id: 'h0', name: 'Không thêm phụ kiện tóc', style: 'simple', cost: 0 },
      { id: 'h1', name: 'Kẹp hoa ngọc', style: 'tl', cost: 40 },
      { id: 'h2', name: 'Nơ hồng Mây Hồng', style: 'cc', cost: 65 },
      { id: 'h3', name: 'Kẹp vỏ sò biển', style: 'bb', cost: 70 },
      { id: 'h4', name: 'Lược cài lá vàng 5★', style: 'hg', cost: 130 }
    ],
    dress: [
      { id: 'd0', name: 'Váy trắng 1★ đơn giản', style: 'simple', cost: 0 },
      { id: 'd1', name: 'Váy Bliss Hoa Nổi', style: 'tl', cost: 90 },
      { id: 'd2', name: 'Váy Công Chúa Mây Hồng', style: 'cc', cost: 160 },
      { id: 'd3', name: 'Váy Voan Gió Biển', style: 'bb', cost: 180 },
      { id: 'd4', name: 'Váy Nữ Hoàng Ánh Kim 5★', style: 'hg', cost: 360 },
      { id: 'd5', name: 'Áo dài cưới Sen Đỏ', style: 'hg', cost: 260 },
      { id: 'd6', name: 'Áo dài cưới Ngọc Trắng', style: 'tl', cost: 130 },
      { id: 'd7', name: 'Áo dài cưới Hồng Hoa', style: 'cc', cost: 180 }
    ],
    top: [
      { id: 't0', name: 'Áo hai dây trắng trơn', style: 'simple', cost: 0 },
      { id: 't1', name: 'Corset cúp ngực hoa nổi', style: 'tl', cost: 50 },
      { id: 't2', name: 'Áo tay bồng thắt nơ eo', style: 'cc', cost: 75 },
      { id: 't3', name: 'Áo ren cổ V dây vai bay', style: 'bb', cost: 80 },
      { id: 't4', name: 'Áo ren tay dài thêu vàng', style: 'hg', cost: 140 }
    ],
    skirt: [
      { id: 's0', name: 'Chân váy chữ A trơn', style: 'simple', cost: 0 },
      { id: 's1', name: 'Chân váy chữ A phủ hoa', style: 'tl', cost: 50 },
      { id: 's2', name: 'Chân váy hồng xếp tầng', style: 'cc', cost: 75 },
      { id: 's3', name: 'Chân váy voan xanh ngọc', style: 'bb', cost: 80 },
      { id: 's4', name: 'Chân váy hoàng gia ánh kim', style: 'hg', cost: 150 }
    ],
    veil: [
      { id: 'v0', name: 'Voan ngắn cơ bản', style: 'simple', cost: 0 },
      { id: 'v1', name: 'Khăn voan dài đính ngọc', style: 'tl', cost: 45 },
      { id: 'v2', name: 'Voan vương miện ngọc hồng', style: 'cc', cost: 70 },
      { id: 'v3', name: 'Voan vòng hoa vỏ sò', style: 'bb', cost: 75 },
      { id: 'v4', name: 'Vương miện Nữ hoàng 5★', style: 'hg', cost: 135 }
    ]
  };

  // 10 Staff (exact mapping to 2x5 staff_10.png grid: index 0..9)
  const STAFF_DEFS = [
    { id: 'st0', idx: 0, role: 'cashier', name: 'Khánh Linh', cost: 70,  desc: 'Tự động thu tiền tại quầy (+30% tốc độ)' },
    { id: 'st1', idx: 1, role: 'cashier', name: 'Quang Minh', cost: 140, desc: 'Tự động thu tiền siêu tốc + 25% Tip +20 Xu' },
    { id: 'st2', idx: 2, role: 'server',  name: 'Mai Phương', cost: 85,  desc: 'Tự tư vấn bộ phù hợp nhất trên các bục' },
    { id: 'st3', idx: 3, role: 'server',  name: 'Thảo Vy',    cost: 165, desc: 'Chọn bộ trên bục · mời trà (+1 💖/đơn)' },
    { id: 'st4', idx: 4, role: 'model',   name: 'Bảo Trâm',   cost: 0,   desc: 'Người mẫu khởi đầu · Hợp phong cách Công chúa', pref: 'cc' },
    { id: 'st5', idx: 5, role: 'model',   name: 'Ngọc Lan',   cost: 85,  desc: 'Chuyên Thanh lịch · +15% Xu bán váy', pref: 'tl' },
    { id: 'st6', idx: 6, role: 'model',   name: 'Yến Nhi',    cost: 135, desc: 'Chuyên Bãi biển · Khách ghé nhanh hơn', pref: 'bb' },
    { id: 'st7', idx: 7, role: 'model',   name: 'Minh Thư',   cost: 210, desc: 'Chuyên sàn diễn · điểm Người mẫu cao hơn', pref: 'bb' },
    { id: 'st8', idx: 8, role: 'model',   name: 'Thu Hà',     cost: 290, desc: 'Duyên dáng cặp đôi · +25% Xu cặp đôi', pref: 'cc' },
    { id: 'st9', idx: 9, role: 'model',   name: 'Hoàng Yến',  cost: 420, desc: 'Chuyên Hoàng gia 5★ · +35% Xu', pref: 'hg' }
  ];

  // 10 Solo Customers (2x5 solo_10.png) + 5 Couples (couples_5.png)
  const SOLO_NAMES = ['Hà Vy','Bích Ngọc','Minh Châu','Khánh An','Thanh Trúc','Bảo Hân','Thảo Nguyên','Bảo Ngọc','Diệp Chi','Quỳnh Anh'];
  const SOLO_PREFS = ['tl','cc','tl','bb','tl','cc','cc','hg','bb','bb'];
  const COUPLE_NAMES = ['Hà Vy & Đức Anh','Thanh Trúc & Gia Huy','Bích Ngọc & Minh Khôi','Khánh An & Hoàng Nam','Bảo Ngọc & Nhật Minh'];
  const COUPLE_PREFS = ['tl','tl','cc','bb','hg'];

  const PODIUM_COSTS = [0, 80, 180, 320];
  const BOOTH_COSTS  = [0, 80, 160, 260];
  const SHOP_LEVELS = [
    { lv: 1, name: 'Tiệm Của Bà', cost: 0,   desc: 'Cửa tiệm cũ, còn chờ những cuộc hẹn mới' },
    { lv: 2, name: 'Tiệm Ấm Sáng', cost: 90,  desc: 'Sửa tường, vá sàn, đón khách trong căn phòng sáng hơn' },
    { lv: 3, name: 'Tiệm Mùa Hoa', cost: 220, desc: 'Thêm đèn dây, bàn trà & sofa (+25% kiên nhẫn)' },
    { lv: 4, name: 'Nhà May Mây Hồng', cost: 420, desc: 'Đèn chùm pha lê, bục viền vàng (+25% Xu)' }
  ];

  // State
  const state = {
    introSeen: false,
    day: 1,
    coins: 120,
    hearts: 0,
    trophies: 0,
    rankPoints: 100,
    shopLevel: 1,
    unlockedPodiums: 1,
    unlockedBooths: 1,
    hiredStaff: { st4: 1 }, // st4 (Mây Hồng) free at start
    podiumModels: ['st4', null, null, null],
    unlockedItems: ['h0', 'd0', 't0', 's0', 'v0'],
    modelOutfits: {
      st4: { hair: 'h0', dress: 'd0', top: 't0', skirt: 's0', veil: 'v0' }
    },
    customModelNames: {},
    muted: false,

    // Management update v5
    shiftStatus: 'ready',
    manualPaused: false,
    tutorialComplete: false,
    tutorialActive: false,
    tutorialStep: 'consult',
    matchedToday: 0,
    lostToday: 0,
    dayUpgrades: 0,
    missionDay: 1,
    missionClaimed: [],
    catwalkRewardDay: -1,
    catwalkPending: null,

    // Bridal design update v6
    bridalAlbum: [],
    unlockedStories: [],
    fashionHelpSeen: false,
    // Across days and reloads, the first of each four visits asks for a fitting.
    consultationCycle: 0,

    // Shift runtime
    running: false,
    timeLeft: 90,
    dayQuota: 4,
    spawnedToday: 0,
    servedToday: 0,
    coinsToday: 0,
    heartsToday: 0,
    spawnTimer: 1.5,
    owner: { x: 0.38, y: 0.25, tx: 0.38, ty: 0.25, task: null, targetCustId: null },
    customers: [],
    floats: [],
    sparkles: [],
    nextCustId: 1,

    // UI selection
    duModelId: 'st4',
    duTab: 'dress',
    staffTab: 'cashier',
    catwalkRunning: false,
    catwalkTime: 0
  };

  const DEFAULT_STATE = JSON.parse(JSON.stringify(state));

  // One authoritative shift state. Opening a screen never starts a new shift.
  const PAUSE_PANELS = ['overlayLogin', 'overlayIntro', 'overlayExterior', 'overlayDayEnd',
    'modalDressUp', 'modalStaff', 'modalDecor', 'modalCatwalk', 'modalRank',
    'modalMissions', 'modalHelp', 'modalPause', 'modalImport', 'modalBrideOrder', 'modalAlbum', 'modalStoryReader'];
  let storageAvailable = true;
  let protectedSaveKey = null;
  let pendingImport = null;
  let autosaveElapsed = 0;

  function isPanelOpen(id) {
    const el = document.getElementById(id);
    return !!el && !el.classList.contains('hidden');
  }
  function isSimulationPaused() {
    return state.shiftStatus !== 'active' || state.manualPaused || document.hidden ||
      PAUSE_PANELS.some(isPanelOpen);
  }
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && el.textContent !== String(text)) el.textContent = String(text);
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    }[c]));
  }
  function hideAllPanels() {
    PAUSE_PANELS.forEach(id => document.getElementById(id)?.classList.add('hidden'));
    state.manualPaused = false;
    state.catwalkRunning = false;
  }
  function closePanel(id) {
    document.getElementById(id).classList.add('hidden');
    if (state.shiftStatus === 'ended' && !isPanelOpen('overlayLogin')) showDaySummary();
    updateHUD();
  }
  function openDecor() {
    document.getElementById('overlayDayEnd').classList.add('hidden');
    document.getElementById('modalDecor').classList.remove('hidden');
    renderDecorModal();
    updateHUD();
  }
  function getMissions() {
    return [
      {id:'serve', label:'Phục vụ ' + Math.min(3, state.dayQuota) + ' khách thành công',
        value:state.servedToday, target:Math.min(3, state.dayQuota), reward:40},
      {id:'match', label:'Hoàn thành 1 đơn đúng phong cách khách thích',
        value:state.matchedToday, target:1, reward:30},
      {id:'upgrade', label:state.day === 1 ? 'Mua 1 nâng cấp cho cửa tiệm' : 'Tham gia catwalk hôm nay',
        value:state.day === 1 ? state.dayUpgrades : Number(state.catwalkRewardDay === state.day),
        target:1, reward:30}
    ];
  }
  function claimMission(id) {
    const mission = getMissions().find(x => x.id === id);
    if (!mission || mission.value < mission.target || state.missionClaimed.includes(id)) return false;
    state.missionClaimed.push(id);
    state.coins += mission.reward;
    state.coinsToday += mission.reward;
    saveGame();
    renderMissions();
    updateHUD();
    sfxCoin();
    showToast('Hoàn thành mục tiêu! +' + mission.reward + ' Xu');
    return true;
  }
  function renderMissions() {
    const list = document.getElementById('missionList');
    if (!list) return;
    list.innerHTML = '';
    setText('missionTitle', 'Mục tiêu Ngày ' + state.day);
    getMissions().forEach(mission => {
      const claimed = state.missionClaimed.includes(mission.id);
      const done = mission.value >= mission.target;
      const row = document.createElement('div');
      row.className = 'management-goal';
      const info = document.createElement('div');
      const label = document.createElement('strong');
      label.textContent = mission.label;
      const progress = document.createElement('span');
      progress.textContent = Math.min(mission.value, mission.target) + '/' + mission.target +
        ' · Thưởng ' + mission.reward + ' Xu';
      info.append(label, progress);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lace-btn ' + (done && !claimed ? 'primary ' : '') + 'goal-claim';
      button.textContent = claimed ? 'Đã nhận ✓' : done ? 'Nhận thưởng' : 'Đang làm';
      button.disabled = claimed || !done;
      button.addEventListener('click', () => claimMission(mission.id));
      row.append(info, button);
      list.appendChild(row);
    });
  }
  function onManagementEvent(type, detail) {
    if (type === 'upgrade') {
      state.dayUpgrades++;
      if (state.tutorialActive && state.tutorialStep === 'upgrade') finishTutorial();
    }
    if (state.tutorialActive && type === 'consult') state.tutorialStep = 'pay';
    if (state.tutorialActive && type === 'checkout') {
      if (state.dayUpgrades > 0) finishTutorial();
      else state.tutorialStep = 'upgrade';
    }
    if (type === 'consult' || type === 'checkout' || type === 'upgrade') saveGame();
    if (isPanelOpen('modalMissions')) renderMissions();
    updateHUD();
  }
  function finishTutorial() {
    state.tutorialComplete = true;
    state.tutorialActive = false;
    state.tutorialStep = 'done';
    state.spawnTimer = 2.5;
    saveGame();
    showToast('Bạn đã sẵn sàng! Tiếp tục phục vụ và hoàn thành mục tiêu nhé.');
  }
  function serveNext(kind) {
    if (!state.running || isSimulationPaused()) return;
    const phase = kind === 'pay' ? 'waitPay' : 'waitConsult';
    const customer = state.customers.filter(c => c.phase === phase)
      .sort((a,b) => (a.queueOrder || a.id) - (b.queueOrder || b.id))[0];
    if (!customer) return;
    if (kind !== 'pay') { openBrideOrder(customer); sfxClick(); return; }
    state.owner.tx = customer.x;
    state.owner.ty = kind === 'pay' ? 0.24 : customer.y;
    state.owner.task = kind;
    state.owner.targetCustId = customer.id;
    sfxClick();
  }
  function updateManagementHUD() {
    const active = state.shiftStatus === 'active';
    const paused = active && isSimulationPaused();
    const indicator = document.getElementById('pauseIndicator');
    indicator.classList.toggle('hidden', !paused);
    setText('pauseIndicator', '⏸ Ca đang tạm dừng');
    const missions = getMissions();
    const finished = missions.filter(m => m.value >= m.target).length;
    const unclaimed = missions.filter(m => m.value >= m.target && !state.missionClaimed.includes(m.id)).length;
    setText('btnMissions', '🎯 ' + finished + '/3 mục tiêu' + (unclaimed ? ' · Có thưởng!' : ''));
    setText('btnAlbum', '📖 Album' + (state.bridalAlbum.length ? ' · ' + state.bridalAlbum.length : ''));
    document.getElementById('btnPause').disabled = !active;
    document.getElementById('serviceBar').classList.toggle('hidden', !active);
    const consult = state.customers.filter(c => c.phase === 'waitConsult').length;
    const pay = state.customers.filter(c => c.phase === 'waitPay').length;
    setText('btnServeConsult', '💬 Tư vấn' + (consult ? ' (' + consult + ')' : ''));
    setText('btnServePay', '🪙 Thu tiền' + (pay ? ' (' + pay + ')' : ''));
    document.getElementById('btnServeConsult').disabled = !consult || paused;
    document.getElementById('btnServePay').disabled = !pay || paused;
    const card = document.getElementById('tutorialCard');
    card.classList.toggle('hidden', !state.tutorialActive || !active || paused);
    if (state.tutorialActive) {
      let title, text, action, enabled;
      if (state.tutorialStep === 'consult') {
        title = '1/3 · Đón vị khách đầu tiên';
        text = consult ? 'Bấm Tư vấn, đọc yêu cầu rồi duyệt bộ váy trước khi mời khách thử.'
          : 'Khách đang ngắm váy. Chờ một chút để nghe lời nhờ tư vấn nhé.';
        action = consult ? '💬 Tư vấn khách' : 'Đang đón khách…';
        enabled = !!consult;
      } else if (state.tutorialStep === 'pay') {
        title = '2/3 · Hoàn thành đơn hàng';
        text = pay ? 'Khách đã thử xong. Chạm khách ở quầy hoặc bấm Thu tiền.'
          : 'Khách đang thử váy. Mỗi phòng chỉ phục vụ một khách trong một lượt.';
        action = pay ? '🪙 Thu tiền' : 'Khách đang thử váy…';
        enabled = !!pay;
      } else {
        title = '3/3 · Nâng cấp cửa tiệm';
        text = 'Dùng Xu vừa kiếm được để sửa tiệm hoặc mở phòng thử trong Trang trí.';
        action = '🛋️ Chọn nâng cấp đầu tiên';
        enabled = true;
      }
      setText('tutorialTitle', title);
      setText('tutorialText', text);
      setText('btnTutorialAction', action);
      document.getElementById('btnTutorialAction').disabled = !enabled;
    }
  }
  function drawManagementOverlay(w, h) {
    BOOTH_POS.forEach((booth, index) => {
      const open = index < state.unlockedBooths;
      const customer = open ? getBoothOccupant(index) : null;
      const text = !open ? '🔒 ' + BOOTH_COSTS[index] : customer ? 'Đang thử' : 'Trống';
      const x = booth.x * w;
      rrect(sCtx, x - 22, h * 0.19 + 13, 44, 18, 6);
      sCtx.fillStyle = !open ? '#F2E3DA' : customer ? '#FFF1D1' : '#E7F4E9';
      sCtx.fill();
      sCtx.strokeStyle = customer ? '#B67A29' : '#7B9C80';
      sCtx.lineWidth = 1;
      sCtx.stroke();
      sCtx.fillStyle = '#4A2C2A';
      sCtx.font = '700 9px "Times New Roman", "Liberation Serif", serif';
      sCtx.textAlign = 'center';
      sCtx.fillText(text, x, h * 0.19 + 25);
    });
    state.customers.forEach(c => {
      if (!['waitConsult','waitBooth','waitPay'].includes(c.phase)) return;
      const x = c.x * w, y = c.y * h;
      const ratio = Math.max(0, Math.min(1, c.patience / (c.maxPatience || 1)));
      sCtx.fillStyle = '#F5D8DE';
      sCtx.fillRect(x - 19, y + 9, 38, 4);
      sCtx.fillStyle = ratio > 0.5 ? '#5C9D76' : ratio > 0.25 ? '#DDA63E' : '#D74F68';
      sCtx.fillRect(x - 19, y + 9, 38 * ratio, 4);
      if (state.tutorialActive && (c.phase === 'waitConsult' || c.phase === 'waitPay')) {
        sCtx.beginPath();
        sCtx.ellipse(x, y - 32, 31, 48, 0, 0, Math.PI * 2);
        sCtx.strokeStyle = '#D9941B';
        sCtx.lineWidth = 3;
        sCtx.stroke();
      }
    });
  }
  function showDaySummary() {
    setText('dayEndTitle', 'Hoàn thành Ngày ' + state.day + '!');
    setText('dayEndSub', 'Nâng cấp, nhận thưởng mục tiêu rồi mở ngày mới khi bạn sẵn sàng.');
    setText('dayEndServed', state.servedToday + '/' + state.spawnedToday);
    setText('dayEndCoins', '+' + state.coinsToday.toLocaleString('vi-VN'));
    setText('dayEndHearts', '+' + state.heartsToday);
    setText('dayEndLost', 'Khách chưa phục vụ xong: ' + state.lostToday);
    document.getElementById('overlayDayEnd').classList.remove('hidden');
  }
  function advanceDay() {
    if (state.shiftStatus !== 'ended') return false;
    state.day++;
    state.shiftStatus = 'ready';
    state.running = false;
    startDay();
    return true;
  }
  function enterShop() {
    document.getElementById('overlayExterior').classList.add('hidden');
    if (state.shiftStatus === 'ready') startDay();
    else if (state.shiftStatus === 'ended') showDaySummary();
    else state.running = true;
    updateHUD();
  }
  function exportProgress() {
    const data = window.MayHongProgress.exportData(state);
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'may-hong-ban-luu-ngay-' + state.day + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Đã xuất đầy đủ tiến trình, trang phục và nhân viên.');
  }
  async function prepareImport(file) {
    if (!file) return;
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('Tệp quá lớn. Chọn bản lưu JSON dưới 2 MB.');
      const parsed = window.MayHongProgress.parse(await file.text());
      pendingImport = parsed;
      const incoming = parsed.state;
      setText('importSummary', 'Ngày ' + incoming.day + ' · ' + incoming.coins.toLocaleString('vi-VN') +
        ' Xu · Tiệm cấp ' + incoming.shopLevel + ' · ' + Object.keys(incoming.hiredStaff).length + ' nhân viên');
      setText('importWarning', (parsed.legacy
        ? 'Bản lưu cũ: các mục chưa từng được xuất sẽ dùng giá trị khởi đầu. '
        : 'Tiến trình của hồ sơ đang mở sẽ được thay bằng bản lưu này. Một bản dự phòng được giữ trên thiết bị. ') +
        parsed.warnings.join(' '));
      document.getElementById('modalImport').classList.remove('hidden');
    } catch (error) {
      pendingImport = null;
      showToast('Không thể đọc bản lưu: ' + error.message);
    }
  }
  function confirmImport() {
    if (!pendingImport) return;
    const incoming = pendingImport.state;
    try { localStorage.setItem(getSaveKey() + '_before_import', JSON.stringify(window.MayHongProgress.snapshot(state))); } catch (e) {}
    resetStateDefaults();
    Object.assign(state, incoming);
    state.customers.forEach(ensureCustomerRequest);
    pendingImport = null;
    hideAllPanels();
    saveGame();
    showExteriorScreen();
    updateHUD();
    showToast(storageAvailable ? 'Đã khôi phục bản lưu. Nhấn vào tiệm để tiếp tục.' :
      'Đã mở bản lưu; trình duyệt chưa cho phép lưu trên thiết bị.');
  }
  function bindManagementButtons() {
    document.getElementById('btnServeConsult').addEventListener('click', () => serveNext('consult'));
    document.getElementById('btnServePay').addEventListener('click', () => serveNext('pay'));
    document.getElementById('btnTutorialAction').addEventListener('click', () => {
      if (state.tutorialStep === 'upgrade') openDecor();
      else serveNext(state.tutorialStep === 'pay' ? 'pay' : 'consult');
    });
    document.getElementById('btnSkipTutorial').addEventListener('click', () => { finishTutorial(); updateHUD(); });
    ['btnMissions','btnEndMissions'].forEach(id => document.getElementById(id).addEventListener('click', () => {
      document.getElementById('overlayDayEnd').classList.add('hidden');
      renderMissions();
      document.getElementById('modalMissions').classList.remove('hidden');
    }));
    document.getElementById('btnCloseMissions').addEventListener('click', () => closePanel('modalMissions'));
    document.getElementById('btnHelp').addEventListener('click', () => document.getElementById('modalHelp').classList.remove('hidden'));
    document.getElementById('btnCloseHelp').addEventListener('click', () => closePanel('modalHelp'));
    document.getElementById('btnPause').addEventListener('click', () => {
      if (state.shiftStatus !== 'active') return;
      state.manualPaused = true;
      document.getElementById('modalPause').classList.remove('hidden');
      saveGame();
      updateHUD();
    });
    document.getElementById('btnResume').addEventListener('click', () => {
      state.manualPaused = false;
      document.getElementById('modalPause').classList.add('hidden');
      updateHUD();
    });
    document.getElementById('btnImportJson').addEventListener('click', () => document.getElementById('importFile').click());
    document.getElementById('importFile').addEventListener('change', e => {
      prepareImport(e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('btnCancelImport').addEventListener('click', () => {
      pendingImport = null;
      document.getElementById('modalImport').classList.add('hidden');
    });
    document.getElementById('btnConfirmImport').addEventListener('click', confirmImport);
    document.addEventListener('visibilitychange', () => {
      lastT = 0;
      if (document.hidden && state.introSeen && !isPanelOpen('overlayLogin')) saveGame();
    });
    window.addEventListener('pagehide', () => {
      if (state.introSeen && !isPanelOpen('overlayLogin')) saveGame();
    });
  }


  function getStaffName(s) {
    if (!s) return '';
    return (state.customModelNames && state.customModelNames[s.id]) ? state.customModelNames[s.id] : s.name;
  }


  function resetStateDefaults() {
    Object.assign(state, JSON.parse(JSON.stringify(DEFAULT_STATE)));
    brideOrderId = null;
    fashionDraft = null;
    introReturnTo = null;
    storyReaderId = null;
    storyReaderPage = 0;
    autosaveElapsed = 0;
    pendingImport = null;
    protectedSaveKey = null;
  }
  function loadSave() {
    resetStateDefaults();
    let raw = null;
    try {
      raw = localStorage.getItem(getSaveKey());
      if (!raw) return;
      const parsed = window.MayHongProgress.parse(raw);
      Object.assign(state, parsed.state);
      state.customers.forEach(ensureCustomerRequest);
      if (parsed.legacy && !localStorage.getItem(getSaveKey() + '_v4_backup')) {
        localStorage.setItem(getSaveKey() + '_v4_backup', raw);
      }
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
      if (raw) {
        // Preserve unrecognized/corrupt saves; never overwrite them by starting a fresh tutorial.
        protectedSaveKey = getSaveKey();
        try { localStorage.setItem(getSaveKey() + '_unreadable_backup', raw); } catch (e) {}
      }
      showToast('Chưa đọc được bản lưu. Dữ liệu cũ được giữ nguyên; hãy nhập bản lưu hoặc chọn Chơi lại.');
    }
  }
  function saveGame() {
    if (protectedSaveKey === getSaveKey()) {
      storageAvailable = false;
      setText('rankSaveStatus', 'Bản lưu cũ chưa đọc được và được giữ nguyên. Nhập bản lưu hoặc chọn Chơi lại để tiếp tục lưu.');
      return false;
    }
    try {
      localStorage.setItem(getSaveKey(), JSON.stringify(window.MayHongProgress.snapshot(state)));
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
    }
    setText('rankSaveStatus', storageAvailable
      ? 'Tự lưu trên trình duyệt này · Xuất bản lưu để chuyển thiết bị.'
      : 'Trình duyệt đang chặn lưu dữ liệu. Hãy xuất bản lưu trước khi đóng game.');
    return storageAvailable;
  }


  // Web Audio SFX
  let audioCtx = null;
  function tone(freq, dur, type, vol, delay) {
    if (state.muted) return;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const t = audioCtx.currentTime + (delay || 0);
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t); o.stop(t + dur);
  }
  function sfxClick() { tone(640, 0.06, 'triangle', 0.05); }
  function sfxBell()  { tone(880, 0.12, 'sine', 0.05, 0); tone(1174, 0.18, 'sine', 0.05, 0.09); }
  function sfxCoin()  { tone(987, 0.09, 'sine', 0.06, 0); tone(1318, 0.16, 'sine', 0.06, 0.07); }
  function sfxWin()   { [523,659,784,1046,1318].forEach((f,i) => tone(f, 0.15, 'triangle', 0.05, i*0.06)); }

  // Toast
  const toastEl = document.getElementById('toast');
  let toastTid = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTid);
    toastTid = setTimeout(() => toastEl.classList.add('hidden'), 2200);
  }

  function getModelOutfit(modelId) {
    if (!state.modelOutfits[modelId]) {
      state.modelOutfits[modelId] = { hair: 'h0', dress: 'd0', top: 't0', skirt: 's0', veil: 'v0' };
    }
    return state.modelOutfits[modelId];
  }

  function evaluateOutfit(outfit) {
    const normalized = window.MayHongFashion.normalizeOutfit(outfit || {});
    const item = WARDROBE.dress.find(d => d.id === normalized.dress) || WARDROBE.dress[0];
    const style = STYLES[item.style];
    const hair = WARDROBE.hair.find(h => h.id === normalized.hair) || WARDROBE.hair[0];
    const veil = WARDROBE.veil.find(v => v.id === normalized.veil) || WARDROBE.veil[0];
    const fullSet = hair.style === item.style && veil.style === item.style;
    return {mode:'full',styleId:item.style,style,isFullSet:fullSet,isMixedCustom:!fullSet,
      basePay:window.MayHongFashion.quote(normalized)};
  }

  function customerIdentity(c) {
    const kind = c && c.isCouple ? 'couple' : 'solo';
    const max = kind === 'couple' ? 4 : 9;
    const index = Number.isInteger(c && c.spriteIdx) ? Math.min(max, Math.max(0,c.spriteIdx)) : 0;
    return {kind,index};
  }
  function albumIdentity(entry) {
    const kind = entry.isCouple ? 'couple' : 'solo';
    if (entry.identity && entry.identity.kind === kind && Number.isInteger(entry.identity.index)) {
      return {kind,index:Math.min(kind==='couple'?4:9,Math.max(0,entry.identity.index))};
    }
    const names = kind === 'couple' ? COUPLE_NAMES : SOLO_NAMES;
    return {kind,index:Math.max(0,names.indexOf(entry.customerName))};
  }
  function drawLayeredModel(ctx, cx, bottomY, totalH, modelId, outfit, identity) {
    return window.MayHongPreview.draw(ctx, {x:cx-totalH/3,y:bottomY-totalH,
      width:totalH*2/3,height:totalH,outfit,icons:ICON_IMGS,images:IMGS,modelId,identity,
      level:state.hiredStaff[modelId] || 1,showPodium:false});
  }
  function refreshCharacterPreviews() {
    if (!characterPreviewsReady || !window.MayHongPreview) return;
    if (isPanelOpen('modalDressUp')) renderDressUp();
    if (isPanelOpen('modalBrideOrder')) {
      const c = state.customers.find(person => person.id === brideOrderId);
      if (c) {
        const best = bestDisplayedLook(c);
        drawFashionPreview('brideOrderCanvas',best.outfit,best.modelId,230,customerIdentity(c));
      }
    }
    if (isPanelOpen('modalAlbum')) renderAlbum();
  }

  // Exact Aspect-Ratio Sprite Helpers (NEVER stretches or distorts chibi proportions!)
  function drawGridSprite(ctx, img, cols, rows, idx, dx, dy, targetH, _unused, flipX) {
    if (!img || !img.complete || !img.naturalWidth) return false;
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const sw = img.naturalWidth / cols;
    const sh = img.naturalHeight / rows;
    const dh = targetH;
    const dw = dh * (sw / sh);
    ctx.save();
    ctx.translate(dx, dy);
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(img, col * sw, row * sh, sw, sh, -dw / 2, -dh, dw, dh);
    ctx.restore();
    return true;
  }

  function drawCoupleSprite(ctx, img, idx, dx, dy, targetH) {
    if (!img || !img.complete || !img.naturalWidth) return false;
    const W = img.naturalWidth, H = img.naturalHeight;
    const boxes = [
      [0.01, 0.02, 0.32, 0.47],
      [0.34, 0.02, 0.32, 0.47],
      [0.67, 0.02, 0.32, 0.47],
      [0.01, 0.51, 0.38, 0.47],
      [0.61, 0.51, 0.38, 0.47]
    ];
    const b = boxes[idx % 5];
    const sw = b[2] * W, sh = b[3] * H;
    const dh = targetH;
    const dw = dh * (sw / sh);
    ctx.drawImage(img, b[0]*W, b[1]*H, sw, sh, dx - dw/2, dy - dh, dw, dh);
    return true;
  }

  // HUD Updates

  function updateHUD() {
    setText('hudDay', 'Ngày ' + state.day);
    const remaining = Math.ceil(Math.max(0, state.timeLeft));
    setText('hudTimer', String(Math.floor(remaining/60)).padStart(2,'0') + ':' + String(remaining%60).padStart(2,'0'));
    setText('hudCoins', state.coins.toLocaleString('vi-VN'));
    setText('hudHearts', state.hearts.toLocaleString('vi-VN'));
    setText('hudTrophies', state.trophies);
    setText('btnMute', state.muted ? '🔇' : '🔊');
    const level = SHOP_LEVELS[state.shopLevel - 1];
    setText('hudShopStatus', (state.shopLevel === 1 ? '🏚️ ' : state.shopLevel === 4 ? '👑 ' : '🌸 ') +
      'Cấp ' + state.shopLevel + ': ' + level.name);
    setText('hudVisitorCount', 'Khách ' + state.spawnedToday + '/' + state.dayQuota + ' · Xong ' + state.servedToday);
    updateManagementHUD();
  }


  // v8 storybook: source rectangles isolate each chibi illustration from page lettering.
  let introIdx = 0;
  let introReturnTo = null;
  let storyReaderId = null;
  let storyReaderPage = 0;
  const storyImageCache = Object.create(null);

  function storyChapter(id) {
    return window.MayHongStory.chapters.find(chapter => chapter.id === id) || null;
  }
  function storyImage(src) {
    if (!storyImageCache[src]) {
      const img = new Image();
      storyImageCache[src] = img;
      img.decoding = 'async';
      img.addEventListener('load', () => {
        img._storyFailed = false;
        refreshStoryArt();
      });
      img.addEventListener('error', () => {
        img._storyFailed = true;
        refreshStoryArt();
      });
      img.src = src;
    }
    return storyImageCache[src];
  }
  function drawStoryScene(canvas, scene) {
    if (typeof canvas === 'string') canvas = document.getElementById(canvas);
    if (!canvas || !scene) return false;
    canvas._storyScene = scene;
    canvas.dataset.storyArt = scene.id || scene.image;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',scene.alt || scene.title || 'Minh họa Mây Hồng');
    const img = storyImage(scene.image);
    const imageSize = Array.isArray(scene.imageSize) ? scene.imageSize : [900,600];
    const imageWidth = img.naturalWidth || imageSize[0] || 900;
    const imageHeight = img.naturalHeight || imageSize[1] || 600;
    const rect = scene.sourceRect;
    let sx, sy, sw, sh;
    if (Array.isArray(rect) && rect.length === 4 && rect.every(Number.isFinite) &&
        rect[0] >= 0 && rect[1] >= 0 && rect[2] > 0 && rect[3] > 0 &&
        rect[0]+rect[2] <= 1+1e-9 && rect[1]+rect[3] <= 1+1e-9) {
      sx = rect[0]*imageWidth;
      sy = rect[1]*imageHeight;
      sw = Math.min(rect[2],1-rect[0])*imageWidth;
      sh = Math.min(rect[3],1-rect[1])*imageHeight;
    } else {
      // Older text-only/grid story definitions can still be rendered safely.
      const columns = Math.max(1,Math.floor(scene.columns || 1));
      const rows = Math.max(1,Math.floor(scene.rows || 1));
      const frame = Math.max(0,Math.min(columns*rows-1,Math.floor(scene.frame || 0)));
      sw = imageWidth/columns;
      sh = imageHeight/rows;
      sx = (frame%columns)*sw;
      sy = Math.floor(frame/columns)*sh;
    }
    // The intrinsic dimensions and CSS use the same ratio: no cropped faces or stretched art.
    canvas.width = 900;
    canvas.height = Math.max(1,Math.round(900*sh/sw));
    canvas.style.setProperty('--story-aspect', sw + ' / ' + sh);
    canvas.style.aspectRatio = sw + ' / ' + sh;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#f4eadd';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    if (!img.complete || !img.naturalWidth || !img.naturalHeight) {
      canvas.dataset.storyLoad = img._storyFailed ? 'unavailable' : 'loading';
      ctx.fillStyle = '#805e54';
      ctx.font = '26px "Times New Roman", "Liberation Serif", serif';
      ctx.textAlign = 'center';
      ctx.fillText(img._storyFailed ? 'Ảnh chưa tải được. Bạn vẫn có thể đọc truyện.' : 'Đang mở tranh minh họa…',canvas.width/2,canvas.height/2);
      return false;
    }
    canvas.dataset.storyLoad = 'ready';
    ctx.drawImage(img,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
    return true;
  }
  function refreshStoryArt() {
    document.querySelectorAll('canvas[data-story-art]').forEach(canvas => {
      if (canvas._storyScene) drawStoryScene(canvas,canvas._storyScene);
    });
  }
  function storyParagraphs(id, text) {
    const box = document.getElementById(id);
    box.innerHTML = '';
    String(text || '').split(/\n\s*\n/).forEach(paragraph => {
      if (!paragraph.trim()) return;
      const p = document.createElement('p');
      p.className = 'story-paragraph';
      p.textContent = paragraph.trim();
      box.appendChild(p);
    });
  }
  function renderIntro(resetScroll = true) {
    introIdx = Math.max(0,Math.min(INTRO_STEPS.length-1,introIdx));
    const step = INTRO_STEPS[introIdx];
    setText('introBookTitle',window.MayHongStory.title);
    setText('introSceneTitle',step.title);
    setText('introSpeaker',step.speaker);
    setText('introStepLabel','Lời mở đầu · ' + (introIdx+1) + '/' + INTRO_STEPS.length);
    setText('introReadingProgress','Cảnh ' + (introIdx+1) + ' trong ' + INTRO_STEPS.length);
    setText('btnIntroNext',introIdx===INTRO_STEPS.length-1 ? (introReturnTo ? 'Trở lại tiệm' : 'Đón vị khách đầu tiên') : 'Trang tiếp');
    setText('btnSkipIntro',state.introSeen ? 'Đóng ✕' : 'Đọc sau');
    document.getElementById('btnIntroPrev').disabled = introIdx===0;
    storyParagraphs('introText',step.text);
    drawStoryScene('introPanelCanvas',step);
    if (resetScroll) document.getElementById('introScroll').scrollTop=0;
  }
  function openIntroStory(returnTo) {
    introReturnTo = returnTo && document.getElementById(returnTo) ? returnTo : null;
    if (introReturnTo) document.getElementById(introReturnTo).classList.add('hidden');
    introIdx=0;
    document.getElementById('overlayIntro').classList.remove('hidden');
    renderIntro();
    updateHUD();
    document.getElementById('btnIntroNext').focus({preventScroll:true});
    return true;
  }
  function moveIntroPage(direction) {
    if (!isPanelOpen('overlayIntro')) return false;
    const next = Math.max(0,Math.min(INTRO_STEPS.length-1,introIdx+direction));
    if (next===introIdx) return false;
    introIdx=next;
    renderIntro();
    return true;
  }
  function showExteriorScreen() {
    const lvObj=SHOP_LEVELS[state.shopLevel-1];
    setText('extCapacityBadge','Bục ' + state.unlockedPodiums + '/4 · ' + lvObj.name);
    setText('btnEnterShop',state.shiftStatus==='active' ? 'Tiếp tục ca đang chơi' : state.shiftStatus==='ended' ? 'Xem tổng kết hôm nay' : 'Mở cửa · Ngày ' + state.day);
    document.getElementById('overlayExterior').classList.remove('hidden');
    updateHUD();
  }
  function finishIntro() {
    state.introSeen=true;
    saveGame();
    document.getElementById('overlayIntro').classList.add('hidden');
    const returnTo=introReturnTo;
    introReturnTo=null;
    if (returnTo && document.getElementById(returnTo)) {
      document.getElementById(returnTo).classList.remove('hidden');
      if (returnTo==='modalAlbum') renderAlbum();
      updateHUD();
    } else showExteriorScreen();
  }
  function openStoryChapter(id) {
    const chapter=storyChapter(id);
    if (!chapter || !state.unlockedStories.includes(id)) return false;
    storyReaderId=id;
    storyReaderPage=0;
    document.getElementById('modalAlbum').classList.add('hidden');
    document.getElementById('modalStoryReader').classList.remove('hidden');
    renderStoryReader();
    updateHUD();
    document.getElementById('btnCloseStoryReader').focus({preventScroll:true});
    return true;
  }
  function renderStoryReader(resetScroll=true) {
    const chapter=storyChapter(storyReaderId);
    if (!chapter) return false;
    storyReaderPage=Math.max(0,Math.min(chapter.scenes.length-1,storyReaderPage));
    const scene=chapter.scenes[storyReaderPage];
    setText('storyChapterTitle',chapter.title);
    setText('storyChapterSubtitle',chapter.subtitle);
    setText('storySceneTitle',scene.title);
    setText('storySpeaker',scene.speaker);
    setText('storyPageLabel','Chương ' + (window.MayHongStory.chapters.indexOf(chapter)+1) + ' · ' + (storyReaderPage+1) + '/' + chapter.scenes.length);
    setText('storyReadingProgress','Cảnh ' + (storyReaderPage+1) + ' trong ' + chapter.scenes.length);
    setText('btnStoryNext',storyReaderPage===chapter.scenes.length-1 ? 'Về nhật ký' : 'Trang tiếp');
    document.getElementById('btnStoryPrev').disabled=storyReaderPage===0;
    storyParagraphs('storyText',scene.text);
    drawStoryScene('storySceneCanvas',scene);
    if (resetScroll) document.getElementById('storyReaderScroll').scrollTop=0;
    return true;
  }
  function moveStoryPage(direction) {
    if (!isPanelOpen('modalStoryReader')) return false;
    const chapter=storyChapter(storyReaderId);
    if (!chapter) return false;
    const next=Math.max(0,Math.min(chapter.scenes.length-1,storyReaderPage+direction));
    if (next===storyReaderPage) return false;
    storyReaderPage=next;
    return renderStoryReader();
  }
  function closeStoryReader() {
    document.getElementById('modalStoryReader').classList.add('hidden');
    const closedId=storyReaderId;
    storyReaderId=null;
    storyReaderPage=0;
    albumTab='stories';
    document.getElementById('modalAlbum').classList.remove('hidden');
    renderAlbum();
    updateHUD();
    document.querySelector('[data-read-story="' + closedId + '"]')?.focus({preventScroll:true});
  }
  function renderStoryShelf(stories) {
    stories.innerHTML='';
    const prologue=document.createElement('article');
    prologue.className='story-shelf-card story-prologue-card';
    const pLabel=document.createElement('span');pLabel.className='story-eyebrow';pLabel.textContent='Lời mở đầu · Đọc miễn phí';
    const pTitle=document.createElement('h3');pTitle.textContent=window.MayHongStory.title;
    const pText=document.createElement('p');pText.textContent=window.MayHongStory.subtitle;
    const pButton=document.createElement('button');pButton.type='button';pButton.className='lace-btn';pButton.textContent='Đọc lời mở đầu';
    pButton.dataset.readPrologue='true';
    pButton.addEventListener('click',()=>openIntroStory('modalAlbum'));
    prologue.append(pLabel,pTitle,pText,pButton);
    stories.appendChild(prologue);
    FASHION_STORIES.forEach((rule,index)=>{
      const chapter=storyChapter(rule.id);
      if (!chapter) return;
      const unlocked=state.unlockedStories.includes(rule.id);
      const article=document.createElement('article');article.className='story-shelf-card' + (unlocked ? ' is-unlocked' : '');
      const canvas=document.createElement('canvas');canvas.className='story-shelf-art';
      const info=document.createElement('div');info.className='story-shelf-info';
      const label=document.createElement('span');label.className='story-eyebrow';label.textContent='Chương ' + (index+1) + ' · ' + chapter.scenes.length + ' cảnh';
      const title=document.createElement('h3');title.textContent=chapter.title;
      const summary=document.createElement('p');summary.textContent=chapter.summary;
      const requirement=document.createElement('p');requirement.className='story-unlock-note';
      requirement.textContent=unlocked ? 'Đã mở · Có thể đọc lại bất cứ lúc nào' : rule.hint + ' · ' + rule.cost + ' tim';
      const button=document.createElement('button');button.type='button';button.className='lace-btn ' + (unlocked ? '' : 'primary');
      if (unlocked) {
        button.textContent='Đọc chương này';button.dataset.readStory=rule.id;
        button.addEventListener('click',()=>openStoryChapter(rule.id));
      } else {
        button.textContent=!storyRequirement(rule) ? 'Cần thêm kỷ niệm' : state.hearts<rule.cost ? 'Cần ' + rule.cost + ' tim' : 'Mở & đọc · ' + rule.cost + ' tim';
        button.disabled=!storyRequirement(rule) || state.hearts<rule.cost;
        button.dataset.storyId=rule.id;
        button.addEventListener('click',()=>{if(unlockStory(rule.id)) openStoryChapter(rule.id);});
      }
      info.append(label,title,summary,requirement,button);
      article.append(canvas,info);
      stories.appendChild(article);
      drawStoryScene(canvas,chapter.scenes[0]);
    });
  }
  function bindStoryButtons() {
    document.getElementById('btnIntroPrev').addEventListener('click',()=>{sfxClick();moveIntroPage(-1);});
    document.getElementById('btnReadPrologue').addEventListener('click',()=>openIntroStory('overlayExterior'));
    document.getElementById('btnCloseStoryReader').addEventListener('click',closeStoryReader);
    document.getElementById('btnStoryPrev').addEventListener('click',()=>{sfxClick();moveStoryPage(-1);});
    document.getElementById('btnStoryNext').addEventListener('click',()=>{
      const chapter=storyChapter(storyReaderId);
      if (!chapter) return;
      sfxClick();
      if (storyReaderPage===chapter.scenes.length-1) closeStoryReader();
      else moveStoryPage(1);
    });
    document.addEventListener('keydown',event=>{
      if (event.altKey || event.ctrlKey || event.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      const reader=isPanelOpen('modalStoryReader');
      const intro=isPanelOpen('overlayIntro');
      if (!reader && !intro) return;
      if (!['ArrowLeft','ArrowRight','Escape'].includes(event.key)) return;
      event.preventDefault();
      if (event.key==='Escape') { if(reader) closeStoryReader(); else finishIntro(); }
      else if(reader) moveStoryPage(event.key==='ArrowLeft' ? -1 : 1);
      else moveIntroPage(event.key==='ArrowLeft' ? -1 : 1);
    });
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('16px "Liberation Serif"'),document.fonts.load('700 16px "Liberation Serif"'),document.fonts.ready]).then(()=>{
        refreshStoryArt();
        if (isPanelOpen('modalDressUp')) renderDressUp();
        if (isPanelOpen('modalCatwalk')) drawCatwalk(state.catwalkRunning ? Math.min(1,state.catwalkTime/2.2) : 0);
      }).catch(()=>{});
    }
  }


  function startDay() {
    if (state.shiftStatus !== 'ready') return false;
    state.running = true;
    state.shiftStatus = 'active';
    state.manualPaused = false;
    state.timeLeft = 90;
    state.dayQuota = state.day === 1 ? 4 : Math.min(14, 4 + (state.day - 1) * 2);
    state.spawnedToday = 0;
    state.servedToday = 0;
    state.matchedToday = 0;
    state.lostToday = 0;
    state.coinsToday = 0;
    state.heartsToday = 0;
    state.dayUpgrades = 0;
    state.missionDay = state.day;
    state.missionClaimed = [];
    state.customers = [];
    state.floats = [];
    state.spawnTimer = 1.2;
    state.owner = {x:0.38,y:0.25,tx:0.38,ty:0.25,task:null,targetCustId:null};
    state.tutorialActive = state.day === 1 && !state.tutorialComplete;
    state.tutorialStep = state.tutorialActive ? 'consult' : 'done';
    document.getElementById('overlayDayEnd').classList.add('hidden');
    if (state.tutorialActive) spawnCustomer();
    saveGame();
    updateHUD();
    return true;
  }

  function endDay() {
    if (state.shiftStatus !== 'active') return false;
    state.running = false;
    state.shiftStatus = 'ended';
    state.manualPaused = false;
    state.timeLeft = Math.max(0, state.timeLeft);
    state.lostToday += state.customers.filter(c => !c.paid && !c.lost).length;
    state.customers = [];
    state.owner.task = null;
    state.owner.targetCustId = null;
    saveGame();
    showDaySummary();
    updateHUD();
    sfxWin();
    return true;
  }


  // Layout Coordinates (normalized 0..1 on vertical 9:16 canvas)
  const PODIUM_POS = [
    { x: 0.34, y: 0.61 },
    { x: 0.67, y: 0.61 },
    { x: 0.34, y: 0.83 },
    { x: 0.67, y: 0.83 }
  ];
  const BOOTH_POS = [
    { x: 0.57, y: 0.19 },
    { x: 0.69, y: 0.19 },
    { x: 0.81, y: 0.19 },
    { x: 0.93, y: 0.19 }
  ];

  // Management simulation v5: finite staff capacity, FIFO rooms and visible patience.
  function getStaffMetrics(id, level) {
    const ownedLevel = state.hiredStaff && state.hiredStaff[id] || 0;
    const lv = Math.max(0, Math.min(5, Math.floor(level === undefined ? ownedLevel : level) || 0));
    const effective = Math.max(1, lv);
    const step = effective - 1;
    const speed = 1 + step * 0.22;
    const role = id === 'st0' || id === 'st1' ? 'cashier' : id === 'st2' || id === 'st3' ? 'server' : 'model';
    const metrics = {
      id: id, level: lv, hired: lv > 0, role: role,
      paySeconds: 0, consultSeconds: 0, walkSpeed: 0.30,
      tipChance: 0, tipCoins: 0, heartBonus: 0,
      saleBonus: role === 'model' ? step * 0.05 : 0,
      coupleBonus: 0, catwalkBonus: role === 'model' ? step * 0.02 : 0,
      arrivalBonus: 0
    };
    if (id === 'st0') metrics.paySeconds = 1.8 / speed;
    if (id === 'st1') {
      metrics.paySeconds = 1.2 / speed;
      metrics.tipChance = 0.25 + step * 0.025;
      metrics.tipCoins = 20 + step * 5;
    }
    if (id === 'st2') {
      metrics.consultSeconds = 2.4 / speed;
      metrics.walkSpeed = 0.36 + step * 0.025;
    }
    if (id === 'st3') {
      metrics.consultSeconds = 1.8 / speed;
      metrics.walkSpeed = 0.33 + step * 0.02;
      metrics.heartBonus = 1;
    }
    if (id === 'st5') metrics.saleBonus += 0.15;
    if (id === 'st6') metrics.arrivalBonus = 0.15 + step * 0.03;
    if (id === 'st7') metrics.catwalkBonus += 0.10;
    if (id === 'st8') metrics.coupleBonus = 0.25;
    if (id === 'st9') metrics.saleBonus += 0.35;
    return metrics;
  }

  function staffMetricText(id, level) {
    const m = getStaffMetrics(id, Math.max(1, level || 1));
    const sec = n => n.toFixed(2).replace('.', ',') + ' giây/khách';
    if (m.role === 'cashier') {
      return 'Thu tiền: ' + sec(m.paySeconds) + (m.tipCoins ? ' · ' + Math.round(m.tipChance * 100) + '% nhận tip +' + m.tipCoins + ' Xu' : ' · 1 khách/lượt');
    }
    if (m.role === 'server') {
      return 'Tư vấn: ' + sec(m.consultSeconds) + ' · Dẫn khách +' + Math.round((m.walkSpeed / 0.30 - 1) * 100) + '%' + (m.heartBonus ? ' · +1 tim/đơn' : '');
    }
    let text = 'Xu bán váy +' + Math.round(m.saleBonus * 100) + '% · Điểm Người mẫu tăng theo cấp (tối đa 15)';
    if (m.coupleBonus) text += ' · Đơn cặp đôi +' + Math.round(m.coupleBonus * 100) + '%';
    if (m.arrivalBonus) text += ' · Đứng bục: khách đến nhanh +' + Math.round(m.arrivalBonus * 100) + '%';
    return text;
  }

  function getModelSaleMultiplier(modelId, isCouple) {
    const m = getStaffMetrics(modelId);
    return m.hired ? 1 + m.saleBonus + (isCouple ? m.coupleBonus : 0) : 1;
  }

  function getModelCatwalkMultiplier(modelId) {
    const m = getStaffMetrics(modelId);
    return m.hired ? 1 + m.catwalkBonus : 1;
  }

  function getCustomerPatience() {
    return 28 * (state.shopLevel >= 3 ? 1.25 : 1);
  }

  function nextServiceQueueOrder() {
    return state.customers.reduce((max, c) => Math.max(max, Number(c.queueOrder) || 0), 0) + 1;
  }

  function serviceQueueOrder(a, b) {
    return (Number(a.queueOrder) || a.id) - (Number(b.queueOrder) || b.id) || a.id - b.id;
  }

  function getBoothOccupant(index) {
    return state.customers.find(c => !c.paid && !c.lost && c.targetBooth === index && ['toBooth', 'fitting', 'react'].includes(c.phase)) || null;
  }

  function getBoothQueue() {
    return state.customers.filter(c => c.phase === 'waitBooth' && !c.paid && !c.lost).sort(serviceQueueOrder);
  }

  function notifyManagement(type, details) {
    if (typeof onManagementEvent === 'function') onManagementEvent(type, details || {});
  }

  function queueForBooth(c) {
    c.phase = 'waitBooth';
    c.targetBooth = -1;
    c.queueOrder = nextServiceQueueOrder();
    c.consultWorker = null;
    c.cashierWorker = null;
    c.timer = 0;
    c.comment = 'Mình chờ phòng thử trống nhé!';
  }

  function assignFittingBooths() {
    // Repair conflicting reservations in older saves, then allocate each free room once.
    const occupied = new Set();
    const reserved = state.customers.filter(c => !c.paid && !c.lost && ['toBooth', 'fitting', 'react'].includes(c.phase));
    reserved.sort((a, b) => {
      const priority = { fitting: 0, react: 1, toBooth: 2 };
      return priority[a.phase] - priority[b.phase] || serviceQueueOrder(a, b);
    });
    reserved.forEach(c => {
      if (!Number.isInteger(c.targetBooth) || c.targetBooth < 0 || c.targetBooth >= state.unlockedBooths || occupied.has(c.targetBooth)) {
        queueForBooth(c);
      } else occupied.add(c.targetBooth);
    });
    const queue = getBoothQueue();
    for (let room = 0; room < state.unlockedBooths && queue.length; room++) {
      if (occupied.has(room)) continue;
      const customer = queue.shift();
      customer.phase = 'toBooth';
      customer.targetBooth = room;
      customer.comment = 'Phòng ' + (room + 1) + ' trống, mình vào thử nhé!';
      occupied.add(room);
    }
  }

  function consultCustomer(c, manual) {
    if (!c || c.phase !== 'waitConsult' || c.needsConsultation === false || c.paid || c.lost) return false;
    prepareCustomerLook(c);
    c.consulted = true;
    c.emotionIdx = 0;
    if (manual && (state.hiredStaff.st2 || state.hiredStaff.st3)) c.manualBonus = (c.manualBonus || 0) + 15;
    queueForBooth(c);
    sfxClick();
    state.floats.push({ x: c.x, y: c.y - 0.08, text: manual ? 'Đã tư vấn · Mời thử váy!' : 'Đã tư vấn xong!', life: 1.3 });
    notifyManagement('consult', { customer: c, manual: !!manual });
    saveGame();
    return true;
  }

  function completeCheckout(c, cashierId, manualBonus) {
    if (!c || c.phase !== 'waitPay' || c.paid || c.lost) return false;
    const result = prepareCustomerLook(c);
    if (!result || !result.accepted) { loseCustomer(c, result && result.feedback || 'Bộ váy chưa phù hợp yêu cầu'); return false; }
    const modelId = c.assignedModelId;
    const ev = evaluateOutfit(c.assignedOutfit);
    const matched = c.request.style === ev.styleId;
    let pay = c.quotePrice + (c.manualBonus || 0) + (manualBonus || 0);
    if (matched) pay *= 1.3;
    if (c.isCouple) pay *= 2;
    if (state.shopLevel >= 4) pay *= 1.25;
    pay *= getModelSaleMultiplier(modelId, c.isCouple);
    const cashier = cashierId ? getStaffMetrics(cashierId) : null;
    if (cashier && cashier.hired && Math.random() < cashier.tipChance) pay += cashier.tipCoins;
    pay = Math.round(pay);
    const heartsGain = (matched ? 3 : 2) + (c.isCouple ? 2 : 0) + (state.hiredStaff.st3 ? 1 : 0);

    // Mark the order settled before callbacks or saving: resuming can never pay it twice.
    c.paid = true;
    c.phase = 'exit';
    c.targetBooth = -1;
    c.consultWorker = null;
    c.cashierWorker = null;
    state.coins += pay;
    state.hearts += heartsGain;
    state.servedToday++;
    state.matchedToday = (state.matchedToday || 0) + (matched ? 1 : 0);
    state.coinsToday += pay;
    state.heartsToday += heartsGain;
    sfxCoin();
    state.floats.push({ x: 0.37, y: 0.21, text: '+' + pay + ' Xu · +' + heartsGain + '💖', life: 1.5 });
    recordBridalAlbum(c, heartsGain);
    notifyManagement('checkout', { matched: matched, pay: pay, hearts: heartsGain, customer: c });
    saveGame();
    return true;
  }

  function loseCustomer(c, reason) {
    if (!c || c.paid || c.lost || c.phase === 'exit') return false;
    c.lost = true;
    c.phase = 'exit';
    c.targetBooth = -1;
    c.consultWorker = null;
    c.cashierWorker = null;
    c.emotionIdx = 1;
    c.comment = reason || 'Mình phải đi rồi, hẹn tiệm lần sau!';
    state.lostToday = (state.lostToday || 0) + 1;
    if (state.owner.targetCustId === c.id) {
      state.owner.task = null;
      state.owner.targetCustId = null;
    }
    state.floats.push({ x: c.x, y: c.y - 0.08, text: reason || 'Khách rời tiệm', life: 1.8 });
    notifyManagement('lost', { customer: c, reason: reason || 'wait' });
    saveGame();
    return true;
  }

  function processStaffQueue(phase, field, staffIds, secondsKey, dt, done) {
    const queue = state.customers.filter(c => c.phase === phase && !c.paid && !c.lost).sort(serviceQueueOrder);
    const assigned = new Set();
    queue.forEach(c => {
      if (!staffIds.includes(c[field]) || !state.hiredStaff[c[field]] || assigned.has(c[field])) c[field] = null;
      if (c[field]) assigned.add(c[field]);
    });
    staffIds.forEach(id => {
      if (!state.hiredStaff[id]) return;
      let customer = queue.find(c => c[field] === id && c.phase === phase);
      if (!customer) {
        customer = queue.find(c => !c[field] && c.phase === phase);
        if (!customer) return;
        customer[field] = id;
        customer.timer = getStaffMetrics(id)[secondsKey];
      }
      customer.timer -= dt;
      if (customer.timer <= 0) done(customer, id);
    });
  }

  function spawnCustomer() {
    if (state.spawnedToday >= state.dayQuota) return false;
    if (state.tutorialActive && state.spawnedToday >= 1) return false;
    if (state.customers.filter(c => c.phase !== 'exit').length >= Math.min(8, 3 + state.unlockedPodiums)) return false;
    const isCouple = !state.tutorialActive && state.day >= 2 && Math.random() < 0.35;
    const spriteIdx = state.tutorialActive ? 0 : isCouple ? Math.floor(Math.random() * 5) : Math.floor(Math.random() * (state.day === 1 ? 6 : 10));
    const activePodiums = [];
    for (let i = 0; i < state.unlockedPodiums; i++) if (state.podiumModels[i]) activePodiums.push(i);
    const targetPodium = activePodiums.length ? activePodiums[Math.floor(Math.random() * activePodiums.length)] : 0;
    const maxPatience = getCustomerPatience();
    const cycle = Number.isInteger(state.consultationCycle) ? state.consultationCycle : 0;
    const needsConsultation = state.tutorialActive || cycle === 0;
    // Advance only after the capacity/quota checks above accepted this arrival.
    state.consultationCycle = state.tutorialActive ? 1 : (cycle + 1) % 4;
    state.spawnedToday++;
    sfxBell();
    state.customers.push({
      id: state.nextCustId++, isCouple: isCouple, spriteIdx: spriteIdx,
      needsConsultation: needsConsultation,
      name: isCouple ? COUPLE_NAMES[spriteIdx] : SOLO_NAMES[spriteIdx],
      pref: isCouple ? COUPLE_PREFS[spriteIdx] : SOLO_PREFS[spriteIdx],
      x: 0.14, y: 0.24, targetPodium: targetPodium, targetBooth: -1,
      phase: 'toPodium', manualBonus: 0, emotionIdx: 0,
      comment: '', pleased: true, timer: 0, triedStyle: 'simple', bob: Math.random() * 6,
      patience: maxPatience, maxPatience: maxPatience, queueOrder: nextServiceQueueOrder(),
      consultWorker: null, cashierWorker: null, consulted: false, paid: false, lost: false,
      request:null,assignedOutfit:null,assignedModelId:null,fashionScore:0,quotePrice:0,
      fashionFeedback:'',lookApproved:false,albumRecorded:false
    });
    ensureCustomerRequest(state.customers[state.customers.length-1]);
    saveGame();
    return true;
  }

  function updateSim(dt) {
    if (!state.running || isSimulationPaused()) return;
    dt = Math.max(0, Math.min(0.1, Number(dt) || 0));
    if (!state.tutorialActive) state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft <= 0 || (state.spawnedToday >= state.dayQuota && state.customers.length === 0)) {
      updateHUD();
      endDay();
      return;
    }

    if (!state.tutorialActive || state.spawnedToday < 1) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const didSpawn = spawnCustomer();
        const activeArrivalModel = state.podiumModels.includes('st6') && state.hiredStaff.st6;
        const arrival = activeArrivalModel ? 1 + getStaffMetrics('st6').arrivalBonus : 1;
        state.spawnTimer = didSpawn ? (state.day === 1 ? 4.5 : Math.max(2.4, 4.2 - state.day * 0.18)) / arrival : 0.5;
      }
    }

    let walkSpeed = 0.30;
    ['st2', 'st3'].forEach(id => {
      if (state.hiredStaff[id]) walkSpeed = Math.max(walkSpeed, getStaffMetrics(id).walkSpeed);
    });

    const ow = state.owner;
    const target = ow.targetCustId && state.customers.find(c => c.id === ow.targetCustId);
    if (ow.task && (!target || target.paid || target.lost || !['waitConsult', 'waitPay'].includes(target.phase))) {
      ow.task = null;
      ow.targetCustId = null;
    }
    const dx = ow.tx - ow.x, dy = ow.ty - ow.y, distance = Math.hypot(dx, dy);
    const ownerStep = 0.58 * dt;
    if (distance > Math.max(0.015, ownerStep)) {
      ow.x += dx / distance * ownerStep;
      ow.y += dy / distance * ownerStep;
    } else {
      ow.x = ow.tx;
      ow.y = ow.ty;
      if (ow.task && target) {
        if (ow.task === 'consult') consultCustomer(target, true);
        if (ow.task === 'pay') completeCheckout(target, target.cashierWorker, state.hiredStaff.st0 || state.hiredStaff.st1 ? 10 : 0);
        ow.task = null;
        ow.targetCustId = null;
      }
    }

    // Guides teach manual actions; hired staff resume after the guide is finished.
    if (!state.tutorialActive) {
      processStaffQueue('waitConsult', 'consultWorker', ['st2', 'st3'], 'consultSeconds', dt, c => consultCustomer(c, false));
      processStaffQueue('waitPay', 'cashierWorker', ['st0', 'st1'], 'paySeconds', dt, (c, id) => completeCheckout(c, id, 0));
    }
    assignFittingBooths();
    const waitingRooms = getBoothQueue();

    for (let i = state.customers.length - 1; i >= 0; i--) {
      const c = state.customers[i];
      const moveTo = (tx, ty) => {
        const mx = tx - c.x, my = ty - c.y;
        const dist = Math.hypot(mx, my);
        const step = walkSpeed * dt;
        if (dist <= Math.max(0.015, step)) { c.x = tx; c.y = ty; return true; }
        c.x += mx / dist * step;
        c.y += my / dist * step;
        return false;
      };

      const maxPatience = getCustomerPatience();
      if (!Number.isFinite(c.patience) || !Number.isFinite(c.maxPatience) || c.maxPatience <= 0) {
        c.patience = maxPatience; c.maxPatience = maxPatience;
      } else if (c.maxPatience < maxPatience) {
        c.patience += maxPatience - c.maxPatience;
        c.maxPatience = maxPatience;
      }
      if (!state.tutorialActive && ['waitConsult', 'waitBooth', 'waitPay'].includes(c.phase) && !c.consultWorker && !c.cashierWorker) {
        c.patience = Math.max(0, c.patience - dt);
        if (c.patience === 0) loseCustomer(c, 'Chờ lâu quá, khách đã rời tiệm');
      }

      if (c.phase === 'toPodium') {
        const p = PODIUM_POS[c.targetPodium] || PODIUM_POS[0];
        if (moveTo(p.x + (c.id % 2 === 0 ? -0.11 : 0.11), p.y + 0.04)) {
          const modelId = state.podiumModels[c.targetPodium];
          const ev = evaluateOutfit(getModelOutfit(modelId || 'st4'));
          c.triedStyle = ev.styleId;
          c.emotionIdx = c.pref === ev.styleId ? 0 : 1;
          c.comment = c.needsConsultation === false ? 'Mình xem các bộ đang trưng bày nhé!'
            : c.pref === ev.styleId ? 'Chiếc váy này đúng gu mình rồi!' : 'Mình muốn được tư vấn một chút!';
          c.phase = 'admire'; c.timer = 1.3;
        }
      } else if (c.phase === 'admire') {
        c.timer -= dt;
        if (c.timer <= 0) {
          if (c.needsConsultation === false) beginQuickPurchase(c);
          else {
            c.phase = 'waitConsult'; c.timer = 0;
            c.queueOrder = nextServiceQueueOrder();
            c.consultWorker = null;
          }
        }
      } else if (c.phase === 'waitConsult' && c.needsConsultation === false) {
        // Recover a quick visitor without ever opening a fitting request.
        beginQuickPurchase(c);
      } else if (c.phase === 'waitBooth') {
        const position = Math.max(0, waitingRooms.indexOf(c));
        moveTo(0.58 + (position % 3) * 0.13, 0.40 + Math.floor(position / 3) * 0.12);
      } else if (c.phase === 'toBooth') {
        const booth = BOOTH_POS[c.targetBooth];
        if (!booth) { queueForBooth(c); continue; }
        if (moveTo(booth.x, booth.y + 0.08)) { c.phase = 'fitting'; c.timer = 5; }
      } else if (c.phase === 'fitting') {
        c.timer -= dt;
        if (c.timer <= 0) {
          const result = prepareCustomerLook(c);
          c.pleased = !!result && result.accepted;
          c.emotionIdx = c.pleased ? 3 : 1;
          c.comment = c.pleased ? 'Ưng ý ' + c.fashionScore + ' điểm! Mình ra thanh toán nhé!' : c.fashionFeedback;
          c.phase = 'react'; c.timer = 1.2;
        }
      } else if (c.phase === 'react') {
        c.timer -= dt;
        if (c.timer <= 0) {
          c.targetBooth = -1;
          if (c.pleased) c.phase = 'toCashier';
          else loseCustomer(c, 'Khách chưa ưng ý bộ váy');
        }
      } else if (c.phase === 'toCashier') {
        if (moveTo(0.37, 0.29)) {
          c.phase = 'waitPay'; c.timer = 0;
          c.queueOrder = nextServiceQueueOrder();
          c.cashierWorker = null;
        }
      } else if (c.phase === 'exit') {
        if (moveTo(0.14, 0.23)) state.customers.splice(i, 1);
      }
    }
    assignFittingBooths();
    for (let i = state.floats.length - 1; i >= 0; i--) {
      const f = state.floats[i];
      f.y -= 0.05 * dt; f.life -= dt;
      if (f.life <= 0) state.floats.splice(i, 1);
    }
    updateHUD();
  }


  // Shop Canvas Rendering (Level 1 Run-down -> Level 4 Luxury 5★ + REAL CHIBI SPRITES)
  const shopCanvas = document.getElementById('shopCanvas');
  const sCtx = shopCanvas.getContext('2d');

  function resizeShopCanvas() {
    const box = document.getElementById('canvasContainer');
    const r = box.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    shopCanvas.width = Math.max(1, Math.floor(r.width * dpr));
    shopCanvas.height = Math.max(1, Math.floor(r.height * dpr));
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r);
    ctx.arcTo(x+w, y+h, x, y+h, r); ctx.arcTo(x, y+h, x, y, r);
    ctx.arcTo(x, y, x+w, y, r); ctx.closePath();
  }

  function drawShop(now) {
    const w = shopCanvas.clientWidth;
    const h = shopCanvas.clientHeight;
    if (!w || !h) return;
    sCtx.clearRect(0, 0, w, h);

    const lv = state.shopLevel;
    const wallH = h * 0.22;
    const upperFloorH = h * 0.45;

    // 0. LEVEL 1 REAL RUINED INTERIOR BACKDROP (1000065288 redrawn in pastel chibi!)
    if (lv === 1 && IMGS.interior_old && IMGS.interior_old.complete && IMGS.interior_old.naturalWidth) {
      sCtx.drawImage(IMGS.interior_old, 0, 0, w, h);
      // Subtle soft tint so interactive sprites & podiums pop crisply
      sCtx.fillStyle = 'rgba(255, 248, 244, 0.14)';
      sCtx.fillRect(0, 0, w, h);
    } else {
    // 1. WALL
    sCtx.fillStyle = lv === 1 ? '#E6DDD6' : '#FFF1F4';
    sCtx.fillRect(0, 0, w, wallH);

    // Subtle wallpaper stripes
    sCtx.fillStyle = lv === 1 ? 'rgba(130,115,105,0.08)' : 'rgba(255,255,255,0.5)';
    for (let x = 0; x < w; x += 26) sCtx.fillRect(x, 0, 12, wallH);

    // Level 1 Run-down cracks & cobweb
    if (lv === 1) {
      sCtx.strokeStyle = '#9C8A7E';
      sCtx.lineWidth = 1.5;
      // Cobweb top-right
      sCtx.beginPath();
      sCtx.moveTo(w, 0); sCtx.lineTo(w-46, 22);
      sCtx.moveTo(w, 0); sCtx.lineTo(w-32, 42);
      sCtx.moveTo(w, 0); sCtx.lineTo(w-14, 50);
      sCtx.arc(w, 0, 26, Math.PI*0.5, Math.PI);
      sCtx.arc(w, 0, 42, Math.PI*0.5, Math.PI);
      sCtx.stroke();
      // Wall crack
      sCtx.beginPath();
      sCtx.moveTo(w*0.44, 18); sCtx.lineTo(w*0.46, 36); sCtx.lineTo(w*0.43, 52);
      sCtx.stroke();
    }

    // Level 3+ Fairy lights
    if (lv >= 3) {
      sCtx.strokeStyle = '#B8878E';
      sCtx.lineWidth = 1.5;
      sCtx.beginPath();
      sCtx.moveTo(0, 10);
      sCtx.quadraticCurveTo(w*0.5, 28, w, 10);
      sCtx.stroke();
      for (let i = 1; i <= 9; i++) {
        const t = i / 10;
        const lx = w * t;
        const ly = 10 + Math.sin(t * Math.PI) * 10;
        sCtx.fillStyle = i % 2 === 0 ? '#FFE89E' : '#FFC6DC';
        sCtx.beginPath(); sCtx.arc(lx, ly + 3, 3.8, 0, Math.PI*2); sCtx.fill();
      }
    }

    // 2. UPPER WOODEN FLOOR
    sCtx.fillStyle = lv === 1 ? '#8C6B57' : '#A97F6B';
    sCtx.fillRect(0, wallH, w, upperFloorH - wallH);
    sCtx.strokeStyle = 'rgba(74,44,42,0.16)';
    sCtx.lineWidth = 1;
    for (let y = wallH; y < upperFloorH; y += 16) {
      sCtx.beginPath(); sCtx.moveTo(0, y); sCtx.lineTo(w, y); sCtx.stroke();
    }

    // 3. MAIN SHOWROOM CHECKERED TILES
    const tileS = Math.max(26, Math.round(w / 10));
    for (let y = upperFloorH; y < h; y += tileS) {
      for (let x = 0; x < w; x += tileS) {
        const even = (Math.floor(x / tileS) + Math.floor((y - upperFloorH) / tileS)) % 2 === 0;
        sCtx.fillStyle = lv === 1
          ? (even ? '#EFE4DC' : '#E5D3C9')
          : (even ? '#FFF7F9' : '#FCE5EC');
        sCtx.fillRect(x, y, tileS, tileS);
      }
    }
    // Divider strip between upper wood & showroom
    sCtx.fillStyle = lv === 1 ? '#6D5242' : '#D9A7B8';
    sCtx.fillRect(0, upperFloorH - 4, w, 5);

    // 4. ENTRANCE DOOR (top-left)
    rrect(sCtx, w*0.04, wallH - 66, w*0.20, 68, 8);
    sCtx.fillStyle = lv === 1 ? '#C7AE9B' : '#F3C8D4';
    sCtx.fill();
    sCtx.strokeStyle = '#6A4742'; sCtx.lineWidth = 2; sCtx.stroke();
    rrect(sCtx, w*0.07, wallH - 54, w*0.14, 34, 5);
    sCtx.fillStyle = '#E6F5FF'; sCtx.fill(); sCtx.stroke();

    // 5. RECEPTION / CASHIER DESK (top center-left)
    const deskX = w*0.28, deskY = wallH - 12, deskW = w*0.20, deskH = 32;
    // Draw Hired Cashiers behind desk (Owner Minh Anh walks freely on the floor!)
    if (state.hiredStaff.st0) {
      drawGridSprite(sCtx, IMGS.staff_10, 5, 2, 0, deskX + deskW*0.32, deskY + 14, 68, 0, false);
    }
    if (state.hiredStaff.st1) {
      drawGridSprite(sCtx, IMGS.staff_10, 5, 2, 1, deskX + deskW*0.72, deskY + 14, 68, 0, false);
    }

    rrect(sCtx, deskX, deskY, deskW, deskH, 7);
    sCtx.fillStyle = lv === 1 ? '#D8C2B2' : '#FFF2E8';
    sCtx.fill();
    sCtx.strokeStyle = '#6A4742'; sCtx.lineWidth = 2; sCtx.stroke();
    sCtx.fillStyle = '#E5B869';
    sCtx.fillRect(deskX + deskW - 22, deskY - 8, 16, 12);

    // 6. 4 FITTING ROOMS (top-right)
    BOOTH_POS.forEach((bp, idx) => {
      const bx = bp.x * w - 21, by = wallH - 52, bw = 42, bh = 62;
      const unlocked = idx < state.unlockedBooths;
      rrect(sCtx, bx, by, bw, bh, 5);
      sCtx.fillStyle = unlocked ? (lv === 1 ? '#D9A7AE' : '#F6A8C1') : '#CBB3A7';
      sCtx.fill();
      sCtx.strokeStyle = '#6A4742'; sCtx.lineWidth = 2; sCtx.stroke();

      if (!unlocked) {
        // Wooden plank + padlock
        sCtx.fillStyle = '#A88267';
        sCtx.fillRect(bx + 2, by + 22, bw - 4, 8);
        sCtx.fillRect(bx + 2, by + 36, bw - 4, 8);
        sCtx.font = '14px "Times New Roman", "Liberation Serif", serif';
        sCtx.textAlign = 'center';
        sCtx.fillText('🔒', bp.x * w, by + 34);
        sCtx.font = '700 9px "Times New Roman", "Liberation Serif", serif';
        sCtx.fillStyle = '#4A2C2A';
        sCtx.fillText(BOOTH_COSTS[idx] + ' Xu', bp.x * w, by + bh + 11);
      }
    });

    // 7. LEVEL 1 CARDBOARD BOXES vs LEVEL 3+ TEA TABLES & SOFAS
    if (lv === 1) {
      // Cardboard boxes
      rrect(sCtx, w*0.06, h*0.33, 38, 30, 4);
      sCtx.fillStyle = '#CFA982'; sCtx.fill(); sCtx.strokeStyle = '#6A4742'; sCtx.stroke();
      rrect(sCtx, w*0.84, h*0.31, 34, 26, 4);
      sCtx.fill(); sCtx.stroke();
    } else if (lv >= 3) {
      // Tea tables in middle row
      [0.20, 0.78].forEach(tx => {
        sCtx.fillStyle = '#FFF9F4';
        sCtx.beginPath(); sCtx.ellipse(w*tx, h*0.38, 22, 13, 0, 0, Math.PI*2); sCtx.fill();
        sCtx.strokeStyle = '#8A5D58'; sCtx.lineWidth = 1.8; sCtx.stroke();
        sCtx.font = '13px "Times New Roman", "Liberation Serif", serif'; sCtx.textAlign = 'center';
        sCtx.fillText('☕', w*tx, h*0.38 + 4);
      });
      // Pink waiting sofa on right
      rrect(sCtx, w*0.85, h*0.58, 44, 72, 12);
      sCtx.fillStyle = '#F7B4C9'; sCtx.fill(); sCtx.strokeStyle = '#8A5D58'; sCtx.stroke();
    }

    } // end non-lv1 procedural background

    // 8. HIRED SERVERS WALKING IN MIDDLE ZONE
    if (state.hiredStaff.st2) {
      const sx = w * (0.28 + Math.sin(now * 0.9) * 0.14);
      drawGridSprite(sCtx, IMGS.staff_10, 5, 2, 2, sx, h * 0.43, 74, 0, Math.cos(now * 0.9) < 0);
    }
    if (state.hiredStaff.st3) {
      const sx = w * (0.70 + Math.cos(now * 0.8) * 0.12);
      drawGridSprite(sCtx, IMGS.staff_10, 5, 2, 3, sx, h * 0.43, 74, 0, Math.sin(now * 0.8) > 0);
    }

    // 9. 4 CENTER PODIUMS (2x2) + REAL CHIBI MODELS / BRIDAL SHOWCASE ART!
    PODIUM_POS.forEach((p, idx) => {
      const px = p.x * w, py = p.y * h;
      const unlocked = idx < state.unlockedPodiums;
      const mId = state.podiumModels[idx];

      // Podium base
      sCtx.beginPath();
      sCtx.ellipse(px, py + 8, 44, 18, 0, 0, Math.PI*2);
      sCtx.fillStyle = lv >= 4 && unlocked ? '#E5B454' : (lv === 1 ? '#9E826C' : '#D9A760');
      sCtx.fill();
      sCtx.strokeStyle = '#6A4742'; sCtx.lineWidth = 2; sCtx.stroke();

      sCtx.beginPath();
      sCtx.ellipse(px, py + 3, 41, 15, 0, 0, Math.PI*2);
      sCtx.fillStyle = unlocked ? (lv === 1 ? '#C7AF9B' : '#FFF4E2') : '#B8A08E';
      sCtx.fill();
      sCtx.stroke();

      if (!unlocked) {
        sCtx.font = '20px "Times New Roman", "Liberation Serif", serif'; sCtx.textAlign = 'center';
        sCtx.fillText('🔒', px, py + 4);
        sCtx.font = '700 10px "Times New Roman", "Liberation Serif", serif';
        sCtx.fillStyle = '#4A2C2A';
        sCtx.fillText('Mở: ' + PODIUM_COSTS[idx] + ' Xu', px, py + 32);
      } else if (!mId) {
        // Empty podium: "+" Xuất chiến
        sCtx.beginPath(); sCtx.arc(px, py - 24, 16, 0, Math.PI*2);
        sCtx.fillStyle = '#FFF2F6'; sCtx.fill();
        sCtx.strokeStyle = '#8A5D58'; sCtx.lineWidth = 2; sCtx.stroke();
        sCtx.font = '800 20px "Times New Roman", "Liberation Serif", serif'; sCtx.fillStyle = '#8A5D58'; sCtx.textAlign = 'center';
        sCtx.fillText('+', px, py - 17);
        sCtx.font = '700 10px "Times New Roman", "Liberation Serif", serif'; sCtx.fillStyle = '#A62B5C';
        sCtx.fillText('Xuất chiến', px, py + 30);
      } else {
        const stDef = STAFF_DEFS.find(x => x.id === mId);
        const ev = evaluateOutfit(getModelOutfit(mId));
        const bob = Math.sin(now * 2.6 + idx) * 2;

        // Draw True Multi-Layer Mix-and-Match OR Full Set Chibi Model!
        drawLayeredModel(sCtx, px, py + 6 + bob, 74, mId, getModelOutfit(mId));

        // Small label pill under podium
        rrect(sCtx, px - 42, py + 17, 84, 17, 8);
        sCtx.fillStyle = '#FFFDFC'; sCtx.fill();
        sCtx.strokeStyle = '#D8A9B9'; sCtx.lineWidth = 1.5; sCtx.stroke();
        sCtx.font = '700 9.5px "Times New Roman", "Liberation Serif", serif';
        sCtx.fillStyle = ev.style.color; sCtx.textAlign = 'center';
        sCtx.fillText(ev.style.name + ' · ' + ev.basePay + 'Xu', px, py + 29);
      }
    });

    // 10. CUSTOMERS (REAL 10 SOLO + REAL 5 COUPLES SPRITES!)
    state.customers.forEach(c => {
      if (c.phase === 'fitting') return; // inside curtain
      const cx = c.x * w, cy = c.y * h;
      const bob = Math.sin(now * 8 + c.bob) * 2.5;

      // Ground shadow
      sCtx.beginPath();
      sCtx.ellipse(cx, cy + 2, c.isCouple ? 26 : 16, 6, 0, 0, Math.PI*2);
      sCtx.fillStyle = 'rgba(74,44,42,0.16)';
      sCtx.fill();

      const wearingChoice = c.assignedOutfit &&
        (['react','toCashier','waitPay'].includes(c.phase) || (c.phase==='exit' && c.paid));
      const visitorHeight = c.isCouple ? 72 : 74;
      const visitorWidth = c.isCouple ? 100 : 68;
      window.MayHongPreview.drawCustomer(sCtx, {
        x:cx-visitorWidth/2,y:cy+4+bob-visitorHeight,width:visitorWidth,height:visitorHeight,
        identity:customerIdentity(c),outfit:wearingChoice ? c.assignedOutfit : null,
        modelId:c.assignedModelId || 'st4',images:IMGS,icons:ICON_IMGS,
        level:state.hiredStaff[c.assignedModelId] || 1
      });

      // Speech bubble: actionable tap prompt when waiting to be greeted or checked out!
      const prefSt = STYLES[c.pref] || STYLES.tl;
      let badgeText = (c.isCouple ? '💑 ' : '') + c.name;
      let badgeBg = 'rgba(255,255,255,0.95)';
      let badgeBorder = '#D8A9B9';
      let badgeColor = prefSt.color;
      let showExpr = false;
      if (c.phase === 'admire' || c.phase === 'react') {
        badgeText = c.comment || badgeText;
        showExpr = true;
        if (c.phase === 'react' && c.pleased) { badgeBg = '#E9FCEB'; badgeBorder = '#4CAF50'; badgeColor = '#2E7D32'; }
        else if (c.phase === 'react' && !c.pleased) { badgeBg = '#FFF3E0'; badgeBorder = '#E6A13C'; badgeColor = '#8A5200'; }
      } else if (c.phase === 'waitConsult') {
        badgeText = '💬 ' + prefSt.name + ' · ≤' + (c.request ? c.request.budget : '…') + ' Xu';
        badgeBg = '#FFE4EF'; badgeBorder = '#D64B82'; badgeColor = '#A62B5C';
        showExpr = true;
      } else if (c.phase === 'waitBooth') {
        badgeText = '🚪 Đang xếp hàng thử váy';
        badgeBg = '#FFF3CC'; badgeBorder = '#D7A24A'; badgeColor = '#7A4800';
      } else if (c.phase === 'waitPay') {
        badgeText = '💰 Ưng rồi! Chạm thu tiền';
        badgeBg = '#FFF3CC'; badgeBorder = '#E09B32'; badgeColor = '#7A4800';
        showExpr = true;
      }
      const bw = Math.min(w - 16, Math.max(92, badgeText.length * 5.1 + (showExpr ? 26 : 10)));
      const bx = Math.max(8, Math.min(w - bw - 8, cx - bw/2));
      rrect(sCtx, bx, cy - 94 + bob, bw, 24, 11);
      sCtx.fillStyle = badgeBg; sCtx.fill();
      sCtx.strokeStyle = badgeBorder; sCtx.lineWidth = 1.6; sCtx.stroke();
      if (showExpr) {
        // A mood symbol never replaces the customer's own portrait.
        sCtx.font = '700 14px "Times New Roman", "Liberation Serif", serif';
        sCtx.fillStyle = badgeColor; sCtx.textAlign = 'center';
        sCtx.fillText(c.emotionIdx === 1 ? '…' : c.pleased ? '♡' : '✓',bx+14,cy-78+bob);
      }
      sCtx.font = '700 9px "Times New Roman", "Liberation Serif", serif';
      sCtx.fillStyle = badgeColor; sCtx.textAlign = 'center';
      sCtx.fillText(badgeText, bx + bw/2 + (showExpr ? 8 : 0), cy - 79 + bob);
    });

    // Draw Movable Shop Owner Minh Anh (Full-body chibi)
    const ow = state.owner;
    const ox = ow.x * w, oy = ow.y * h;
    const obob = Math.sin(now * 6) * 2;
    sCtx.beginPath();
    sCtx.ellipse(ox, oy + 2, 18, 6, 0, 0, Math.PI*2);
    sCtx.fillStyle = 'rgba(166,43,92,0.22)'; sCtx.fill();
    if (IMGS.owner_full && IMGS.owner_full.complete && IMGS.owner_full.naturalWidth) {
      const im = IMGS.owner_full;
      const dh = 74, dw = dh * (im.naturalWidth / im.naturalHeight);
      sCtx.drawImage(im, ox - dw/2, oy + 4 - dh + obob, dw, dh);
    }
    rrect(sCtx, ox - 28, oy - 88 + obob, 56, 15, 7);
    sCtx.fillStyle = '#D64B82'; sCtx.fill();
    sCtx.font = '700 9px "Times New Roman", "Liberation Serif", serif';
    sCtx.fillStyle = '#FFFFFF'; sCtx.textAlign = 'center';
    sCtx.fillText('Minh Anh', ox, oy - 77 + obob);

    drawManagementOverlay(w, h);

    // 11. FLOATING REWARDS
    state.floats.forEach(f => {
      sCtx.save();
      sCtx.globalAlpha = Math.max(0, Math.min(1, f.life));
      sCtx.font = '800 13px "Times New Roman", "Liberation Serif", serif';
      sCtx.textAlign = 'center';
      sCtx.lineWidth = 3; sCtx.strokeStyle = '#FFFFFF';
      sCtx.strokeText(f.text, f.x * w, f.y * h);
      sCtx.fillStyle = '#A62B5C';
      sCtx.fillText(f.text, f.x * w, f.y * h);
      sCtx.restore();
    });
  }

  // Canvas Tap Interaction (Greet/Checkout customers with Minh Anh, unlock podiums/booths, or Dress-Up!)
  shopCanvas.addEventListener('click', (e) => {
    if (!state.running || isSimulationPaused()) return;
    const r = shopCanvas.getBoundingClientRect();
    const cx = (e.clientX - r.left) / r.width;
    const cy = (e.clientY - r.top) / r.height;

    // 1. Check customers waiting for greeting or checkout (Owner Minh Anh walks over!)
    for (let i = 0; i < state.customers.length; i++) {
      const c = state.customers[i];
      if ((c.phase === 'waitConsult' || c.phase === 'waitPay') && Math.hypot(cx - c.x, cy - (c.y - 0.05)) < 0.15) {
        sfxClick();
        if (c.phase === 'waitConsult') { openBrideOrder(c); return; }
        state.owner.tx = c.x;
        state.owner.ty = c.phase === 'waitPay' ? 0.24 : c.y;
        state.owner.task = c.phase === 'waitPay' ? 'pay' : 'consult';
        state.owner.targetCustId = c.id;
        return;
      }
    }
    // Also allow tapping cashier desk to serve any customer waiting to pay
    if (Math.hypot(cx - 0.37, cy - 0.24) < 0.12) {
      const wp = state.customers.find(c => c.phase === 'waitPay');
      if (wp) {
        sfxClick();
        state.owner.tx = 0.37; state.owner.ty = 0.24;
        state.owner.task = 'pay'; state.owner.targetCustId = wp.id;
        return;
      }
    }

    // Check 4 podiums
    for (let i = 0; i < 4; i++) {
      const p = PODIUM_POS[i];
      if (Math.hypot(cx - p.x, cy - p.y) < 0.13) {
        sfxClick();
        if (i >= state.unlockedPodiums) {
          const cost = PODIUM_COSTS[i];
          if (i > state.unlockedPodiums) {
            showToast('Hãy mở khóa lần lượt từng bục nhé!');
          } else if (state.coins >= cost) {
            state.coins -= cost;
            state.unlockedPodiums++;
            onManagementEvent('upgrade', {type:'podium'});
            saveGame(); updateHUD(); sfxWin();
            showToast('Đã mở khóa Bục số ' + (i+1) + '! Bấm "+" để chọn người mẫu ✨');
          } else {
            showToast('Cần ' + cost + ' Xu để mở khóa bục này!');
          }
          return;
        }
        if (!state.podiumModels[i]) {
          // Pick first available hired model not on a podium, or open Staff modal
          const used = new Set(state.podiumModels.filter(Boolean));
          const freeModel = STAFF_DEFS.find(s => s.role === 'model' && state.hiredStaff[s.id] && !used.has(s.id));
          if (freeModel) {
            state.podiumModels[i] = freeModel.id;
            saveGame();
            showToast(getStaffName(freeModel) + ' đã lên bục Xuất chiến! ✨');
          } else {
            openStaffModal('model');
            showToast('Thuê thêm người mẫu ở tab Người Mẫu để đứng bục này!');
          }
          return;
        }
        // Standing model -> open Dress-Up directly for her!
        state.duModelId = state.podiumModels[i];
        openDressUpModal();
        return;
      }
    }

    // Check 4 fitting booths
    for (let i = 1; i < 4; i++) {
      const b = BOOTH_POS[i];
      if (Math.hypot(cx - b.x, cy - b.y) < 0.08 && i === state.unlockedBooths) {
        const cost = BOOTH_COSTS[i];
        if (state.coins >= cost) {
          state.coins -= cost;
          state.unlockedBooths++;
          onManagementEvent('upgrade', {type:'booth'});
          saveGame(); updateHUD(); sfxWin();
          showToast('Đã mở thêm Phòng Thay Đồ số ' + (i+1) + '!');
        } else {
          showToast('Cần ' + cost + ' Xu để mở phòng thay đồ này!');
        }
        return;
      }
    }
  });

  // v6: real modular outfits and immutable bride orders.
  const FASHION = window.MayHongFashion;
  let brideOrderId = null;
  let fashionDraft = null;
  let albumLimit = 12;
  let albumTab = 'photos';
  const FASHION_STORIES = [
    {id:'grandma',icon:'🧵',cost:10,required:1,hint:'Hoàn thành 1 đơn hàng'},
    {id:'garden',icon:'🌷',cost:18,required:3,hint:'Hoàn thành 3 đơn hàng'},
    {id:'seaside',icon:'🐚',cost:25,required:1,venue:'beach',hint:'Hoàn thành 1 đơn cưới bên biển'}
  ].map(rule=>Object.assign(rule,{title:storyChapter(rule.id).title}));

  function copyFashionOutfit(outfit) {
    return Object.assign({top:'t0', skirt:'s0', mode:'full'}, FASHION.normalizeOutfit(outfit || {}), {mode:'full'});
  }
  function fashionModelName(id) {
    return getStaffName(STAFF_DEFS.find(s => s.id === id) || STAFF_DEFS[4]);
  }
  function venueName(id) {
    return ({garden:'Vườn hoa', beach:'Bờ biển', hall:'Sảnh tiệc', palace:'Cung điện'})[id] || 'Vườn hoa';
  }
  function ensureCustomerRequest(c) {
    if (c.request) { c.pref = c.request.style; return c.request; }
    const modelId = state.podiumModels[c.targetPodium] || 'st4';
    const oldOrder = ['waitBooth','toBooth','fitting','react','toCashier','waitPay'].includes(c.phase);
    if (oldOrder) {
      // Orders already in service in v5 keep an affordable, matching request.
      const outfit = copyFashionOutfit(c.assignedOutfit || getModelOutfit(modelId));
      const style = evaluateOutfit(outfit).styleId;
      c.request = {id:'continued-' + state.day + '-' + c.id, style,
        venue:({simple:'garden', tl:'hall', cc:'hall', bb:'beach', hg:'palace'})[style],
        budget:FASHION.quote(outfit) + 60, isCouple:!!c.isCouple,
        brief:'Tiếp tục bộ váy đã chọn trong đơn hàng đang phục vụ.'};
      c.assignedOutfit = outfit;
      c.assignedModelId = modelId;
    } else if (state.tutorialActive) {
      c.request = {id:'first-bride-' + c.id, style:'simple', venue:'garden', budget:120,
        isCouple:false, brief:'Mình là Hà Vy, đến thử lần cuối bộ váy cho lễ cưới trong vườn nhà. Mình muốn bước đi và ngồi cạnh mẹ thật thoải mái. Bộ trắng giản dị 75 Xu đã vừa ngân sách rồi.'};
    } else {
      c.request = FASHION.requestFor(c, state.day);
    }
    c.pref = c.request.style;
    return c.request;
  }
  function assessCustomerLook(c, outfit, modelId) {
    return FASHION.evaluate(outfit, ensureCustomerRequest(c), modelId, state.hiredStaff[modelId] || 1);
  }
  function bestDisplayedLook(c) {
    const ids = [...new Set(state.podiumModels.slice(0, state.unlockedPodiums).filter(id => id && state.hiredStaff[id]))];
    if (!ids.length) ids.push('st4');
    const options = ids.map(modelId => {
      const outfit = copyFashionOutfit(getModelOutfit(modelId));
      return {modelId, outfit, result:assessCustomerLook(c, outfit, modelId)};
    });
    options.sort((a,b) => Number(b.result.accepted) - Number(a.result.accepted) ||
      Number(b.result.withinBudget) - Number(a.result.withinBudget) || b.result.score - a.result.score);
    return options[0];
  }
  function lockCustomerLook(c, outfit, modelId, requireApproval) {
    if (!c || c.paid || c.lost || !state.hiredStaff[modelId]) return false;
    const selected = copyFashionOutfit(outfit);
    if (['dress','hair','veil'].some(slot => !state.unlockedItems.includes(selected[slot]))) return false;
    const result = assessCustomerLook(c, selected, modelId);
    if (requireApproval && !result.accepted) return false;
    c.assignedOutfit = selected;
    c.assignedModelId = modelId;
    c.fashionScore = result.score;
    c.quotePrice = result.quote;
    c.fashionFeedback = result.feedback;
    c.lookApproved = !!result.accepted;
    return result;
  }
  function prepareCustomerLook(c) {
    ensureCustomerRequest(c);
    if (c.assignedOutfit && c.assignedModelId) {
      if (Number.isFinite(c.fashionScore) && c.fashionScore > 0) {
        // An approved quote and fitting score are part of this order, not the live podium.
        return {score:c.fashionScore, quote:c.quotePrice, feedback:c.fashionFeedback,
          withinBudget:c.quotePrice <= c.request.budget, accepted:!!c.lookApproved,
          styleId:evaluateOutfit(c.assignedOutfit).styleId,
          stars:c.fashionScore >= 90 ? 3 : c.fashionScore >= 75 ? 2 : c.fashionScore >= 65 ? 1 : 0};
      }
      return lockCustomerLook(c, c.assignedOutfit, c.assignedModelId, false);
    }
    const best = bestDisplayedLook(c);
    return lockCustomerLook(c, best.outfit, best.modelId, false);
  }
  function beginQuickPurchase(c) {
    if (!c || c.needsConsultation !== false || c.paid || c.lost ||
        !['admire','waitConsult'].includes(c.phase)) return false;
    const best = bestDisplayedLook(c);
    const result = lockCustomerLook(c, best.outfit, best.modelId, true);
    if (!result) {
      loseCustomer(c, 'Chưa có bộ trưng bày hợp gu và ngân sách');
      saveGame();
      return false;
    }
    c.consulted = false;
    c.targetBooth = -1;
    c.consultWorker = null;
    c.cashierWorker = null;
    c.timer = 0;
    c.pleased = true;
    c.emotionIdx = 3;
    c.phase = 'toCashier';
    c.comment = 'Mình chọn bộ này, ra quầy thanh toán nhé!';
    state.floats.push({x:c.x,y:c.y-0.08,text:'Đã chọn · Ra quầy',life:1.3});
    saveGame();
    return true;
  }
  function dispatchConsult(c) {
    if (!c || c.phase !== 'waitConsult' || c.needsConsultation === false || c.paid || c.lost) return false;
    state.owner.tx = c.x;
    state.owner.ty = c.y;
    state.owner.task = 'consult';
    state.owner.targetCustId = c.id;
    return true;
  }
  function requestMarkup(c) {
    const req = ensureCustomerRequest(c);
    return '<div class="fashion-brief-tags"><span>♡ ' + escapeHtml(STYLES[req.style].name) +
      '</span><span>⌂ ' + venueName(req.venue) + '</span><span>≤ ' + req.budget +
      ' Xu/bộ</span></div><p>' + escapeHtml(req.brief) + '</p>' +
      (c.isCouple ? '<small>Đơn cặp đôi · ngân sách tính cho mỗi bộ; doanh thu đơn ×2.</small>' : '');
  }
  function renderScore(targetId, result, isBride) {
    const box = document.getElementById(targetId);
    box.innerHTML = '';
    const summary = document.createElement('div');
    summary.className = 'fashion-score-head';
    const label = document.createElement('strong');
    label.textContent = (isBride ? 'Độ phù hợp ' : 'Catwalk hôm nay ') + result.score + '/100';
    const price = document.createElement('span');
    price.textContent = isBride ? (result.withinBudget ? '✓ Đúng ngân sách' : 'Vượt ngân sách') : 'Xem từng tiêu chí';
    price.className = isBride && !result.withinBudget ? 'fashion-warning' : '';
    summary.append(label, price);
    box.appendChild(summary);
    (result.breakdown || []).forEach(part => {
      const row = document.createElement('div');
      row.className = 'fashion-score-row';
      const name = document.createElement('span');
      name.textContent = part.label;
      const meter = document.createElement('span');
      meter.className = 'fashion-score-track';
      const fill = document.createElement('i');
      fill.style.width = Math.max(0, Math.min(100, part.score / (part.max || 1) * 100)) + '%';
      meter.appendChild(fill);
      const value = document.createElement('b');
      value.textContent = part.score + '/' + part.max;
      row.append(name, meter, value);
      box.appendChild(row);
    });
    const feedback = document.createElement('p');
    feedback.className = 'fashion-feedback';
    feedback.textContent = result.feedback;
    box.appendChild(feedback);
  }
  function drawFashionPreview(canvasId, outfit, modelId, height, identity) {
    const can = typeof canvasId === 'string' ? document.getElementById(canvasId) : canvasId;
    if (!can) return;
    can.width = 220;
    can.height = height || 280;
    const ctx = can.getContext('2d');
    ctx.clearRect(0,0,can.width,can.height);
    const shownIdentity = identity || {kind:'staff',index:Number(String(modelId || 'st4').replace('st',''))};
    can.dataset.identity = shownIdentity.kind + ':' + shownIdentity.index;
    can.dataset.dress = outfit.dress;
    can.setAttribute('role','img');
    const options = {x:4,y:8,width:212,height:can.height-18,
      outfit,modelId,identity:shownIdentity,images:IMGS,icons:ICON_IMGS,
      level:state.hiredStaff[modelId] || 1,showPodium:false};
    if (shownIdentity.kind === 'couple') window.MayHongPreview.drawCustomer(ctx,options);
    else window.MayHongPreview.draw(ctx,options);
  }
  function openBrideOrder(c) {
    if (typeof c === 'number') c = state.customers.find(x => x.id === c);
    if (!c || c.phase !== 'waitConsult' || c.needsConsultation === false || c.paid || c.lost) return false;
    brideOrderId = c.id;
    const best = bestDisplayedLook(c);
    setText('brideOrderTitle', 'Hẹn với ' + c.name);
    document.getElementById('brideOrderBrief').innerHTML = requestMarkup(c);
    setText('brideOrderLookName', 'Khách thử bộ từ bục ' + fashionModelName(best.modelId));
    setText('brideOrderPrice', 'Báo giá bộ này: ' + best.result.quote + ' Xu');
    drawFashionPreview('brideOrderCanvas',best.outfit,best.modelId,230,customerIdentity(c));
    renderScore('brideOrderScore',best.result,true);
    document.getElementById('btnApproveBrideLook').disabled = !best.result.accepted;
    document.getElementById('brideOrderHint').classList.toggle('hidden', state.fashionHelpSeen);
    document.getElementById('modalBrideOrder').classList.remove('hidden');
    updateHUD();
    return true;
  }
  function approveBrideLook() {
    const c = state.customers.find(x => x.id === brideOrderId && x.phase === 'waitConsult');
    if (!c) return false;
    const best = bestDisplayedLook(c);
    if (!lockCustomerLook(c,best.outfit,best.modelId,true)) return false;
    state.fashionHelpSeen = true;
    document.getElementById('modalBrideOrder').classList.add('hidden');
    brideOrderId = null;
    dispatchConsult(c);
    saveGame();
    updateHUD();
    return true;
  }
  function openDressUpModal(customerId) {
    const c = typeof customerId === 'number' ? state.customers.find(x => x.id === customerId && x.phase === 'waitConsult') : null;
    if (typeof customerId === 'number' && (!c || c.needsConsultation === false)) return false;
    brideOrderId = c ? c.id : null;
    if (c) {
      const best = bestDisplayedLook(c);
      state.duModelId = best.modelId;
      fashionDraft = copyFashionOutfit(c.assignedOutfit || best.outfit);
      document.getElementById('modalBrideOrder').classList.add('hidden');
    } else fashionDraft = copyFashionOutfit(getModelOutfit(state.duModelId || 'st4'));
    if (!['dress','hair','veil'].includes(state.duTab)) state.duTab = 'dress';
    document.getElementById('modalDressUp').classList.remove('hidden');
    renderDressUp();
    updateHUD();
  }
  function changeFashionModel(id) {
    if (!state.hiredStaff[id]) return;
    state.duModelId = id;
    if (brideOrderId === null) fashionDraft = copyFashionOutfit(getModelOutfit(id));
    renderDressUp();
  }
  function selectFashionItem(slot, id) {
    const item = (WARDROBE[slot] || []).find(x => x.id === id);
    if (!item || !['dress','hair','veil'].includes(slot) || !fashionDraft) return false;
    if (!state.unlockedItems.includes(id)) {
      if (state.coins < item.cost) { showToast('Cần ' + item.cost + ' Xu để mở món này.'); return false; }
      state.coins -= item.cost;
      state.unlockedItems.push(id);
      saveGame();
      showToast('Đã mở ' + item.name + ' · dùng lại miễn phí.');
      sfxCoin();
    }
    fashionDraft[slot] = id;
    fashionDraft.mode = 'full';
    updateHUD();
    renderDressUp();
    return true;
  }
  function renderDressUp() {
    const models = STAFF_DEFS.filter(s => s.role === 'model' && state.hiredStaff[s.id]);
    if (!models.some(m => m.id === state.duModelId)) state.duModelId = models[0].id;
    if (!fashionDraft) fashionDraft = copyFashionOutfit(getModelOutfit(state.duModelId));
    const c = state.customers.find(x => x.id === brideOrderId && x.phase === 'waitConsult');
    const picker = document.getElementById('dressUpModelPicker');
    picker.innerHTML = '';
    models.forEach(m => {
      const option = document.createElement('option');
      option.value = m.id;
      option.textContent = getStaffName(m) + ' · cấp ' + state.hiredStaff[m.id];
      option.selected = state.duModelId === m.id;
      picker.appendChild(option);
    });
    const modelName = fashionModelName(state.duModelId);
    const ev = evaluateOutfit(fashionDraft);
    const result = c ? assessCustomerLook(c,fashionDraft,state.duModelId) :
      FASHION.evaluateCatwalk(fashionDraft,CATWALK_THEMES[(state.day-1)%4],state.duModelId,state.hiredStaff[state.duModelId]);
    setText('dressUpTitle',c ? 'Phối đồ cho ' + c.name : 'Xưởng phối đồ');
    const brief = document.getElementById('dressUpBrief');
    brief.classList.toggle('hidden',!c);
    if (c) brief.innerHTML = requestMarkup(c);
    setText('dressUpModelInfo',c ? 'Giữ khuôn mặt và tóc gốc của khách · Bục tham khảo: ' + modelName
      : modelName + ' · ' + STAFF_DEFS.find(s => s.id === state.duModelId).desc);
    setText('dressUpPickerLabel',c ? 'Bục tham khảo' : 'Người mẫu');
    document.getElementById('modelRenameControls').classList.toggle('hidden',!!c);
    document.getElementById('inputRenameModel').value = modelName;
    setText('previewStyleBadge',ev.style.name);
    setText('previewSummary',FASHION.quote(fashionDraft) + ' Xu / bộ');
    setText('previewSetBonus',['dress','hair','veil'].map(slot => WARDROBE[slot].find(i=>i.id===fashionDraft[slot]).name).join(' · '));
    setText('dressUpCoins',state.coins.toLocaleString('vi-VN') + ' Xu');
    setText('btnAssignPodium',c ? 'Duyệt bộ & mời thử' : 'Lưu lên bục');
    document.getElementById('btnAssignPodium').disabled = !!c && !result.accepted;
    setText('dressUpActionHint',c ? 'Đạt ít nhất 65 điểm và đúng ngân sách để duyệt bộ.' : 'Chọn từng món, rồi lưu. Giá mở khóa chỉ trả một lần.');
    drawFashionPreview('dressPreviewCanvas',fashionDraft,state.duModelId,280,c ? customerIdentity(c) : null);
    renderScore('dressUpScore',result,!!c);
    document.querySelectorAll('[data-du-tab]').forEach(t => {
      const active = t.getAttribute('data-du-tab') === state.duTab;
      t.classList.toggle('active',active);
      t.setAttribute('aria-selected',String(active));
    });
    const grid = document.getElementById('dressUpItemsGrid');
    grid.innerHTML = '';
    WARDROBE[state.duTab].forEach(item => {
      const owned = state.unlockedItems.includes(item.id);
      const selected = fashionDraft[state.duTab] === item.id;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'fashion-item' + (selected ? ' selected' : '');
      button.setAttribute('aria-pressed',String(selected));
      button.dataset.itemId = item.id;
      button.setAttribute('aria-label',item.name + ' · ' + (owned ? 'Đã sở hữu' : 'Mở khóa ' + item.cost + ' Xu'));
      const isDress = state.duTab === 'dress';
      const pic = document.createElement(isDress ? 'canvas' : state.duTab==='hair' ? 'span' : ITEM_ICONS[item.id] ? 'img' : 'span');
      if (isDress) {
        pic.width=180; pic.height=180; pic.className='fashion-garment-thumb';
        pic.setAttribute('aria-hidden','true');
        window.MayHongPreview.drawGarmentThumbnail(pic.getContext('2d'),{width:180,height:180,dressId:item.id,images:IMGS});
      } else if (state.duTab==='hair') {
        pic.className='fashion-starter-icon fashion-hair-ornament';
        pic.textContent=({h0:'—',h1:'🌼',h2:'🎀',h3:'🐚',h4:'🍃'})[item.id];
      } else if (ITEM_ICONS[item.id]) { pic.src = ITEM_ICONS[item.id]; pic.alt = ''; }
      else { pic.className = 'fashion-starter-icon'; pic.textContent = '🤍'; }
      const name = document.createElement('strong'); name.textContent = item.name;
      const style = document.createElement('small'); style.textContent = STYLES[item.style].name;
      const action = document.createElement('span'); action.className = 'fashion-item-action';
      action.textContent = selected ? '✓ Đã chọn' : owned ? 'Chọn món này' : 'Mở khóa · ' + item.cost + ' Xu';
      button.append(pic,name,style,action);
      button.addEventListener('click',() => { sfxClick(); selectFashionItem(state.duTab,item.id); });
      grid.appendChild(button);
    });
  }
  function finishFashionDraft() {
    if (!fashionDraft) return false;
    const c = state.customers.find(x => x.id === brideOrderId && x.phase === 'waitConsult');
    if (brideOrderId !== null && !c) return false;
    if (c) {
      if (!lockCustomerLook(c,fashionDraft,state.duModelId,true)) return false;
      state.fashionHelpSeen = true;
      dispatchConsult(c);
      showToast('Đã chốt bộ ' + c.fashionScore + ' điểm · Mời khách thử váy!');
    } else {
      state.modelOutfits[state.duModelId] = copyFashionOutfit(fashionDraft);
      if (!state.podiumModels.includes(state.duModelId)) {
        const index = state.podiumModels.findIndex((m,i)=>i<state.unlockedPodiums && !m);
        state.podiumModels[index >= 0 ? index : 0] = state.duModelId;
      }
      showToast('Đã lưu váy, phụ kiện tóc và voan lên bục.');
    }
    fashionDraft = null;
    brideOrderId = null;
    closePanel('modalDressUp');
    saveGame();
    sfxWin();
    return true;
  }
  function cancelFashionDraft() {
    const customerId = brideOrderId;
    fashionDraft = null;
    brideOrderId = null;
    closePanel('modalDressUp');
    if (customerId !== null) openBrideOrder(customerId);
  }
  function recordBridalAlbum(c, hearts) {
    if (!c.paid || c.albumRecorded || !c.assignedOutfit || !c.request) return false;
    const id = state.day + '-' + c.id;
    c.albumRecorded = true;
    if (state.bridalAlbum.some(entry => entry.id === id)) return false;
    const result = prepareCustomerLook(c);
    state.bridalAlbum.push({id,day:state.day,customerName:c.name,isCouple:!!c.isCouple,
      identity:customerIdentity(c),needsConsultation:c.needsConsultation !== false,
      request:JSON.parse(JSON.stringify(c.request)),outfit:copyFashionOutfit(c.assignedOutfit),
      modelId:c.assignedModelId,score:c.fashionScore,stars:result.stars,quote:c.quotePrice,
      earnedHearts:hearts,collectionKey:result.styleId,createdAt:new Date().toISOString()});
    if (state.bridalAlbum.length > 120) state.bridalAlbum.shift();
    return true;
  }
  function openAlbum() {
    albumLimit = 12;
    document.getElementById('overlayDayEnd').classList.add('hidden');
    document.getElementById('modalAlbum').classList.remove('hidden');
    renderAlbum();
    updateHUD();
  }
  function storyRequirement(story) {
    return state.bridalAlbum.filter(entry => !story.venue || entry.request.venue === story.venue).length >= story.required;
  }
  function unlockStory(id) {
    const story = FASHION_STORIES.find(s=>s.id===id);
    if (!story || state.unlockedStories.includes(id) || !storyRequirement(story) || state.hearts < story.cost) return false;
    state.hearts -= story.cost;
    state.unlockedStories.push(id);
    saveGame();
    renderAlbum();
    updateHUD();
    sfxWin();
    return true;
  }
  function renderAlbum() {
    setText('albumSubtitle',state.bridalAlbum.length + '/120 kỷ niệm gần nhất · ' + state.hearts + ' tim');
    document.querySelectorAll('[data-album-tab]').forEach(b => {
      const active = b.dataset.albumTab === albumTab;
      b.classList.toggle('active',active);
      b.setAttribute('aria-selected',String(active));
    });
    document.getElementById('albumPhotos').classList.toggle('hidden',albumTab !== 'photos');
    document.getElementById('albumStories').classList.toggle('hidden',albumTab !== 'stories');
    const collection = document.getElementById('albumCollection');
    collection.innerHTML = '';
    const collected = new Set(state.bridalAlbum.map(entry => entry.collectionKey || evaluateOutfit(entry.outfit).styleId));
    const title = document.createElement('strong'); title.textContent = 'Phong cách trong album · ' + collected.size + '/5';
    collection.appendChild(title);
    const badges = document.createElement('div'); badges.className = 'fashion-collection-badges';
    Object.values(STYLES).forEach(style => {
      const badge = document.createElement('span'); badge.className = collected.has(style.id) ? 'collected' : '';
      badge.textContent = (collected.has(style.id) ? '✓ ' : '○ ') + style.name;
      badges.appendChild(badge);
    });
    collection.appendChild(badges);
    const grid = document.getElementById('albumGrid');
    grid.innerHTML = '';
    if (!state.bridalAlbum.length) {
      const empty = document.createElement('p'); empty.className = 'fashion-empty';
      empty.textContent = 'Kỷ niệm đầu tiên đang chờ bạn. Hoàn thành thanh toán cho khách mua nhanh hoặc khách thử váy để lưu vào album.';
      grid.appendChild(empty);
    }
    state.bridalAlbum.slice(-albumLimit).reverse().forEach(entry => {
      const card = document.createElement('article'); card.className = 'album-card';
      const canvas = document.createElement('canvas'); canvas.setAttribute('aria-label','Bộ váy của ' + entry.customerName);
      const name = document.createElement('h3'); name.textContent = entry.customerName;
      const caption = document.createElement('p'); caption.textContent = 'Ngày ' + entry.day + ' · ' + venueName(entry.request.venue);
      const score = document.createElement('strong'); score.textContent = '★'.repeat(entry.stars) + '☆'.repeat(3-entry.stars) + ' · ' + entry.score + '/100';
      const price = document.createElement('small'); price.textContent = entry.quote + ' Xu/bộ · +' + entry.earnedHearts + ' tim';
      card.append(canvas,name,caption,score,price);
      grid.appendChild(card);
      drawFashionPreview(canvas,entry.outfit,entry.modelId,255,albumIdentity(entry));
    });
    document.getElementById('btnMoreAlbum').classList.toggle('hidden',state.bridalAlbum.length <= albumLimit);
    renderStoryShelf(document.getElementById('albumStories'));
  }
  function bindFashionButtons() {
    const toast = document.getElementById('toast');
    toast.classList.add('fashion-toast');
    document.querySelector('.phone-shell').appendChild(toast);
    document.getElementById('dressUpModelPicker').addEventListener('change',e=>changeFashionModel(e.target.value));
    document.getElementById('btnCloseBrideOrder').addEventListener('click',()=>{ brideOrderId=null; closePanel('modalBrideOrder'); });
    document.getElementById('btnApproveBrideLook').addEventListener('click',approveBrideLook);
    document.getElementById('btnStyleForBride').addEventListener('click',()=>openDressUpModal(brideOrderId));
    document.getElementById('btnAlbum').addEventListener('click',openAlbum);
    document.getElementById('btnCloseAlbum').addEventListener('click',()=>closePanel('modalAlbum'));
    document.getElementById('btnMoreAlbum').addEventListener('click',()=>{albumLimit+=12;renderAlbum();});
    document.querySelectorAll('[data-album-tab]').forEach(b=>b.addEventListener('click',()=>{albumTab=b.dataset.albumTab;renderAlbum();}));
    document.getElementById('catwalkModelPicker').addEventListener('change',e=>{
      if (state.catwalkRunning) return;
      state.duModelId=e.target.value;
      openCatwalkModal();
    });
    document.getElementById('btnCatwalkDressUp').addEventListener('click',()=>{
      if (state.catwalkRunning) return;
      document.getElementById('modalCatwalk').classList.add('hidden');
      openDressUpModal();
    });
  }


  // MODAL: 10 STAFF
  function openStaffModal(tab) {
    if (tab) state.staffTab = tab;
    document.getElementById('modalStaff').classList.remove('hidden');
    renderStaffModal();
  }

  function renderStaffModal() {
    document.querySelectorAll('[data-st-tab]').forEach(t =>
      t.classList.toggle('active', t.getAttribute('data-st-tab') === state.staffTab));
    const list = document.getElementById('staffList');
    list.innerHTML = '';
    STAFF_DEFS.filter(s => s.role === state.staffTab).forEach(s => {
      const lv = state.hiredStaff[s.id] || 0;
      const row = document.createElement('div');
      row.className = 'rounded-2xl border-2 border-[#EBC7D6] bg-white p-2.5 flex items-center gap-2.5';
      const portrait = document.createElement('canvas');
      portrait.width = 80; portrait.height = 96;
      portrait.className = 'w-12 h-14 shrink-0 rounded-xl bg-[#FFF3F7] border border-[#EBC7D6]';
      drawGridSprite(portrait.getContext('2d'), IMGS.staff_10, 5, 2, s.idx, 40, 92, 88, 0, false);
      const info = document.createElement('div');
      info.className = 'min-w-0 flex-1';
      const name = document.createElement('div');
      name.className = 'font-display font-bold text-sm text-[#4A2C2A]';
      name.textContent = getStaffName(s) + (lv ? ' · Lv.' + lv : '');
      const current = document.createElement('div');
      current.className = 'staff-benefit';
      current.textContent = staffMetricText(s.id, Math.max(1, lv));
      info.append(name, current);
      if (lv && lv < 5) {
        const next = document.createElement('div');
        next.className = 'staff-next';
        next.textContent = 'Lv.' + (lv + 1) + ': ' + staffMetricText(s.id, lv + 1);
        info.appendChild(next);
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lace-btn ' + (!lv ? 'primary ' : '') + 'px-2.5 py-2 text-xs font-bold shrink-0';
      const cost = lv ? 70 * lv : s.cost;
      button.textContent = lv >= 5 ? 'Tối đa ★' : (lv ? 'Nâng ' : 'Thuê ') + cost + ' Xu';
      button.disabled = lv >= 5 || state.coins < cost;
      button.addEventListener('click', () => {
        if ((state.hiredStaff[s.id] || 0) !== lv || lv >= 5 || state.coins < cost) return;
        state.coins -= cost;
        state.hiredStaff[s.id] = lv + 1;
        onManagementEvent('upgrade', {type:'staff', id:s.id});
        saveGame(); updateHUD(); sfxWin(); renderStaffModal();
        showToast(lv ? getStaffName(s) + ' đã lên Lv.' + (lv + 1) + '!' : 'Đã tuyển ' + getStaffName(s) + '!');
      });
      row.append(portrait, info, button);
      list.appendChild(row);
    });
  }
  function addDecorCard(list, label, description, cost, disabled, owned, action) {
    const card = document.createElement('div');
    card.className = 'rounded-2xl border-2 border-[#EBC7D6] bg-white p-3 flex items-center justify-between gap-2';
    const info = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'font-display font-bold text-sm text-[#4A2C2A]';
    title.textContent = label;
    const desc = document.createElement('div');
    desc.className = 'text-[11px] text-[#6B4A50]';
    desc.textContent = description;
    info.append(title, desc);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lace-btn primary px-3 py-2 text-xs font-bold shrink-0';
    button.textContent = owned ? 'Đã có ✓' : cost + ' Xu';
    button.disabled = disabled || owned || state.coins < cost;
    button.addEventListener('click', action);
    card.append(info, button);
    list.appendChild(card);
  }
  function renderDecorModal() {
    const list = document.getElementById('decorList');
    list.innerHTML = '';
    const note = document.createElement('div');
    note.className = 'decor-note';
    note.textContent = 'Phòng thử: ' + state.unlockedBooths + '/4 · Mỗi phòng 1 khách. Mở thêm phòng giúp giảm hàng chờ.';
    list.appendChild(note);
    SHOP_LEVELS.filter(x => x.lv > 1).forEach(x => {
      addDecorCard(list, 'Cấp ' + x.lv + ': ' + x.name, x.desc, x.cost,
        state.shopLevel !== x.lv - 1, state.shopLevel >= x.lv, () => {
          if (state.shopLevel !== x.lv - 1 || state.coins < x.cost) return;
          state.coins -= x.cost;
          state.shopLevel = x.lv;
          onManagementEvent('upgrade', {type:'shop'});
          saveGame(); updateHUD(); sfxWin(); renderDecorModal();
          showToast('Đã nâng cấp thành ' + x.name + '!');
        });
    });
    if (state.unlockedBooths < 4) {
      const index = state.unlockedBooths;
      const cost = BOOTH_COSTS[index];
      addDecorCard(list, '🚪 Mở phòng thử số ' + (index + 1),
        'Thêm 1 khách được thử cùng lúc · Giảm thời gian xếp hàng.', cost, false, false, () => {
          if (state.unlockedBooths !== index || state.coins < cost) return;
          state.coins -= cost;
          state.unlockedBooths++;
          onManagementEvent('upgrade', {type:'booth'});
          saveGame(); updateHUD(); sfxWin(); renderDecorModal();
          showToast('Đã mở phòng thử số ' + (index + 1) + '!');
        });
    }
    if (state.unlockedPodiums < 4) {
      const index = state.unlockedPodiums;
      const cost = PODIUM_COSTS[index];
      addDecorCard(list, '✨ Mở bục người mẫu số ' + (index + 1),
        'Trưng bày thêm một phong cách. Thuê người mẫu rồi chạm dấu + để xếp lên bục.', cost, false, false, () => {
          if (state.unlockedPodiums !== index || state.coins < cost) return;
          state.coins -= cost;
          state.unlockedPodiums++;
          onManagementEvent('upgrade', {type:'podium'});
          saveGame(); updateHUD(); sfxWin(); renderDecorModal();
          showToast('Đã mở bục số ' + (index + 1) + '!');
        });
    }
  }


  // MODAL: CATWALK SHOW — visible scoring, saved outfit, one rewarded turn per day.
  const CATWALK_THEMES = ['tl', 'cc', 'bb', 'hg'];
  function openCatwalkModal() {
    document.getElementById('modalCatwalk').classList.remove('hidden');
    document.getElementById('catwalkResultBox').classList.add('hidden');
    const theme = CATWALK_THEMES[(state.day-1)%4];
    setText('catwalkThemeText','Chủ đề hôm nay: ' + STYLES[theme].name);
    const models = STAFF_DEFS.filter(s=>s.role==='model' && state.hiredStaff[s.id]);
    if (!models.some(s=>s.id===state.duModelId)) state.duModelId = models[0].id;
    const picker = document.getElementById('catwalkModelPicker');
    picker.innerHTML = '';
    models.forEach(model=>{
      const option = document.createElement('option');
      option.value=model.id;
      option.textContent=getStaffName(model) + ' · cấp ' + state.hiredStaff[model.id];
      option.selected=model.id===state.duModelId;
      picker.appendChild(option);
    });
    const result = FASHION.evaluateCatwalk(getModelOutfit(state.duModelId),theme,state.duModelId,state.hiredStaff[state.duModelId]);
    setText('catwalkModelNote','Đại diện: ' + fashionModelName(state.duModelId) + ' · Mốc đối thủ: ' + (70 + Math.min(15,state.day*2)) + '/100');
    renderScore('catwalkScorePreview',result,false);
    updateCatwalkAvailability();
    if (state.catwalkPending && state.catwalkPending.day===state.day && !state.catwalkRunning) finishCatwalkShow();
    drawCatwalk(0);
    updateHUD();
  }
  function drawCatwalk(progress) {
    const can=document.getElementById('catwalkCanvas');
    const ctx=can.getContext('2d');
    can.width=480;can.height=270;
    ctx.fillStyle='#f8e4ed';ctx.fillRect(0,0,480,270);
    if (IMGS.catwalk.complete && IMGS.catwalk.naturalWidth) ctx.drawImage(IMGS.catwalk,0,0,480,270);
    const pending=state.catwalkRunning ? state.catwalkPending : null;
    const modelId=pending && pending.modelId || state.duModelId || 'st4';
    const outfit=pending && pending.outfit || getModelOutfit(modelId);
    const y=145 + progress*95;
    const scale=.55 + progress*.55;
    drawLayeredModel(ctx,240,y,150*scale,modelId,outfit);
  }
  function updateCatwalkAvailability() {
    const eligible=state.catwalkRewardDay!==state.day;
    setText('catwalkRewardNote',eligible ? 'Còn 1 lượt nhận thưởng hôm nay · Thắng 180 Xu, khích lệ 35 Xu.' : 'Đã nhận thưởng hôm nay · Bạn vẫn có thể diễn thử miễn phí.');
    setText('btnRunCatwalk',eligible ? '🎬 Thi lượt hôm nay' : '🎬 Diễn thử (không thưởng)');
    document.getElementById('catwalkModelPicker').disabled=state.catwalkRunning;
    document.getElementById('btnCatwalkDressUp').disabled=state.catwalkRunning;
  }
  function calculateCatwalkResult() {
    const theme=CATWALK_THEMES[(state.day-1)%4];
    const modelId=state.duModelId || 'st4';
    const outfit=copyFashionOutfit(getModelOutfit(modelId));
    const ev=FASHION.evaluateCatwalk(outfit,theme,modelId,state.hiredStaff[modelId]);
    const rival=70 + Math.min(15,state.day*2);
    const win=ev.score>=rival;
    const claimed=state.catwalkRewardDay!==state.day;
    return {day:state.day,modelId,outfit,styleId:ev.styleId,score:ev.score,rival,win,claimed,
      breakdown:ev.breakdown,feedback:ev.feedback,
      prize:claimed ? (win ? 180 : 35) : 0,rankGain:claimed ? (win ? 40 : 10) : 0,trophyGain:claimed && win ? 1 : 0};
  }
  function runCatwalkShow() {
    if (state.catwalkRunning || !state.introSeen) return false;
    const result=calculateCatwalkResult();
    state.catwalkPending=result;
    if (result.claimed) {
      state.catwalkRewardDay=state.day;
      state.coins+=result.prize;
      state.coinsToday+=result.prize;
      state.rankPoints+=result.rankGain;
      state.trophies+=result.trophyGain;
    }
    // The reward and lock are saved together before any animation frame.
    saveGame();
    state.catwalkRunning=true;
    state.catwalkTime=0;
    document.getElementById('btnRunCatwalk').disabled=true;
    document.getElementById('catwalkResultBox').classList.add('hidden');
    updateCatwalkAvailability();updateHUD();sfxWin();
    return true;
  }
  function finishCatwalkShow() {
    const result=state.catwalkPending;
    state.catwalkRunning=false;
    document.getElementById('btnRunCatwalk').disabled=false;
    updateCatwalkAvailability();
    if (!result) return;
    const box=document.getElementById('catwalkResultBox');
    box.innerHTML='<div class="font-display font-extrabold text-base text-[#A62B5C]">' +
      (result.win ? '🏆 Trình diễn xuất sắc!' : '💐 Mỗi lần phối là một lần tiến bộ!') + '</div>' +
      '<div class="mt-1">Điểm: <strong>' + result.score + '/100</strong> · Đối thủ: <strong>' + result.rival +
      '/100</strong></div><div class="font-bold text-[#7A4800] mt-1">' +
      (result.claimed ? 'Đã nhận +' + result.prize + ' Xu' + (result.trophyGain ? ' và 1 Cúp 🏆' : '') :
        'Lượt diễn thử · Không cộng Xu, cúp hoặc điểm xếp hạng') + '</div><div id="catwalkResultBreakdown"></div>';
    if (result.breakdown && result.breakdown.length) renderScore('catwalkResultBreakdown',result,false);
    box.classList.remove('hidden');
    updateHUD();
  }


  // MODAL: RANKING
  function renderRankModal() {
    const rows = [
      { name: 'Tiệm Váy Cưới Mây Hồng (Bạn)', pts: state.rankPoints, me: true },
      { name: 'Studio Ánh Trăng', pts: 380, me: false },
      { name: 'Nhà Mốt Hoa Hồng', pts: 240, me: false },
      { name: 'Tiệm Ren Trắng', pts: 150, me: false }
    ].sort((a,b) => b.pts - a.pts);
    const b = document.getElementById('rankBoard');
    b.innerHTML = '';
    rows.forEach((r, i) => {
      const d = document.createElement('div');
      d.className = 'rounded-xl px-3 py-2 border-2 flex items-center justify-between text-xs ' +
        (r.me ? 'bg-[#FFE8F1] border-[#D64B82] font-bold text-[#A62B5C]' : 'bg-white border-[#EBC7D6]');
      d.innerHTML = '<span>#' + (i+1) + ' ' + r.name + '</span><span class="font-display font-bold">' + r.pts + ' đ</span>';
      b.appendChild(d);
    });
  }

  // Main Animation Loop
  let lastT = 0;
  let rafId = null;
  function loop(ts) {
    if (!lastT) lastT = ts;
    const dt = Math.min(0.05, (ts - lastT) / 1000);
    lastT = ts;

    updateSim(dt);
    drawShop(ts / 1000);

    if (state.catwalkRunning && !document.hidden) {
      state.catwalkTime += dt;
      const p = Math.min(1, state.catwalkTime / 2.2);
      drawCatwalk(p);
      if (state.catwalkTime >= 2.4) finishCatwalkShow();
    }
    if (state.shiftStatus === 'active' && !isSimulationPaused()) {
      autosaveElapsed += dt;
      if (autosaveElapsed >= 5) { autosaveElapsed = 0; saveGame(); }
    }
    rafId = requestAnimationFrame(loop);
  }

  bindFashionButtons();
  bindStoryButtons();

  // Bind UI Buttons
  document.getElementById('btnIntroNext').addEventListener('click', () => {
    sfxClick();
    if (introIdx < INTRO_STEPS.length - 1) { introIdx++; renderIntro(); }
    else finishIntro();
  });
  document.getElementById('btnSkipIntro').addEventListener('click', () => { sfxClick(); finishIntro(); });


  document.getElementById('btnStartNextDay').addEventListener('click', () => { sfxClick(); advanceDay(); });
  document.getElementById('btnEndToDecor').addEventListener('click', () => { sfxClick(); openDecor(); });
  document.getElementById('btnEnterShop').addEventListener('click', () => { sfxBell(); enterShop(); });
  document.getElementById('btnShowExterior').addEventListener('click', () => { sfxClick(); showExteriorScreen(); });


  document.getElementById('btnNavDressUp').addEventListener('click', () => { sfxClick(); openDressUpModal(); });
  document.getElementById('btnCloseDressUp').addEventListener('click', () => { sfxClick(); cancelFashionDraft(); });
  document.querySelectorAll('[data-du-tab]').forEach(t => {
    t.addEventListener('click', () => { sfxClick(); state.duTab = t.getAttribute('data-du-tab'); renderDressUp(); });
  });
  document.getElementById('btnAssignPodium').addEventListener('click', finishFashionDraft);

  document.getElementById('btnNavStaff').addEventListener('click', () => { sfxClick(); openStaffModal(); });
  document.getElementById('btnCloseStaff').addEventListener('click', () => { sfxClick(); closePanel('modalStaff'); });
  document.querySelectorAll('[data-st-tab]').forEach(t => {
    t.addEventListener('click', () => { sfxClick(); state.staffTab = t.getAttribute('data-st-tab'); renderStaffModal(); });
  });


  document.getElementById('btnNavDecor').addEventListener('click', () => { sfxClick(); openDecor(); });
  document.getElementById('btnCloseDecor').addEventListener('click', () => { sfxClick(); closePanel('modalDecor'); });


  document.getElementById('btnNavCatwalk').addEventListener('click', () => { sfxClick(); openCatwalkModal(); });
  document.getElementById('btnCloseCatwalk').addEventListener('click', () => { sfxClick(); if (state.catwalkRunning) finishCatwalkShow(); closePanel('modalCatwalk'); });
  document.getElementById('btnRunCatwalk').addEventListener('click', runCatwalkShow);

  document.getElementById('btnNavRank').addEventListener('click', () => {
    sfxClick();
    document.getElementById('confirmResetBox').classList.add('hidden');
    document.getElementById('modalRank').classList.remove('hidden');
    renderRankModal();
  });
  document.getElementById('btnCloseRank').addEventListener('click', () => { sfxClick(); closePanel('modalRank'); });

  document.getElementById('btnReplayIntro').addEventListener('click', () => {
    sfxClick();
    openIntroStory('modalRank');
  });

  document.getElementById('btnExportJson').addEventListener('click', exportProgress);

  document.getElementById('btnAskReset').addEventListener('click', () => {
    sfxClick();
    document.getElementById('confirmResetBox').classList.remove('hidden');
  });
  document.getElementById('btnCancelReset').addEventListener('click', () => {
    sfxClick();
    document.getElementById('confirmResetBox').classList.add('hidden');
  });
  document.getElementById('btnSaveModelName').addEventListener('click', () => {
    const val = document.getElementById('inputRenameModel').value.trim().slice(0, 40);
    if (!val) { showToast('Hãy nhập tên cho người mẫu nhé!'); return; }
    state.customModelNames[state.duModelId] = val;
    saveGame(); sfxClick(); renderDressUp();
    showToast('Đã đổi tên người mẫu thành "' + val + '"!');
  });

  document.getElementById('btnSwitchAccount').addEventListener('click', () => {
    sfxClick();
    saveGame();
    hideAllPanels();
    document.getElementById('overlayLogin').classList.remove('hidden');
    drawLoginLogo();
  });

  document.getElementById('btnDoReset').addEventListener('click', () => {
    sfxClick();
    try { localStorage.removeItem(getSaveKey()); } catch (e) {}
    resetStateDefaults();
    hideAllPanels();
    introIdx = 0;
    document.getElementById('overlayIntro').classList.remove('hidden');
    updateHUD(); renderIntro();
  });

  document.getElementById('btnMute').addEventListener('click', () => { state.muted = !state.muted; saveGame(); updateHUD(); });
  window.addEventListener('resize', resizeShopCanvas);

  function drawLoginLogo() {
    const c = document.getElementById('loginLogoCanvas');
    if (!c) return;
    const x = c.getContext('2d');
    x.clearRect(0, 0, 140, 140);
    drawGridSprite(x, IMGS.owner_exp, 2, 2, 0, 70, 134, 128, 0, false);
  }


  function enterGameAs(username) {
    currentUser = username;
    try { localStorage.setItem(LAST_USER_KEY, username); } catch (e) {}
    loadSave();
    hideAllPanels();
    setText('rankAccountInfo', '👤 Hồ sơ: ' + (username === 'guest' ? 'Khách' : username));
    resizeShopCanvas();
    updateHUD();
    if (!state.introSeen) {
      introIdx = 0;
      document.getElementById('overlayIntro').classList.remove('hidden');
      renderIntro();
    } else {
      showExteriorScreen();
    }
  }


  document.getElementById('tabLoginMode').addEventListener('click', () => {
    authMode = 'login';
    document.getElementById('tabLoginMode').classList.add('active');
    document.getElementById('tabRegMode').classList.remove('active');
    document.getElementById('btnAuthSubmit').textContent = '✨ Đăng Nhập & Vào Tiệm';
    document.getElementById('authError').classList.add('hidden');
  });
  document.getElementById('tabRegMode').addEventListener('click', () => {
    authMode = 'register';
    document.getElementById('tabRegMode').classList.add('active');
    document.getElementById('tabLoginMode').classList.remove('active');
    document.getElementById('btnAuthSubmit').textContent = '🎀 Tạo Tài Khoản & Bắt Đầu';
    document.getElementById('authError').classList.add('hidden');
  });
  document.getElementById('btnAuthSubmit').addEventListener('click', () => {
    const u = document.getElementById('authUser').value.trim().toLowerCase();
    const p = document.getElementById('authPass').value.trim();
    const err = document.getElementById('authError');
    if (u.length < 2 || p.length < 2) {
      err.textContent = 'Tên tài khoản và mật khẩu cần ít nhất 2 ký tự nhé!';
      err.classList.remove('hidden'); return;
    }
    let accounts = {};
    try { accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}'); } catch (e) {}
    if (authMode === 'register') {
      if (accounts[u]) {
        err.textContent = 'Tài khoản này đã tồn tại, bạn hãy chuyển sang Đăng nhập!';
        err.classList.remove('hidden'); return;
      }
      accounts[u] = p;
      try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); } catch (e) {}
      err.classList.add('hidden');
      sfxWin();
      enterGameAs(u);
    } else {
      if (!accounts[u] || accounts[u] !== p) {
        err.textContent = 'Sai tên tài khoản hoặc mật khẩu (nếu mới chơi hãy chọn Đăng ký mới).';
        err.classList.remove('hidden'); return;
      }
      err.classList.add('hidden');
      sfxClick();
      enterGameAs(u);
    }
  });
  document.getElementById('btnPlayGuest').addEventListener('click', () => {
    sfxClick();
    enterGameAs('guest');
  });


  async function applyExternalConfig() {
    if (location.protocol === 'file:') return;
    try {
      const res = await fetch('./game-config.json?v=9', { cache: 'no-store' });
      if (!res.ok) return;
      const cfg = await res.json();
      if (cfg.balance) {
        if (typeof cfg.balance.startCoins === 'number' && state.day === 1 && !state.introSeen) state.coins = cfg.balance.startCoins;
        if (Array.isArray(cfg.balance.podiumCosts) && cfg.balance.podiumCosts.length === 4) {
          for (let i = 0; i < 4; i++) PODIUM_COSTS[i] = cfg.balance.podiumCosts[i];
        }
        if (Array.isArray(cfg.balance.shopLevelCosts) && cfg.balance.shopLevelCosts.length === 4) {
          for (let i = 0; i < 4; i++) SHOP_LEVELS[i].cost = cfg.balance.shopLevelCosts[i];
        }
      }
      if (cfg.assets && typeof cfg.assets === 'object') {
        Object.keys(cfg.assets).forEach(k => { if (cfg.assets[k] && IMGS[k]) IMGS[k].src = cfg.assets[k]; });
      }
      updateHUD();
      if (!state.introSeen) renderIntro();
    } catch (e) {}
  }

  let gameInitialized = false;
  window.onload = function() {
    if (gameInitialized) return;
    gameInitialized = true;
    applyExternalConfig();
    resizeShopCanvas();
    document.getElementById('overlayIntro').classList.add('hidden');
    document.getElementById('overlayLogin').classList.remove('hidden');
    try {
      const lastU = localStorage.getItem(LAST_USER_KEY);
      if (lastU && lastU !== 'guest') document.getElementById('authUser').value = lastU;
    } catch (e) {}
    setTimeout(drawLoginLogo, 80);
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  };
  bindManagementButtons();
  // The bottom-of-body script is ready before large illustrations finish loading.
  // A later native load event must not reopen the login screen during play.
  characterPreviewsReady = true;
  window.onload();
})();
