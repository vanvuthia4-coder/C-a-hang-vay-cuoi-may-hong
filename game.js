(function() {
  'use strict';

  const ACCOUNTS_KEY = 'may_hong_accounts_v1';
  const LAST_USER_KEY = 'may_hong_last_user_v1';
  let currentUser = 'guest';
  let authMode = 'login';
  function getSaveKey() { return 'may_hong_save_' + currentUser; }

  // Original game artwork, bundled locally for offline use.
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
    solo_10:   "assets/image_2578eda2371b.png",
    couples_5: "assets/image_b1b928f01636.png",
    staff_10:  "assets/image_a28bf67d5ca6.png",
    dress_tl:  "assets/image_fedf135871bf.png",
    dress_cc:  "assets/image_0ad8b30fd662.png",
    dress_bb:  "assets/image_e45f1b692cfa.png",
    dress_hg:  "assets/image_c23383943681.png"
  };

  const IMGS = {};
  Object.keys(ASSET_URLS).forEach(k => {
    const im = new Image();
    im.src = ASSET_URLS[k];
    IMGS[k] = im;
  });
  const ICON_IMGS = {};
  Object.keys(ITEM_ICONS).forEach(k => {
    const im = new Image();
    im.src = ITEM_ICONS[k];
    ICON_IMGS[k] = im;
  });

  // 5 Intro Story Frames
  const INTRO_STEPS = [
    { panel: 0, exp: 2, text: 'Cuối cùng mình cũng cầm trên tay chìa khóa tiệm váy cưới cũ của bà ngoại rồi… Nhưng nơi này đúng là đã xuống cấp nhiều quá.' },
    { panel: 1, exp: 1, text: 'Ôi trời, tường bong tróc hết cả, chỉ còn đúng 1 phòng thay đồ dùng được và 1 chiếc váy cưới trắng 1★ đơn giản nhất trên bục gỗ cũ!' },
    { panel: 2, exp: 0, text: 'Không sao cả! Chỉ cần chiếc váy này còn sạch đẹp và mình còn thước dây trong tay, Tiệm Mây Hồng chắc chắn sẽ sống lại từ hôm nay.' },
    { panel: 3, exp: 3, text: 'Mình sẽ gom góp từng đồng xu để sửa sang tiệm, mở đủ 4 bục trưng bày, tuyển 10 nhân viên và tiến tới Tuần Lễ Thời Trang Váy Cưới!' },
    { panel: 3, exp: 0, text: 'A, tiếng chuông cửa vang lên rồi kìa! Hít một hơi thật sâu nào — chính thức mở cửa Ngày 1 thôi!' }
  ];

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
      { id: 'h0', name: 'Tóc xõa cơ bản', style: 'simple', cost: 0 },
      { id: 'h1', name: 'Tóc búi thấp hoa ngọc', style: 'tl', cost: 40 },
      { id: 'h2', name: 'Tóc xoăn nâu hồng cài nơ', style: 'cc', cost: 65 },
      { id: 'h3', name: 'Tóc tết sóng vàng vỏ sò', style: 'bb', cost: 70 },
      { id: 'h4', name: 'Tóc búi tết cài lá vàng 5★', style: 'hg', cost: 130 }
    ],
    dress: [
      { id: 'd0', name: 'Váy trắng 1★ đơn giản', style: 'simple', cost: 0 },
      { id: 'd1', name: 'Váy Bliss Hoa Nổi', style: 'tl', cost: 90 },
      { id: 'd2', name: 'Váy Công Chúa Mây Hồng', style: 'cc', cost: 160 },
      { id: 'd3', name: 'Váy Voan Gió Biển', style: 'bb', cost: 180 },
      { id: 'd4', name: 'Váy Nữ Hoàng Ánh Kim 5★', style: 'hg', cost: 360 }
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
    { id: 'st2', idx: 2, role: 'server',  name: 'Mai Phương', cost: 85,  desc: 'Tự động đón & dẫn khách đi chọn váy' },
    { id: 'st3', idx: 3, role: 'server',  name: 'Thảo Vy',    cost: 165, desc: 'Tự động đón khách + mời trà (+1 💖/đơn)' },
    { id: 'st4', idx: 4, role: 'model',   name: 'Bảo Trâm',   cost: 0,   desc: 'Người mẫu khởi đầu · Dễ thương', pref: 'cc' },
    { id: 'st5', idx: 5, role: 'model',   name: 'Ngọc Lan',   cost: 85,  desc: 'Chuyên Thanh lịch · +15% Xu bán váy', pref: 'tl' },
    { id: 'st6', idx: 6, role: 'model',   name: 'Yến Nhi',    cost: 135, desc: 'Chuyên Bãi biển · Khách ghé nhanh hơn', pref: 'bb' },
    { id: 'st7', idx: 7, role: 'model',   name: 'Minh Thư',   cost: 210, desc: 'Người mẫu sàn diễn · +10% điểm Catwalk', pref: 'bb' },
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
    { lv: 1, name: 'Tiệm Cũ Rách Nát', cost: 0,   desc: 'Tường bong tróc, bụi bặm Ngày 1' },
    { lv: 2, name: 'Tiệm Kem Hồng Sạch Đẹp', cost: 90,  desc: 'Sơn tường pastel, vá sàn, xóa mạng nhện' },
    { lv: 3, name: 'Tiệm Phố Hoa Pastel', cost: 220, desc: 'Thêm đèn dây, bàn trà & sofa (+25% kiên nhẫn)' },
    { lv: 4, name: 'Nhà Mốt Mây Hồng 5★', cost: 420, desc: 'Đèn chùm pha lê, bục viền vàng (+25% Xu)' }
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
    'modalMissions', 'modalHelp', 'modalPause', 'modalImport'];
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
        text = consult ? 'Chạm khách có bong bóng hồng hoặc bấm Tư vấn để mời thử váy.'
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
      sCtx.font = '700 9px "Plus Jakarta Sans", sans-serif';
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
    const mode = outfit.mode || 'full';
    const dObj = WARDROBE.dress.find(x => x.id === outfit.dress) || WARDROBE.dress[0];
    const tObj = WARDROBE.top.find(x => x.id === outfit.top) || WARDROBE.top[0];
    const sObj = WARDROBE.skirt.find(x => x.id === outfit.skirt) || WARDROBE.skirt[0];
    const hObj = WARDROBE.hair.find(x => x.id === outfit.hair) || WARDROBE.hair[0];
    const vObj = WARDROBE.veil.find(x => x.id === outfit.veil) || WARDROBE.veil[0];
    const mainStyle = mode === 'mix' ? (sObj.style !== 'simple' ? sObj.style : tObj.style) : dObj.style;
    const isFullSet = (mainStyle !== 'simple');
    const isMixedCustom = !isFullSet && (mode === 'mix' || hObj.style !== mainStyle || vObj.style !== mainStyle);
    const st = STYLES[mainStyle] || STYLES.simple;
    const mixBonus = isMixedCustom ? 15 : 0;
    return { mode, styleId: mainStyle, style: st, isFullSet, isMixedCustom, basePay: Math.round(st.pay * (isFullSet ? 1.25 : 1)) + mixBonus };
  }

  // True Multi-Layer Mix-and-Match Chibi Renderer (Draws individual Veil + Skirt/Dress + Top + Hair!)
  function drawLayeredModel(ctx, cx, bottomY, totalH, modelId, outfit) {
    const ev = evaluateOutfit(outfit);
    const stDef = STAFF_DEFS.find(x => x.id === modelId) || STAFF_DEFS[4];
    // If wearing an exact Full Set of one of the 4 styles, draw its crisp unified showcase illustration
    if (ev.isFullSet && ev.style.sprite && IMGS[ev.style.sprite] && IMGS[ev.style.sprite].complete) {
      const im = IMGS[ev.style.sprite];
      const dw = totalH * (im.naturalWidth / im.naturalHeight);
      ctx.drawImage(im, cx - dw/2, bottomY - totalH, dw, totalH);
      return;
    }
    const sc = totalH / 240;
    const drawLayer = (imgObj, offsetX, offsetY, targetH) => {
      if (!imgObj || !imgObj.complete || !imgObj.naturalWidth) return false;
      const dw = targetH * (imgObj.naturalWidth / imgObj.naturalHeight);
      ctx.drawImage(imgObj, cx + offsetX*sc - dw/2, bottomY - totalH + offsetY*sc, dw, targetH);
      return true;
    };
    // 1. Veil behind head & shoulders
    if (outfit.veil && outfit.veil !== 'v0' && ICON_IMGS[outfit.veil]) {
      drawLayer(ICON_IMGS[outfit.veil], 0, 12, 195 * sc);
    }
    // 2. Base chibi head/body silhouette from staff sheet
    drawGridSprite(ctx, IMGS.staff_10, 5, 2, stDef.idx, cx, bottomY, totalH * 1.05, 0, false);
    // 3. Lower + Upper garment (Full Dress OR Mix-and-Match Skirt + Top!)
    if (ev.mode === 'mix') {
      if (outfit.skirt && outfit.skirt !== 's0' && ICON_IMGS[outfit.skirt]) {
        drawLayer(ICON_IMGS[outfit.skirt], 0, 118, 124 * sc);
      }
      if (outfit.top && outfit.top !== 't0' && ICON_IMGS[outfit.top]) {
        drawLayer(ICON_IMGS[outfit.top], 0, 88, 56 * sc);
      }
    } else if (outfit.dress && outfit.dress !== 'd0' && ICON_IMGS[outfit.dress]) {
      drawLayer(ICON_IMGS[outfit.dress], 0, 82, 160 * sc);
    }
    // 4. Custom Hairpiece on head
    if (outfit.hair && outfit.hair !== 'h0' && ICON_IMGS[outfit.hair]) {
      drawLayer(ICON_IMGS[outfit.hair], 0, 8, 92 * sc);
    }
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


  // Intro Cutscene Rendering
  let introIdx = 0;
  function renderIntro() {
    const step = INTRO_STEPS[introIdx];
    document.getElementById('introText').textContent = step.text;
    document.getElementById('introStepLabel').textContent = 'Khung ' + (introIdx + 1) + ' / ' + INTRO_STEPS.length;
    document.getElementById('btnIntroNext').textContent = introIdx === INTRO_STEPS.length - 1 ? '✨ Mở Cửa Ngày 1!' : 'Tiếp tục →';

    const pCan = document.getElementById('introPanelCanvas');
    const pCtx = pCan.getContext('2d');
    pCan.width = 480; pCan.height = 270;
    if (IMGS.intro_4.complete && IMGS.intro_4.naturalWidth) {
      const col = step.panel % 2;
      const row = Math.floor(step.panel / 2);
      const sw = IMGS.intro_4.naturalWidth / 2;
      const sh = IMGS.intro_4.naturalHeight / 2;
      pCtx.drawImage(IMGS.intro_4, col * sw, row * sh, sw, sh, 0, 0, 480, 270);
    }

    const eCan = document.getElementById('introPortraitCanvas');
    const eCtx = eCan.getContext('2d');
    eCan.width = 140; eCan.height = 140;
    eCtx.clearRect(0, 0, 140, 140);
    if (IMGS.owner_exp.complete && IMGS.owner_exp.naturalWidth) {
      const col = step.exp % 2;
      const row = Math.floor(step.exp / 2);
      const sw = IMGS.owner_exp.naturalWidth / 2;
      const sh = IMGS.owner_exp.naturalHeight / 2;
      eCtx.drawImage(IMGS.owner_exp, col * sw, row * sh, sw, sh, 0, 0, 140, 140);
    }
  }

  function showExteriorScreen() {
    const lvObj = SHOP_LEVELS[state.shopLevel - 1];
    setText('extCapacityBadge', '👰 Bục: ' + state.unlockedPodiums + '/4 · Cấp ' +
      state.shopLevel + ' (' + lvObj.name + ')');
    setText('btnEnterShop', state.shiftStatus === 'active' ? '🚪 Tiếp tục ca đang chơi' :
      state.shiftStatus === 'ended' ? '📋 Xem tổng kết hôm nay' : '🚪 Mở cửa Ngày ' + state.day);
    document.getElementById('overlayExterior').classList.remove('hidden');
    updateHUD();
  }

  function finishIntro() {
    state.introSeen = true;
    saveGame();
    document.getElementById('overlayIntro').classList.add('hidden');
    showExteriorScreen();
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
    let text = 'Xu trên bục +' + Math.round(m.saleBonus * 100) + '% · Catwalk +' + Math.round(m.catwalkBonus * 100) + '%';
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
    if (!c || c.phase !== 'waitConsult' || c.paid || c.lost) return false;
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
    const modelId = state.podiumModels[c.targetPodium];
    const ev = modelId ? evaluateOutfit(getModelOutfit(modelId)) : evaluateOutfit({ dress: 'd0', hair: 'h0', veil: 'v0' });
    const matched = c.pref === ev.styleId;
    let pay = ev.basePay + (c.manualBonus || 0) + (manualBonus || 0);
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
    const spriteIdx = isCouple ? Math.floor(Math.random() * 5) : Math.floor(Math.random() * (state.day === 1 ? 6 : 10));
    const activePodiums = [];
    for (let i = 0; i < state.unlockedPodiums; i++) if (state.podiumModels[i]) activePodiums.push(i);
    const targetPodium = activePodiums.length ? activePodiums[Math.floor(Math.random() * activePodiums.length)] : 0;
    const maxPatience = getCustomerPatience();
    state.spawnedToday++;
    sfxBell();
    state.customers.push({
      id: state.nextCustId++, isCouple: isCouple, spriteIdx: spriteIdx,
      name: isCouple ? COUPLE_NAMES[spriteIdx] : SOLO_NAMES[spriteIdx],
      pref: isCouple ? COUPLE_PREFS[spriteIdx] : SOLO_PREFS[spriteIdx],
      x: 0.14, y: 0.24, targetPodium: targetPodium, targetBooth: -1,
      phase: 'toPodium', manualBonus: 0, emotionIdx: 0,
      comment: '', pleased: true, timer: 0, triedStyle: 'simple', bob: Math.random() * 6,
      patience: maxPatience, maxPatience: maxPatience, queueOrder: nextServiceQueueOrder(),
      consultWorker: null, cashierWorker: null, consulted: false, paid: false, lost: false
    });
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
          c.comment = c.pref === ev.styleId ? 'Chiếc váy này đúng gu mình rồi!' : 'Mình muốn được tư vấn một chút!';
          c.phase = 'admire'; c.timer = 1.3;
        }
      } else if (c.phase === 'admire') {
        c.timer -= dt;
        if (c.timer <= 0) {
          c.phase = 'waitConsult'; c.timer = 0;
          c.queueOrder = nextServiceQueueOrder();
          c.consultWorker = null;
        }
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
          const modelId = state.podiumModels[c.targetPodium];
          const ev = evaluateOutfit(getModelOutfit(modelId || 'st4'));
          const pleasedChance = state.day === 1 || c.pref === ev.styleId || ev.style.stars >= 2 ? 0.96 : 0.65;
          c.pleased = !!state.tutorialActive || Math.random() < pleasedChance;
          c.emotionIdx = c.pleased ? 3 : 1;
          c.comment = c.pleased ? 'Ưng ý rồi! Mình ra thanh toán nhé!' : 'Chưa hợp lắm, hẹn tiệm lần sau!';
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
        sCtx.font = '14px sans-serif';
        sCtx.textAlign = 'center';
        sCtx.fillText('🔒', bp.x * w, by + 34);
        sCtx.font = '700 9px "Plus Jakarta Sans", sans-serif';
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
        sCtx.font = '13px sans-serif'; sCtx.textAlign = 'center';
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
        sCtx.font = '20px sans-serif'; sCtx.textAlign = 'center';
        sCtx.fillText('🔒', px, py + 4);
        sCtx.font = '700 10px "Plus Jakarta Sans", sans-serif';
        sCtx.fillStyle = '#4A2C2A';
        sCtx.fillText('Mở: ' + PODIUM_COSTS[idx] + ' Xu', px, py + 32);
      } else if (!mId) {
        // Empty podium: "+" Xuất chiến
        sCtx.beginPath(); sCtx.arc(px, py - 24, 16, 0, Math.PI*2);
        sCtx.fillStyle = '#FFF2F6'; sCtx.fill();
        sCtx.strokeStyle = '#8A5D58'; sCtx.lineWidth = 2; sCtx.stroke();
        sCtx.font = '800 20px "Baloo 2", sans-serif'; sCtx.fillStyle = '#8A5D58'; sCtx.textAlign = 'center';
        sCtx.fillText('+', px, py - 17);
        sCtx.font = '700 10px "Plus Jakarta Sans", sans-serif'; sCtx.fillStyle = '#A62B5C';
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
        sCtx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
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

      if (c.isCouple) {
        drawCoupleSprite(sCtx, IMGS.couples_5, c.spriteIdx, cx, cy + 4 + bob, 72);
      } else {
        drawGridSprite(sCtx, IMGS.solo_10, 5, 2, c.spriteIdx, cx, cy + 4 + bob, 74, 0, false);
      }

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
        badgeText = '💬 Thích ' + prefSt.name + ' · Tư vấn';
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
      if (showExpr && IMGS.bride_exp && IMGS.bride_exp.complete) {
        drawGridSprite(sCtx, IMGS.bride_exp, 2, 2, c.emotionIdx || 0, bx + 13, cy - 71 + bob, 22, 0, false);
      }
      sCtx.font = '700 9px "Plus Jakarta Sans", sans-serif';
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
    sCtx.font = '700 9px "Plus Jakarta Sans", sans-serif';
    sCtx.fillStyle = '#FFFFFF'; sCtx.textAlign = 'center';
    sCtx.fillText('Minh Anh', ox, oy - 77 + obob);

    drawManagementOverlay(w, h);

    // 11. FLOATING REWARDS
    state.floats.forEach(f => {
      sCtx.save();
      sCtx.globalAlpha = Math.max(0, Math.min(1, f.life));
      sCtx.font = '800 13px "Baloo 2", sans-serif';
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

  // MODAL: DRESS UP (5 TABS)
  function openDressUpModal() {
    document.getElementById('modalDressUp').classList.remove('hidden');
    renderDressUp();
  }

  function renderDressUp() {
    const hiredModels = STAFF_DEFS.filter(s => s.role === 'model' && state.hiredStaff[s.id]);
    if (!hiredModels.some(m => m.id === state.duModelId)) state.duModelId = hiredModels[0].id;

    const picker = document.getElementById('dressUpModelPicker');
    picker.innerHTML = '';
    hiredModels.forEach(m => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab-pill rounded-xl px-2.5 py-1 text-xs font-display font-bold shrink-0 cursor-pointer ' + (state.duModelId === m.id ? 'active' : '');
      b.textContent = getStaffName(m);
      b.addEventListener('click', () => { sfxClick(); state.duModelId = m.id; renderDressUp(); });
      picker.appendChild(b);
    });

    const mDef = STAFF_DEFS.find(x => x.id === state.duModelId);
    const outfit = getModelOutfit(state.duModelId);
    const ev = evaluateOutfit(outfit);

    const podIdx = state.podiumModels.indexOf(state.duModelId);
    const mName = getStaffName(mDef);
    document.getElementById('dressUpModelInfo').textContent = 'Đang phối cho: ' + mName + (podIdx >= 0 ? ' · Bục ' + (podIdx+1) : ' · Chưa lên bục');
    document.getElementById('inputRenameModel').value = mName;
    document.getElementById('previewStyleBadge').textContent = ev.style.name + ' ' + '★'.repeat(ev.style.stars) + ' · ' + ev.basePay + ' Xu/đơn';
    document.getElementById('previewSetBonus').textContent = ev.isFullSet ? '✨ Trọn bộ ' + ev.style.name + ' (+25% Xu)!' : 'Chọn một bộ váy cưới bên phải để thay ngay!';
    document.getElementById('previewSummary').textContent = 'Giá bán: ' + ev.basePay + ' Xu';

    // Draw Live Real Chibi Preview
    const pCan = document.getElementById('dressPreviewCanvas');
    const pCtx = pCan.getContext('2d');
    pCan.width = 220; pCan.height = 280;
    pCtx.clearRect(0, 0, 220, 280);
    drawLayeredModel(pCtx, 110, 268, 246, state.duModelId, outfit);

    // Highlight active tab
    document.querySelectorAll('[data-du-tab]').forEach(t => {
      t.classList.toggle('active', t.getAttribute('data-du-tab') === state.duTab);
    });

    // Full-Set Dress Grid only
    state.duTab = 'dress';
    const grid = document.getElementById('dressUpItemsGrid');
    grid.innerHTML = '';
    WARDROBE.dress.forEach(item => {
      const unlocked = state.unlockedItems.includes(item.id);
      const equipped = outfit[state.duTab] === item.id;
      const st = STYLES[item.style];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rounded-xl p-2 text-left border-2 transition cursor-pointer ' +
        (equipped ? 'border-[#D64B82] bg-[#FFE8F1]' : 'border-[#EBC7D6] bg-white');
      const iconSrc = ITEM_ICONS[item.id];
      const thumbHtml = iconSrc
        ? '<div class="h-14 w-full flex items-center justify-center my-0.5"><img src="' + iconSrc + '" alt="' + item.name + '" class="max-h-14 max-w-full object-contain"></div>'
        : '<div class="h-10 w-full flex items-center justify-center text-2xl my-0.5">🤍</div>';
      btn.innerHTML =
        '<div class="flex items-center justify-between text-[9px] font-bold" style="color:' + st.color + '">' +
          '<span class="truncate">' + st.name + '</span><span>' + '★'.repeat(st.stars) + '</span>' +
        '</div>' +
        thumbHtml +
        '<div class="font-display font-bold text-[10.5px] text-[#4A2C2A] leading-tight text-center line-clamp-2">' + item.name + '</div>' +
        '<div class="text-[10px] font-bold mt-0.5 text-center ' + (unlocked ? 'text-[#2E7D32]' : 'text-[#7A4800]') + '">' +
          (equipped ? '✓ Đang mặc' : unlocked ? 'Mặc ngay' : '🔒 ' + item.cost + ' Xu') +
        '</div>';
      btn.addEventListener('click', () => {
        sfxClick();
        if (!unlocked) {
          if (state.coins < item.cost) {
            showToast('Chưa đủ ' + item.cost + ' Xu để mở món này!');
            return;
          }
          state.coins -= item.cost;
          state.unlockedItems.push(item.id);
          sfxWin();
          showToast('Đã mở khóa "' + item.name + '"! ✨');
        }
        outfit.dress = item.id;
        outfit.mode = 'full';
        saveGame(); updateHUD(); renderDressUp();
      });
      grid.appendChild(btn);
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


  // MODAL: CATWALK SHOW
  const CATWALK_THEMES = ['tl', 'cc', 'bb', 'hg'];
  function openCatwalkModal() {
    document.getElementById('modalCatwalk').classList.remove('hidden');
    document.getElementById('catwalkResultBox').classList.add('hidden');
    const tId = CATWALK_THEMES[(state.day - 1) % CATWALK_THEMES.length];
    const st = STYLES[tId];
    document.getElementById('catwalkThemeText').textContent = 'Chủ đề hôm nay: ' + st.name + ' (' + '★'.repeat(st.stars) + ')';
    const mDef = STAFF_DEFS.find(x => x.id === state.duModelId) || STAFF_DEFS[4];
    document.getElementById('catwalkModelNote').textContent = 'Đại diện: ' + getStaffName(mDef) + ' · ' + evaluateOutfit(getModelOutfit(mDef.id)).style.name;
    updateCatwalkAvailability();
    drawCatwalk(0);
  }

  function drawCatwalk(progress) {
    const can = document.getElementById('catwalkCanvas');
    const c = can.getContext('2d');
    can.width = 480; can.height = 270;
    if (IMGS.catwalk.complete && IMGS.catwalk.naturalWidth) {
      c.drawImage(IMGS.catwalk, 0, 0, 480, 270);
    }
    const mId = state.duModelId || 'st4';
    const ev = evaluateOutfit(getModelOutfit(mId));
    const y = 145 + progress * 95;
    const sc = 0.55 + progress * 0.55;
    if (ev.style.sprite && IMGS[ev.style.sprite] && IMGS[ev.style.sprite].complete) {
      const im = IMGS[ev.style.sprite];
      const dh = 150 * sc;
      const dw = dh * (im.naturalWidth / im.naturalHeight);
      c.drawImage(im, 240 - dw/2, y - dh, dw, dh);
    } else {
      const mDef = STAFF_DEFS.find(x => x.id === mId) || STAFF_DEFS[4];
      drawGridSprite(c, IMGS.staff_10, 5, 2, mDef.idx, 240, y, 145*sc, 0, false);
    }
  }

  function updateCatwalkAvailability() {
    const eligible = state.catwalkRewardDay !== state.day;
    setText('catwalkRewardNote', eligible
      ? 'Còn 1 lượt nhận thưởng hôm nay · Thắng 180 Xu, khích lệ 35 Xu.'
      : 'Đã nhận thưởng hôm nay · Bạn vẫn có thể diễn thử miễn phí.');
    setText('btnRunCatwalk', eligible ? '🎬 Thi lượt hôm nay' : '🎬 Diễn thử (không thưởng)');
  }
  function calculateCatwalkResult() {
    const tId = CATWALK_THEMES[(state.day - 1) % CATWALK_THEMES.length];
    const mId = state.duModelId || 'st4';
    const ev = evaluateOutfit(getModelOutfit(mId));
    const matches = ev.styleId === tId;
    const raw = 40 + ev.style.stars * 6 + (matches ? 25 : 0) + (ev.isFullSet ? 5 : 0);
    const score = Math.min(matches ? 100 : 69, Math.round(raw * getModelCatwalkMultiplier(mId)));
    const rival = 70 + Math.min(15, state.day * 2);
    const win = score >= rival;
    const claimed = state.catwalkRewardDay !== state.day;
    return {day:state.day, modelId:mId, styleId:ev.styleId, score, rival, win, claimed,
      prize:claimed ? (win ? 180 : 35) : 0, rankGain:claimed ? (win ? 40 : 10) : 0,
      trophyGain:claimed && win ? 1 : 0};
  }
  function runCatwalkShow() {
    if (state.catwalkRunning || !state.introSeen) return false;
    const result = calculateCatwalkResult();
    state.catwalkPending = result;
    if (result.claimed) {
      // Reserve and credit in one save before animation: reload/close cannot duplicate rewards.
      state.catwalkRewardDay = state.day;
      state.coins += result.prize;
      state.coinsToday += result.prize;
      state.rankPoints += result.rankGain;
      state.trophies += result.trophyGain;
      saveGame();
    }
    state.catwalkRunning = true;
    state.catwalkTime = 0;
    document.getElementById('btnRunCatwalk').disabled = true;
    document.getElementById('catwalkResultBox').classList.add('hidden');
    updateHUD();
    sfxWin();
    return true;
  }
  function finishCatwalkShow() {
    const result = state.catwalkPending;
    state.catwalkRunning = false;
    document.getElementById('btnRunCatwalk').disabled = false;
    updateCatwalkAvailability();
    if (!result) return;
    const box = document.getElementById('catwalkResultBox');
    box.innerHTML = '<div class="font-display font-extrabold text-base text-[#A62B5C]">' +
      (result.win ? '🏆 Trình diễn xuất sắc!' : '💐 Thử phối đúng chủ đề hơn nhé!') + '</div>' +
      '<div class="mt-1">Điểm của bạn: <strong>' + result.score + '/100</strong> · Đối thủ: <strong>' +
      result.rival + '/100</strong></div><div class="font-bold text-[#7A4800] mt-1">' +
      (result.claimed ? 'Đã nhận +' + result.prize + ' Xu' + (result.trophyGain ? ' và 1 Cúp 🏆' : '') :
        'Lượt diễn thử · Không cộng Xu, cúp hoặc điểm xếp hạng') + '</div>';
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


  document.getElementById('btnPrevModel').addEventListener('click', () => {
    sfxClick();
    const list = STAFF_DEFS.filter(s => s.role === 'model' && state.hiredStaff[s.id]);
    const idx = list.findIndex(m => m.id === state.duModelId);
    state.duModelId = list[(idx - 1 + list.length) % list.length].id;
    renderDressUp();
  });
  document.getElementById('btnNextModel').addEventListener('click', () => {
    sfxClick();
    const list = STAFF_DEFS.filter(s => s.role === 'model' && state.hiredStaff[s.id]);
    const idx = list.findIndex(m => m.id === state.duModelId);
    state.duModelId = list[(idx + 1) % list.length].id;
    renderDressUp();
  });
  document.getElementById('btnNavDressUp').addEventListener('click', () => { sfxClick(); openDressUpModal(); });
  document.getElementById('btnCloseDressUp').addEventListener('click', () => { sfxClick(); closePanel('modalDressUp'); });
  document.querySelectorAll('[data-du-tab]').forEach(t => {
    t.addEventListener('click', () => { sfxClick(); state.duTab = t.getAttribute('data-du-tab'); renderDressUp(); });
  });
  document.getElementById('btnAssignPodium').addEventListener('click', () => {
    sfxWin();
    if (!state.podiumModels.includes(state.duModelId)) {
      const emptyIdx = state.podiumModels.findIndex((m, idx) => idx < state.unlockedPodiums && !m);
      if (emptyIdx >= 0) state.podiumModels[emptyIdx] = state.duModelId;
      else state.podiumModels[0] = state.duModelId;
    }
    saveGame();
    document.getElementById('modalDressUp').classList.add('hidden');
    showToast('Đã lưu trang phục mới lên bục Xuất chiến! ✨');
  });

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
    document.getElementById('modalRank').classList.add('hidden');
    introIdx = 0;
    document.getElementById('overlayIntro').classList.remove('hidden');
    renderIntro();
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
      const res = await fetch('./game-config.json', { cache: 'no-store' });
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
      if (Array.isArray(cfg.story) && cfg.story.length >= 5) {
        const emMap = { happy: 0, surprised: 1, thinking: 2, proud: 3 };
        for (let i = 0; i < 5; i++) {
          if (cfg.story[i].text) INTRO_STEPS[i].text = cfg.story[i].text;
          if (cfg.story[i].emotion in emMap) INTRO_STEPS[i].exp = emMap[cfg.story[i].emotion];
        }
      }
      if (cfg.assets && typeof cfg.assets === 'object') {
        Object.keys(cfg.assets).forEach(k => { if (cfg.assets[k] && IMGS[k]) IMGS[k].src = cfg.assets[k]; });
      }
      updateHUD();
      if (!state.introSeen) renderIntro();
    } catch (e) {}
  }

  window.onload = function() {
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
})();
