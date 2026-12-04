/* Mây Hồng v9 — deterministic outfit briefs, Vietnamese áo dài and transparent scoring.
 * This module has no DOM, clock, random source, save writes, or game-state side effects.
 * Wardrobe cost unlocks an item once. quote is the customer's price for ONE outfit.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MayHongFashion = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STYLE_IDS = ['simple', 'tl', 'cc', 'bb', 'hg'];
  const STYLES = {
    simple: { id: 'simple', name: 'Giản dị', label: 'Giản dị', stars: 1 },
    tl: { id: 'tl', name: 'Thanh lịch', label: 'Thanh lịch', stars: 2 },
    cc: { id: 'cc', name: 'Công chúa', label: 'Công chúa', stars: 3 },
    bb: { id: 'bb', name: 'Bãi biển', label: 'Bãi biển', stars: 3 },
    hg: { id: 'hg', name: 'Hoàng gia', label: 'Hoàng gia', stars: 5 }
  };
  const VENUES = {
    garden: { id: 'garden', name: 'Vườn hoa', label: 'Vườn hoa', phrase: 'ngoài vườn hoa' },
    beach: { id: 'beach', name: 'Bãi biển', label: 'Bãi biển', phrase: 'bên bờ biển' },
    hall: { id: 'hall', name: 'Sảnh tiệc', label: 'Sảnh tiệc', phrase: 'trong sảnh tiệc' },
    palace: { id: 'palace', name: 'Cung điện', label: 'Cung điện', phrase: 'tại cung điện' }
  };

  // Related styles can be mixed deliberately; rarity never supplies score points.
  const COMPATIBILITY = {
    simple: { simple: 1, tl: 0.85, cc: 0.55, bb: 0.8, hg: 0.35 },
    tl: { simple: 0.85, tl: 1, cc: 0.72, bb: 0.8, hg: 0.75 },
    cc: { simple: 0.55, tl: 0.72, cc: 1, bb: 0.35, hg: 0.85 },
    bb: { simple: 0.8, tl: 0.8, cc: 0.35, bb: 1, hg: 0.2 },
    hg: { simple: 0.35, tl: 0.75, cc: 0.85, bb: 0.2, hg: 1 }
  };
  const MODELS = {
    st4: { id: 'st4', name: 'Bảo Trâm', style: 'cc' },
    st5: { id: 'st5', name: 'Ngọc Lan', style: 'tl' },
    st6: { id: 'st6', name: 'Yến Nhi', style: 'bb' },
    st7: { id: 'st7', name: 'Minh Thư', style: 'bb', runwayBonus: 5 },
    st8: { id: 'st8', name: 'Thu Hà', style: 'cc', coupleBonus: 1 },
    st9: { id: 'st9', name: 'Hoàng Yến', style: 'hg' }
  };

  function item(id, name, style, cost, price, venues, finish) {
    return {
      id, name, label: name, style, cost, price, quote: price, venues,
      harmonies: STYLE_IDS.filter(function (other) { return COMPATIBILITY[style][other] >= 0.75; }),
      finish: finish === undefined ? 1 : finish
    };
  }
  const CATALOG = {
    dress: [
      item('d0', 'Váy trắng 1★ đơn giản', 'simple', 0, 75, { garden: 0.95, beach: 0.9, hall: 0.75, palace: 0.35 }),
      item('d1', 'Váy Bliss Hoa Nổi', 'tl', 90, 145, { garden: 0.95, beach: 0.75, hall: 1, palace: 0.9 }),
      item('d2', 'Váy Công Chúa Mây Hồng', 'cc', 160, 230, { garden: 0.85, beach: 0.25, hall: 1, palace: 0.9 }),
      item('d3', 'Váy Voan Gió Biển', 'bb', 180, 250, { garden: 0.95, beach: 1, hall: 0.7, palace: 0.25 }),
      item('d4', 'Váy Nữ Hoàng Ánh Kim 5★', 'hg', 360, 480, { garden: 0.5, beach: 0.1, hall: 0.9, palace: 1 }),
      item('d5', 'Áo dài cưới Sen Đỏ', 'hg', 260, 320, { garden: 0.8, beach: 0.35, hall: 1, palace: 0.95 }),
      item('d6', 'Áo dài cưới Ngọc Trắng', 'tl', 130, 170, { garden: 1, beach: 0.75, hall: 1, palace: 0.85 }),
      item('d7', 'Áo dài cưới Hồng Hoa', 'cc', 180, 210, { garden: 1, beach: 0.55, hall: 0.95, palace: 0.8 })
    ],
    hair: [
      item('h0', 'Không thêm phụ kiện tóc', 'simple', 0, 0, { garden: 1, beach: 0.9, hall: 0.8, palace: 0.3 }, 0.6),
      item('h1', 'Kẹp hoa ngọc', 'tl', 40, 12, { garden: 1, beach: 0.85, hall: 1, palace: 0.9 }),
      item('h2', 'Nơ hồng Mây Hồng', 'cc', 65, 18, { garden: 0.9, beach: 0.35, hall: 1, palace: 0.9 }),
      item('h3', 'Kẹp vỏ sò biển', 'bb', 70, 20, { garden: 1, beach: 1, hall: 0.65, palace: 0.25 }),
      item('h4', 'Lược cài lá vàng 5★', 'hg', 130, 35, { garden: 0.6, beach: 0.15, hall: 0.9, palace: 1 })
    ],
    veil: [
      item('v0', 'Voan ngắn cơ bản', 'simple', 0, 0, { garden: 1, beach: 1, hall: 0.8, palace: 0.35 }, 0.6),
      item('v1', 'Khăn voan dài đính ngọc', 'tl', 45, 10, { garden: 0.9, beach: 0.5, hall: 1, palace: 0.9 }),
      item('v2', 'Voan vương miện ngọc hồng', 'cc', 70, 16, { garden: 0.85, beach: 0.25, hall: 1, palace: 0.95 }),
      item('v3', 'Voan vòng hoa vỏ sò', 'bb', 75, 18, { garden: 1, beach: 1, hall: 0.55, palace: 0.2 }),
      item('v4', 'Vương miện Nữ hoàng 5★', 'hg', 135, 30, { garden: 0.6, beach: 0.1, hall: 0.9, palace: 1 })
    ]
  };
  const INDEX = {};
  Object.keys(CATALOG).forEach(function (category) {
    CATALOG[category].forEach(function (entry) { INDEX[entry.id] = entry; });
  });

  function deepFreeze(value) {
    Object.keys(value).forEach(function (key) {
      if (value[key] && typeof value[key] === 'object') deepFreeze(value[key]);
    });
    return Object.freeze(value);
  }
  [STYLES, VENUES, MODELS, COMPATIBILITY, CATALOG, INDEX].forEach(deepFreeze);

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function integer(value, fallback, min, max) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? clamp(Math.floor(numeric), min, max) : fallback;
  }
  function validStyle(value) { return typeof value === 'string' && Object.prototype.hasOwnProperty.call(STYLES, value); }
  function validVenue(value) { return typeof value === 'string' && Object.prototype.hasOwnProperty.call(VENUES, value); }
  function itemFor(id) { return Object.prototype.hasOwnProperty.call(INDEX, id) ? INDEX[id] : null; }

  /** Validate IDs without changing the source outfit. Legacy slots survive v5 imports. */
  function normalizeOutfit(outfit) {
    const value = outfit && typeof outfit === 'object' ? outfit : {};
    const output = {};
    Object.keys(CATALOG).forEach(function (category) {
      const candidate = CATALOG[category].find(function (entry) { return entry.id === value[category]; });
      output[category] = candidate ? candidate.id : CATALOG[category][0].id;
    });
    output.top = typeof value.top === 'string' && /^t[0-4]$/.test(value.top) ? value.top : 't0';
    output.skirt = typeof value.skirt === 'string' && /^s[0-4]$/.test(value.skirt) ? value.skirt : 's0';
    output.mode = value.mode === 'mix' ? 'mix' : 'full';
    return output;
  }
  function outfitItems(outfit) {
    const normalized = normalizeOutfit(outfit);
    return { dress: INDEX[normalized.dress], hair: INDEX[normalized.hair], veil: INDEX[normalized.veil] };
  }
  /** Customer quote for one complete outfit. Couples still have a per-outfit budget. */
  function quote(outfit) {
    const pieces = outfitItems(outfit);
    return pieces.dress.price + pieces.hair.price + pieces.veil.price;
  }
  function hash(text) {
    let value = 2166136261;
    for (let i = 0; i < text.length; i++) {
      value ^= text.charCodeAt(i);
      value = Math.imul(value, 16777619);
    }
    return value >>> 0;
  }

  /** Stable requests: the same customer/day survives reloads without rerolling. */
  function requestFor(customer, day) {
    const person = customer && typeof customer === 'object' ? customer : {};
    const safeDay = integer(day, 1, 1, 999999);
    const personId = person.id === undefined || person.id === null ? (person.name || 'guest') : person.id;
    const seed = hash(String(safeDay) + '|' + String(personId) + '|' + String(person.pref || person.style || ''));
    const style = validStyle(person.pref) ? person.pref : validStyle(person.style) ? person.style : STYLE_IDS[seed % STYLE_IDS.length];
    const locations = {
      simple: ['garden', 'hall', 'beach'],
      tl: ['garden', 'hall', 'beach'],
      cc: ['garden', 'hall', 'palace'],
      bb: ['beach', 'garden'],
      hg: ['palace', 'hall']
    };
    // Day one has accessible requests: the free outfit works for its common guests,
    // and even a royal preference can be served with the 90-Xu Bliss dress.
    if (safeDay === 1) {
      locations.tl = ['garden', 'hall'];
      locations.cc = ['garden', 'hall'];
      locations.hg = ['hall'];
    }
    const venue = locations[style][seed % locations[style].length];
    const bases = { simple: 90, tl: 155, cc: 245, bb: 265, hg: 495 };
    const budget = bases[style] + [0, 15, 40, 75][(seed >>> 5) % 4];
    const beginnings = ['Mình thích', 'Mình muốn thử', 'Giúp mình chọn'];
    const brief = beginnings[(seed >>> 9) % beginnings.length] + ' phong cách ' + STYLES[style].name +
      ' cho lễ cưới ' + VENUES[venue].phrase + '. Ngân sách ' + budget + ' Xu/bộ.';
    return {
      id: 'req-' + safeDay + '-' + seed.toString(36),
      style, venue, budget, brief, isCouple: Boolean(person.isCouple)
    };
  }

  function normalizeRequest(request) {
    const value = request && typeof request === 'object' ? request : {};
    return {
      style: validStyle(value.style) ? value.style : 'simple',
      venue: validVenue(value.venue) ? value.venue : 'garden',
      budget: value.budget === undefined ? 120 : integer(value.budget, 120, 0, 1000000),
      isCouple: Boolean(value.isCouple)
    };
  }
  function styleFit(pieces, target, dressWeight, hairWeight, veilWeight) {
    return COMPATIBILITY[pieces.dress.style][target] * dressWeight +
      COMPATIBILITY[pieces.hair.style][target] * hairWeight +
      COMPATIBILITY[pieces.veil.style][target] * veilWeight;
  }
  function pairHarmony(first, second) {
    const affinity = COMPATIBILITY[first.style][second.style];
    if (affinity >= 0.75) return 1;
    if (affinity >= 0.7) return 0.9;
    if (affinity >= 0.5) return 0.65;
    if (affinity >= 0.3) return 0.4;
    return 0.2;
  }
  function harmony(pieces) {
    return (pairHarmony(pieces.dress, pieces.hair) + pairHarmony(pieces.dress, pieces.veil) +
      pairHarmony(pieces.hair, pieces.veil)) / 3;
  }
  function modelPoints(modelId, modelLevel, target, isCouple, catwalk) {
    const safeModelId = modelId || 'st4';
    const model = Object.prototype.hasOwnProperty.call(MODELS, safeModelId) ? MODELS[safeModelId] : null;
    if (!model) return 0;
    const level = integer(modelLevel === undefined ? 1 : modelLevel, 1, 1, 5);
    const matching = model.style === target;
    // The level and specialty are real points inside the 15-point cap, not a
    // percentage applied after the breakdown or an unbounded rarity multiplier.
    if (catwalk) return clamp(Math.round(5 + (matching ? 3 : 0) + (level - 1) + (model.runwayBonus || 0)), 0, 15);
    return clamp(Math.round(8 + (matching ? 4 : 0) + (level - 1) * 0.75 +
      (isCouple ? model.coupleBonus || 0 : 0)), 0, 15);
  }
  function criterion(id, label, fraction, max) {
    return { id, label, score: clamp(Math.round(fraction * max), 0, max), max };
  }
  function shortFeedback(tips) {
    const result = tips.slice(0, 2).join(' ');
    if (result.length <= 180) return result;
    const shortened = result.slice(0, 177);
    const lastSpace = shortened.lastIndexOf(' ');
    return shortened.slice(0, lastSpace > 140 ? lastSpace : 177) + '…';
  }
  function resultFor(pieces, breakdown, quotedPrice, withinBudget, tips) {
    const score = breakdown.reduce(function (total, row) { return total + row.score; }, 0);
    const accepted = withinBudget && score >= 65;
    return {
      score, accepted, withinBudget, quote: quotedPrice, breakdown,
      feedback: shortFeedback(tips), tips,
      stars: accepted ? (score >= 90 ? 3 : score >= 75 ? 2 : 1) : 0,
      styleId: pieces.dress.style
    };
  }

  /** Four visible criteria, totaling exactly 100. Budget is a hard acceptance gate. */
  function evaluate(outfit, request, modelId, modelLevel) {
    const pieces = outfitItems(outfit);
    const brief = normalizeRequest(request);
    const style = styleFit(pieces, brief.style, 0.65, 0.2, 0.15);
    const venue = pieces.dress.venues[brief.venue] * 0.6 +
      pieces.hair.venues[brief.venue] * 0.2 + pieces.veil.venues[brief.venue] * 0.2;
    const cohesion = harmony(pieces);
    const model = modelPoints(modelId, modelLevel, brief.style, brief.isCouple, false);
    const breakdown = [
      criterion('style', 'Đúng phong cách', style, 40),
      criterion('venue', 'Hợp nơi tổ chức', venue, 25),
      criterion('harmony', 'Phối hợp hài hòa', cohesion, 20),
      { id: 'model', label: 'Người mẫu', score: model, max: 15 }
    ];
    const quotedPrice = pieces.dress.price + pieces.hair.price + pieces.veil.price;
    const withinBudget = quotedPrice <= brief.budget;
    const tips = [];
    if (!withinBudget) tips.push('Vượt ngân sách ' + (quotedPrice - brief.budget) + ' Xu; thử váy hoặc phụ kiện có báo giá thấp hơn.');
    if (style < 0.75) tips.push('Chọn váy, phụ kiện tóc và voan gần phong cách ' + STYLES[brief.style].name + ' hơn.');
    if (venue < 0.75) tips.push('Bộ đồ chưa hợp không gian ' + VENUES[brief.venue].name + '; xem độ phù hợp của từng món.');
    if (cohesion < 0.8) tips.push('Phụ kiện tóc và voan đang lệch với váy; thử các phong cách phối hợp được với nhau.');
    if (!tips.length) tips.push('Bộ đồ hợp gu, hài hòa với nơi tổ chức và vừa ngân sách.');
    if (model < 10) tips.push('Người mẫu hợp phong cách hoặc được nâng cấp sẽ trình diễn thuyết phục hơn.');
    return resultFor(pieces, breakdown, quotedPrice, withinBudget, tips);
  }

  /** Catwalk has no customer budget; rivals/rewards are handled by the game. */
  function evaluateCatwalk(outfit, theme, modelId, modelLevel) {
    const candidate = theme && typeof theme === 'object' ? (theme.style || theme.id) : theme;
    const target = validStyle(candidate) ? candidate : 'simple';
    const pieces = outfitItems(outfit);
    const themeFit = styleFit(pieces, target, 0.75, 0.15, 0.1);
    const cohesion = harmony(pieces);
    const accessories = (7 * COMPATIBILITY[pieces.hair.style][target] * pieces.hair.finish +
      8 * COMPATIBILITY[pieces.veil.style][target] * pieces.veil.finish) / 15;
    const model = modelPoints(modelId, modelLevel, target, false, true);
    const breakdown = [
      criterion('theme', 'Đúng chủ đề', themeFit, 45),
      criterion('harmony', 'Phối hợp hài hòa', cohesion, 25),
      criterion('accessories', 'Phụ kiện tóc và voan', accessories, 15),
      { id: 'model', label: 'Người mẫu', score: model, max: 15 }
    ];
    const tips = [];
    if (themeFit < 0.8) tips.push('Chọn váy và phụ kiện gần chủ đề ' + STYLES[target].name + ' hơn.');
    if (cohesion < 0.8) tips.push('Phối tóc, voan và váy theo các phong cách tương đồng để tăng sự hài hòa.');
    if (accessories < 0.8) tips.push('Phụ kiện tóc và voan hợp chủ đề sẽ nâng điểm hoàn thiện bộ đồ.');
    if (!tips.length) tips.push('Bộ đồ bám sát chủ đề và các phụ kiện phối hợp hài hòa.');
    if (model < 10) tips.push('Thử người mẫu chuyên phong cách này hoặc nâng cấp khả năng trình diễn.');
    return resultFor(pieces, breakdown, pieces.dress.price + pieces.hair.price + pieces.veil.price, true, tips);
  }

  return Object.freeze({
    CATALOG, STYLES, VENUES, MODELS, COMPATIBILITY,
    requestFor, normalizeOutfit, itemFor, quote, evaluate, evaluateCatwalk
  });
});
