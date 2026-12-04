/* Tiệm Váy Cưới Mây Hồng — validated local saves, schema v7 (game v9). */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MayHongProgress = api;
})(typeof window === 'object' ? window : null, function () {
  'use strict';

  const VERSION = 7;
  const FORMAT = 'may-hong-save';
  const MAX_INPUT_LENGTH = 1024 * 1024;
  const PHASES = new Set(['toPodium', 'admire', 'waitConsult', 'waitBooth', 'toBooth', 'fitting', 'react', 'toCashier', 'waitPay', 'exit']);
  const BOOTH_PHASES = new Set(['toBooth', 'fitting', 'react']);
  const STYLE_IDS = new Set(['simple', 'tl', 'cc', 'bb', 'hg']);
  const VENUE_IDS = new Set(['garden', 'beach', 'hall', 'palace']);
  const STORY_IDS = new Set(['grandma', 'garden', 'seaside']);
  const MISSION_IDS = new Set(['serve', 'match', 'upgrade']);
  const TUTORIAL_STEPS = new Set(['consult', 'pay', 'upgrade', 'done']);
  const OUTFIT_PARTS = { hair: 'h', dress: 'd', top: 't', skirt: 's', veil: 'v' };
  const STARTER_ITEMS = ['h0', 'd0', 't0', 's0', 'v0'];
  const SOLO_NAMES = ['Hà Vy', 'Bích Ngọc', 'Minh Châu', 'Khánh An', 'Thanh Trúc', 'Bảo Hân', 'Thảo Nguyên', 'Bảo Ngọc', 'Diệp Chi', 'Quỳnh Anh'];
  const COUPLE_NAMES = ['Hà Vy & Đức Anh', 'Thanh Trúc & Gia Huy', 'Bích Ngọc & Minh Khôi', 'Khánh An & Hoàng Nam', 'Bảo Ngọc & Nhật Minh'];
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const record = o => !!o && typeof o === 'object' && !Array.isArray(o) && Object.prototype.toString.call(o) === '[object Object]';
  const field = (o, k, fallback) => record(o) && own(o, k) ? o[k] : fallback;
  const staffId = value => typeof value === 'string' && /^st[0-9]$/.test(value);
  const modelId = value => typeof value === 'string' && /^st[4-9]$/.test(value);
  const itemId = value => typeof value === 'string' && /^(?:d[0-7]|[htsv][0-4])$/.test(value);
  const slotItem = (value, prefix) => itemId(value) && value[0] === prefix;

  function error(message) { return new Error('Bản lưu không hợp lệ: ' + message); }

  function inspectInput(value) {
    const seen = new Set();
    let nodes = 0;
    function visit(node, depth) {
      if (++nodes > 10000 || depth > 16) throw error('dữ liệu quá phức tạp.');
      if (!node || typeof node !== 'object') return;
      if (!Array.isArray(node) && !record(node)) throw error('chứa kiểu dữ liệu không hỗ trợ.');
      if (seen.has(node)) throw error('chứa tham chiếu vòng.');
      seen.add(node);
      for (const key of Object.keys(node)) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') throw error('chứa khóa dữ liệu không được phép.');
        visit(node[key], depth + 1);
      }
      seen.delete(node);
    }
    visit(value, 0);
  }

  function normalize(source, legacy, sourceVersion) {
    const warnings = [];
    const warn = text => { if (!warnings.includes(text)) warnings.push(text); };
    function number(value, fallback, min, max, integer, label) {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        if (value !== undefined) warn('Đã khôi phục giá trị an toàn cho ' + label + '.');
        return fallback;
      }
      let result = Math.min(max, Math.max(min, integer ? Math.floor(value) : value));
      if (result !== value) warn('Đã giới hạn ' + label + ' về phạm vi hợp lệ.');
      return result;
    }
    const int = (value, fallback, min, max, label) => number(value, fallback, min, max, true, label);
    const real = (value, fallback, min, max, label) => number(value, fallback, min, max, false, label);
    function text(value, fallback, maxLength) {
      if (typeof value !== 'string') return fallback;
      return Array.from(value.replace(/[\u0000-\u001f\u007f]/g, '').trim()).slice(0, maxLength).join('') || fallback;
    }
    function request(raw) {
      if (!record(raw)) return null;
      if (!STYLE_IDS.has(field(raw, 'style')) || !VENUE_IDS.has(field(raw, 'venue')) ||
          typeof field(raw, 'budget') !== 'number' || !Number.isFinite(raw.budget)) {
        warn('Đã bỏ yêu cầu cô dâu không hợp lệ để tạo lại an toàn.');
        return null;
      }
      const result = {
        id: text(field(raw, 'id'), '', 80),
        style: raw.style,
        venue: raw.venue,
        budget: real(raw.budget, 0, 0, 10000, 'ngân sách cô dâu'),
        brief: text(field(raw, 'brief'), '', 180)
      };
      if (own(raw, 'isCouple')) result.isCouple = raw.isCouple === true;
      return result;
    }
    function outfitSnapshot(raw, requireOwned) {
      if (!record(raw)) return null;
      const result = {};
      for (const part of Object.keys(OUTFIT_PARTS)) {
        const prefix = OUTFIT_PARTS[part];
        const selected = field(raw, part, prefix + '0');
        if (slotItem(selected, prefix) &&
            (!requireOwned || unlockedSet.has(selected))) result[part] = selected;
        else {
          result[part] = prefix + '0';
          warn('Đã thay món đồ không hợp lệ trong bộ đồ đã lưu.');
        }
      }
      result.mode = field(raw, 'mode') === 'mix' ? 'mix' : 'full';
      return result;
    }
    function scoreBreakdown(raw) {
      const result = [];
      const ids = new Set();
      if (!Array.isArray(raw)) return result;
      for (const row of raw.slice(0, 8)) {
        if (!record(row)) continue;
        const id = text(field(row, 'id'), '', 32);
        const label = text(field(row, 'label'), '', 60);
        if (!id || !label || ids.has(id)) continue;
        const max = int(field(row, 'max'), 0, 0, 100, 'điểm tối đa tiêu chí');
        result.push({ id, label, score: int(field(row, 'score'), 0, 0, max, 'điểm tiêu chí'), max });
        ids.add(id);
      }
      return result;
    }
    const s = {};
    s.introSeen = field(source, 'introSeen', legacy) === true;
    s.day = int(field(source, 'day'), 1, 1, 1000000, 'ngày');
    s.coins = int(field(source, 'coins'), 120, 0, 1000000000000, 'Xu');
    s.hearts = int(field(source, 'hearts'), 0, 0, 1000000000, 'tim');
    s.trophies = int(field(source, 'trophies'), 0, 0, 1000000000, 'cúp');
    s.rankPoints = int(field(source, 'rankPoints'), 100, 0, 1000000000000, 'điểm xếp hạng');
    s.shopLevel = int(field(source, 'shopLevel'), 1, 1, 4, 'cấp cửa hàng');
    s.unlockedPodiums = int(field(source, 'unlockedPodiums'), 1, 1, 4, 'số bục');
    s.unlockedBooths = int(field(source, 'unlockedBooths'), 1, 1, 4, 'số phòng thử');
    s.muted = field(source, 'muted', false) === true;
    s.fashionHelpSeen = field(source, 'fashionHelpSeen', false) === true;
    const stories = field(source, 'unlockedStories');
    s.unlockedStories = Array.isArray(stories) ? [...new Set(stories.filter(id => STORY_IDS.has(id)))] : [];

    s.hiredStaff = { st4: 1 };
    const staff = field(source, 'hiredStaff');
    if (record(staff)) {
      for (const id of Object.keys(staff)) {
        if (!staffId(id)) { warn('Đã bỏ nhân viên không tồn tại.'); continue; }
        const lv = int(staff[id], 0, 0, 5, 'cấp nhân viên');
        if (lv > 0) s.hiredStaff[id] = lv;
      }
    }
    const items = field(source, 'unlockedItems');
    s.unlockedItems = [...STARTER_ITEMS];
    if (Array.isArray(items)) {
      for (const item of items.slice(0, 100)) {
        if (itemId(item)) {
          if (!s.unlockedItems.includes(item)) s.unlockedItems.push(item);
        } else warn('Đã bỏ trang phục không tồn tại.');
      }
    }
    const unlockedSet = new Set(s.unlockedItems);
    s.modelOutfits = {};
    const outfits = field(source, 'modelOutfits');
    for (const id of Object.keys(s.hiredStaff).filter(modelId)) {
      const old = record(outfits) ? field(outfits, id) : undefined;
      const outfit = {};
      for (const part of Object.keys(OUTFIT_PARTS)) {
        const prefix = OUTFIT_PARTS[part];
        const selected = field(old, part);
        if (slotItem(selected, prefix)) {
          if (unlockedSet.has(selected)) outfit[part] = selected;
          else if (legacy && (sourceVersion === undefined || sourceVersion === 4)) {
            // Early saves sometimes stored an equipped item without its unlock list.
            outfit[part] = selected;
            unlockedSet.add(selected); s.unlockedItems.push(selected);
            warn('Đã giữ lại món đồ đang mặc từ bản lưu cũ.');
          } else {
            outfit[part] = prefix + '0';
            warn('Đã thay món đồ chưa mở khóa bằng đồ khởi đầu.');
          }
        } else outfit[part] = prefix + '0';
      }
      outfit.mode = field(old, 'mode') === 'mix' ? 'mix' : 'full';
      // Old full sets rendered the matching hair and veil implicitly. Preserve
      // that appearance once on v4/v5 migration without changing chosen extras.
      if (legacy && (sourceVersion === undefined || sourceVersion === 4 || sourceVersion === 5) &&
          outfit.mode === 'full' && /^d[1-4]$/.test(outfit.dress) &&
          field(old, 'hair', 'h0') === 'h0' && field(old, 'veil', 'v0') === 'v0') {
        const suffix = outfit.dress.slice(1);
        outfit.hair = 'h' + suffix; outfit.veil = 'v' + suffix;
        for (const item of [outfit.hair, outfit.veil]) {
          if (!unlockedSet.has(item)) { unlockedSet.add(item); s.unlockedItems.push(item); }
        }
        warn('Đã mở tóc và voan cùng bộ để giữ diện mạo từ bản lưu cũ.');
      }
      s.modelOutfits[id] = outfit;
    }
    s.customModelNames = {};
    const customNames = field(source, 'customModelNames');
    if (record(customNames)) {
      for (const id of Object.keys(customNames)) {
        if (!modelId(id)) continue;
        const name = text(customNames[id], '', 40);
        if (name) s.customModelNames[id] = name;
      }
    }
    const podiums = field(source, 'podiumModels');
    const occupiedModels = new Set();
    s.podiumModels = [null, null, null, null];
    if (Array.isArray(podiums)) {
      for (let i = 0; i < s.unlockedPodiums; i++) {
        const id = podiums[i];
        if (modelId(id) && own(s.hiredStaff, id) && !occupiedModels.has(id)) {
          s.podiumModels[i] = id; occupiedModels.add(id);
        } else if (id !== null && id !== undefined) warn('Đã bỏ người mẫu trùng hoặc chưa thuê trên bục.');
      }
    }
    if (!s.podiumModels.some(Boolean)) s.podiumModels[0] = 'st4';
    const chosenModel = field(source, 'duModelId');
    s.duModelId = modelId(chosenModel) && own(s.hiredStaff, chosenModel) ? chosenModel : (s.podiumModels.find(Boolean) || 'st4');

    const tutorialCompleteDefault = legacy && (s.introSeen || s.day > 1);
    s.tutorialComplete = field(source, 'tutorialComplete', tutorialCompleteDefault) === true;
    if (s.day > 1) s.tutorialComplete = true;
    const tutorialStep = field(source, 'tutorialStep');
    s.tutorialStep = s.tutorialComplete ? 'done' : (TUTORIAL_STEPS.has(tutorialStep) && tutorialStep !== 'done' ? tutorialStep : 'consult');
    const status = field(source, 'shiftStatus');
    s.shiftStatus = ['ready', 'active', 'ended'].includes(status) ? status : 'ready';
    s.timeLeft = real(field(source, 'timeLeft'), 90, 0, 600, 'thời gian ca');
    if (s.shiftStatus === 'active' && s.timeLeft <= 0) {
      s.shiftStatus = 'ended';
      warn('Ca đã hết giờ, mở lại bảng tổng kết.');
    }
    s.running = s.shiftStatus === 'active';
    s.tutorialActive = s.running && !s.tutorialComplete && field(source, 'tutorialActive', true) === true;
    const defaultQuota = s.day === 1 ? 4 : Math.min(14, 4 + (s.day - 1) * 2);
    s.dayQuota = int(field(source, 'dayQuota'), defaultQuota, 4, 14, 'chỉ tiêu khách');
    s.spawnedToday = int(field(source, 'spawnedToday'), 0, 0, s.dayQuota, 'khách đã đến');
    s.servedToday = int(field(source, 'servedToday'), 0, 0, s.dayQuota, 'đơn hoàn thành');
    s.matchedToday = int(field(source, 'matchedToday'), 0, 0, s.servedToday, 'đơn đúng gu');
    s.lostToday = int(field(source, 'lostToday'), 0, 0, s.dayQuota - s.servedToday, 'khách rời đi');
    s.coinsToday = int(field(source, 'coinsToday'), 0, 0, 1000000000000, 'doanh thu trong ngày');
    s.heartsToday = int(field(source, 'heartsToday'), 0, 0, 1000000000, 'tim trong ngày');
    s.dayUpgrades = int(field(source, 'dayUpgrades'), 0, 0, 1000, 'nâng cấp trong ngày');
    s.spawnTimer = real(field(source, 'spawnTimer'), 1.2, 0, 600, 'nhịp khách đến');
    s.nextCustId = int(field(source, 'nextCustId'), 1, 1, 1000000000, 'mã khách tiếp theo');
    const oldNextCustId = field(source, 'nextCustId');
    const cycleFallback = Number.isInteger(oldNextCustId) && oldNextCustId >= 1
      ? (oldNextCustId - 1) % 4 : 0;
    s.consultationCycle = int(field(source, 'consultationCycle'), cycleFallback, 0, 3, 'nhịp tư vấn');
    s.catwalkRewardDay = int(field(source, 'catwalkRewardDay'), -1, -1, s.day, 'ngày nhận thưởng catwalk');
    s.missionDay = int(field(source, 'missionDay'), s.day, 1, s.day, 'ngày nhiệm vụ');
    const claimed = field(source, 'missionClaimed');
    s.missionClaimed = s.missionDay === s.day && Array.isArray(claimed)
      ? [...new Set(claimed.filter(id => MISSION_IDS.has(id)))] : [];
    if (s.missionDay !== s.day) s.missionDay = s.day;

    s.catwalkPending = null;
    const pending = field(source, 'catwalkPending');
    if (record(pending) && typeof pending.day === 'number' && Number.isInteger(pending.day) && pending.day === s.day) {
      s.catwalkPending = {
        day: s.day,
        score: int(field(pending, 'score'), 0, 0, 100, 'điểm catwalk'),
        rival: int(field(pending, 'rival'), 0, 0, 100, 'điểm đối thủ'),
        win: field(pending, 'win', false) === true,
        prize: int(field(pending, 'prize'), 0, 0, 10000, 'thưởng catwalk'),
        rankGain: int(field(pending, 'rankGain'), 0, 0, 10000, 'điểm thưởng catwalk'),
        trophyGain: int(field(pending, 'trophyGain'), 0, 0, 1, 'cúp thưởng catwalk'),
        claimed: field(pending, 'claimed', s.catwalkRewardDay === s.day && field(pending, 'prize', 0) > 0) === true,
        modelId: modelId(field(pending, 'modelId')) ? pending.modelId : null,
        outfit: outfitSnapshot(field(pending, 'outfit'), true),
        styleId: STYLE_IDS.has(field(pending, 'styleId')) ? pending.styleId : 'simple',
        breakdown: scoreBreakdown(field(pending, 'breakdown')),
        feedback: text(field(pending, 'feedback'), '', 180)
      };
    }

    s.bridalAlbum = [];
    const album = field(source, 'bridalAlbum');
    const albumIds = new Set();
    if (Array.isArray(album)) {
      for (const raw of album) {
        if (!record(raw)) { warn('Đã bỏ trang album không hợp lệ.'); continue; }
        const id = text(field(raw, 'id'), '', 80);
        const savedRequest = request(field(raw, 'request'));
        const savedOutfit = outfitSnapshot(field(raw, 'outfit'), false);
        if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id) || !savedRequest || !savedOutfit) {
          warn('Đã bỏ trang album thiếu dữ liệu.'); continue;
        }
        if (albumIds.has(id)) { warn('Đã bỏ trang album trùng mã.'); continue; }
        albumIds.add(id);
        const entry = {
          id,
          day: int(field(raw, 'day'), 1, 1, s.day, 'ngày trong album'),
          customerName: text(field(raw, 'customerName'), 'Khách hàng', 48),
          isCouple: field(raw, 'isCouple', false) === true,
          request: savedRequest,
          outfit: savedOutfit,
          modelId: modelId(field(raw, 'modelId')) ? raw.modelId : 'st4',
          score: int(field(raw, 'score'), 0, 0, 100, 'điểm trong album'),
          stars: int(field(raw, 'stars'), 0, 0, 3, 'sao trong album'),
          quote: real(field(raw, 'quote'), 0, 0, 10000, 'giá trong album'),
          earnedHearts: int(field(raw, 'earnedHearts'), 0, 0, 10000, 'tim trong album')
        };
        // A customer's face belongs to the visit, never to the model used to score an outfit.
        const savedIdentity = field(raw, 'identity');
        const identityKind = entry.isCouple ? 'couple' : 'solo';
        const identityLimit = entry.isCouple ? 4 : 9;
        if (field(savedIdentity, 'kind') === identityKind &&
            Number.isInteger(field(savedIdentity, 'index')) &&
            savedIdentity.index >= 0 && savedIdentity.index <= identityLimit) {
          entry.identity = { kind: identityKind, index: savedIdentity.index };
        } else {
          const stockNames = entry.isCouple ? COUPLE_NAMES : SOLO_NAMES;
          const nameIndex = stockNames.indexOf(entry.customerName);
          entry.identity = { kind: identityKind, index: nameIndex >= 0 ? nameIndex : 0 };
          if (nameIndex < 0) warn('Một trang album cũ không lưu hình khách; đã dùng hình khách mặc định.');
        }
        if (typeof field(raw, 'needsConsultation') === 'boolean') entry.needsConsultation = raw.needsConsultation;
        const collectionKey = text(field(raw, 'collectionKey'), '', 48);
        if (/^[a-zA-Z0-9_-]{1,48}$/.test(collectionKey)) entry.collectionKey = collectionKey;
        const createdAt = field(raw, 'createdAt');
        if (typeof createdAt === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(createdAt) && Number.isFinite(Date.parse(createdAt))) {
          entry.createdAt = new Date(createdAt).toISOString();
        }
        s.bridalAlbum.push(entry);
      }
      if (s.bridalAlbum.length > 120) {
        s.bridalAlbum = s.bridalAlbum.slice(-120);
        warn('Album giữ lại 120 kỷ niệm gần nhất.');
      }
    }

    s.customers = [];
    const customers = field(source, 'customers');
    const usedIds = new Set();
    const usedBooths = new Set();
    const usedConsultWorkers = new Set();
    const usedCashierWorkers = new Set();
    const fallbackPodium = Math.max(0, s.podiumModels.findIndex(Boolean));
    if (s.shiftStatus === 'active' && Array.isArray(customers)) {
      for (const raw of customers.slice(0, 14)) {
        if (!record(raw)) { warn('Đã bỏ một khách có dữ liệu không hợp lệ.'); continue; }
        const id = int(field(raw, 'id'), 0, 0, 999999999, 'mã khách');
        if (!id || usedIds.has(id)) { warn('Đã bỏ khách trùng mã hoặc thiếu mã.'); continue; }
        if (!PHASES.has(field(raw, 'phase'))) { warn('Đã bỏ khách có trạng thái không hợp lệ.'); continue; }
        usedIds.add(id);
        const c = {
          id,
          isCouple: field(raw, 'isCouple', false) === true,
          spriteIdx: 0,
          name: text(field(raw, 'name'), 'Khách hàng', 48),
          pref: STYLE_IDS.has(field(raw, 'pref')) ? raw.pref : 'simple',
          x: real(field(raw, 'x'), 0.14, 0, 1, 'vị trí khách'),
          y: real(field(raw, 'y'), 0.24, 0, 1, 'vị trí khách'),
          targetPodium: int(field(raw, 'targetPodium'), fallbackPodium, 0, 3, 'bục của khách'),
          targetBooth: int(field(raw, 'targetBooth'), -1, -1, 3, 'phòng của khách'),
          phase: raw.phase,
          manualBonus: int(field(raw, 'manualBonus'), 0, 0, 1000, 'thưởng tư vấn'),
          emotionIdx: int(field(raw, 'emotionIdx'), 0, 0, 3, 'biểu cảm khách'),
          comment: text(field(raw, 'comment'), '', 180),
          pleased: field(raw, 'pleased', true) === true,
          timer: real(field(raw, 'timer'), 0, 0, 1000, 'thời gian thao tác'),
          triedStyle: STYLE_IDS.has(field(raw, 'triedStyle')) ? raw.triedStyle : 'simple',
          bob: real(field(raw, 'bob'), 0, 0, 100, 'chuyển động khách'),
          maxPatience: real(field(raw, 'maxPatience'), 32, 1, 600, 'kiên nhẫn tối đa'),
          patience: 0,
          queueOrder: real(field(raw, 'queueOrder', field(raw, 'boothQueueOrder')), id, 0, 1000000000, 'thứ tự chờ'),
          paid: field(raw, 'paid', field(raw, 'checkedOut', false)) === true,
          lost: field(raw, 'lost', false) === true,
          consulted: field(raw, 'consulted', false) === true,
          // Missing legacy values finish their existing guided visit; explicit false stays false.
          needsConsultation: field(raw, 'needsConsultation', true) !== false,
          request: request(field(raw, 'request')),
          assignedOutfit: outfitSnapshot(field(raw, 'assignedOutfit'), true),
          assignedModelId: modelId(field(raw, 'assignedModelId')) && own(s.hiredStaff, raw.assignedModelId) ? raw.assignedModelId : null,
          fashionScore: int(field(raw, 'fashionScore'), 0, 0, 100, 'điểm phối đồ'),
          quotePrice: real(field(raw, 'quotePrice'), 0, 0, 10000, 'giá báo cho khách'),
          fashionFeedback: text(field(raw, 'fashionFeedback'), '', 180),
          lookApproved: field(raw, 'lookApproved', false) === true,
          albumRecorded: field(raw, 'albumRecorded', false) === true,
          consultWorker: null,
          cashierWorker: null
        };
        const rawAssigned = field(raw, 'assignedOutfit');
        if (!c.request || !c.assignedOutfit || !c.assignedModelId || Object.keys(OUTFIT_PARTS).some(part =>
          field(rawAssigned, part, OUTFIT_PARTS[part] + '0') !== c.assignedOutfit[part])) c.lookApproved = false;
        // An existing album entry is also an idempotency marker after restoration.
        if (albumIds.has(s.day + '-' + c.id) || albumIds.has('day-' + s.day + '-customer-' + c.id)) c.albumRecorded = true;
        c.spriteIdx = int(field(raw, 'spriteIdx'), 0, 0, c.isCouple ? 4 : 9, 'hình khách');
        c.patience = real(field(raw, 'patience'), c.maxPatience, 0, c.maxPatience, 'kiên nhẫn');
        if (c.targetPodium >= s.unlockedPodiums || !s.podiumModels[c.targetPodium]) c.targetPodium = fallbackPodium;
        if (c.paid || c.lost) c.phase = 'exit';
        if (BOOTH_PHASES.has(c.phase)) {
          if (c.targetBooth < 0 || c.targetBooth >= s.unlockedBooths || usedBooths.has(c.targetBooth)) {
            c.phase = 'waitBooth'; c.targetBooth = -1;
            warn('Đã đưa khách về hàng chờ để tránh trùng phòng thử.');
          } else usedBooths.add(c.targetBooth);
        } else c.targetBooth = -1;
        const consultWorker = field(raw, 'consultWorker');
        if (c.phase === 'waitConsult' && ['st2', 'st3'].includes(consultWorker) && s.hiredStaff[consultWorker] && !usedConsultWorkers.has(consultWorker)) {
          c.consultWorker = consultWorker; usedConsultWorkers.add(consultWorker);
        }
        const cashierWorker = field(raw, 'cashierWorker');
        if (c.phase === 'waitPay' && ['st0', 'st1'].includes(cashierWorker) && s.hiredStaff[cashierWorker] && !usedCashierWorkers.has(cashierWorker)) {
          c.cashierWorker = cashierWorker; usedCashierWorkers.add(cashierWorker);
        }
        s.customers.push(c);
      }
    }
    const paidPresent = s.customers.filter(c => c.paid).length;
    const lostPresent = s.customers.filter(c => c.lost && !c.paid).length;
    s.servedToday = Math.max(s.servedToday, paidPresent);
    s.lostToday = Math.min(s.dayQuota - s.servedToday, Math.max(s.lostToday, lostPresent));
    const maxUnsettled = Math.max(0, s.dayQuota - s.servedToday - s.lostToday);
    let unsettled = 0;
    s.customers = s.customers.filter(c => {
      if (c.phase === 'exit') return true;
      if (++unsettled <= maxUnsettled) return true;
      warn('Đã chuẩn hóa số khách còn lại trong ca.'); return false;
    });
    s.spawnedToday = Math.min(s.dayQuota, Math.max(s.spawnedToday, s.servedToday + s.lostToday + s.customers.filter(c => c.phase !== 'exit').length));
    s.matchedToday = Math.min(s.matchedToday, s.servedToday);
    s.nextCustId = Math.max(s.nextCustId, ...s.customers.map(c => Math.min(1000000000, c.id + 1)));

    const owner = field(source, 'owner');
    s.owner = {
      x: real(field(owner, 'x'), 0.38, 0, 1, 'vị trí chủ tiệm'),
      y: real(field(owner, 'y'), 0.25, 0, 1, 'vị trí chủ tiệm'),
      tx: real(field(owner, 'tx'), 0.38, 0, 1, 'điểm đến chủ tiệm'),
      ty: real(field(owner, 'ty'), 0.25, 0, 1, 'điểm đến chủ tiệm'),
      task: null,
      targetCustId: null
    };
    const task = field(owner, 'task');
    const target = s.customers.find(c => c.id === field(owner, 'targetCustId'));
    if (target && ((task === 'consult' && target.phase === 'waitConsult') || (task === 'pay' && target.phase === 'waitPay'))) {
      s.owner.task = task; s.owner.targetCustId = target.id;
    }
    return { state: s, legacy, warnings };
  }

  function parse(input) {
    let data = input;
    let envelopeVersion;
    if (typeof input === 'string') {
      if (input.length > MAX_INPUT_LENGTH) throw error('tệp lớn hơn 1 MB.');
      try { data = JSON.parse(input); } catch (_) { throw error('không đọc được JSON.'); }
    }
    if (!record(data)) throw error('cần một đối tượng JSON của game.');
    inspectInput(data);
    if (own(data, 'format')) {
      if (data.format !== FORMAT) throw error('không phải tệp sao lưu Mây Hồng.');
      if (![4, 5, 6, VERSION].includes(data.version)) throw error('phiên bản tệp chưa được hỗ trợ.');
      if (!record(data.game)) throw error('thiếu tiến trình game.');
      envelopeVersion = data.version;
      data = data.game;
    }
    const version = field(data, 'version', field(data, 'saveVersion', field(data, 'schemaVersion', envelopeVersion)));
    if (version !== undefined && ![4, 5, 6, VERSION].includes(version)) throw error('phiên bản tiến trình chưa được hỗ trợ.');
    if (!['day', 'coins', 'hearts', 'trophies', 'shopLevel', 'hiredStaff', 'unlockedItems'].some(k => own(data, k))) throw error('không tìm thấy dữ liệu cửa tiệm.');
    const legacy = version !== VERSION;
    const result = normalize(data, legacy, version);
    if (legacy) result.warnings.unshift('Đã chuyển bản lưu cũ sang phiên bản 7; dữ liệu thiếu được bổ sung bằng giá trị khởi đầu.');
    return result;
  }

  function snapshot(state) {
    if (!record(state)) throw error('không có trạng thái cửa tiệm để lưu.');
    // Only normalize known fields. Transient UI/DOM objects or circular debug data
    // are deliberately neither traversed nor serialized.
    return Object.assign({ version: VERSION }, normalize(state, false).state);
  }

  function exportData(state) {
    return { format: FORMAT, version: VERSION, exportedAt: new Date().toISOString(), game: snapshot(state) };
  }

  return Object.freeze({ VERSION, FORMAT, snapshot, parse, exportData });
});
