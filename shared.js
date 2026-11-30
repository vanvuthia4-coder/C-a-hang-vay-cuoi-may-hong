const STORAGE_KEY_CONFIG = 'mayHongConfigV3';
const STORAGE_KEY_SESSION = 'mayHongSessionV3';
const STORAGE_KEY_STATE = 'mayHongGameStateV3';

const DEFAULT_CONFIG = {
  "gameTitle": "Tiệm Váy Cưới Mây Hồng",
  "version": "v3.0.0",
  "currency": "Xu",
  "startingCoins": 120,
  "shopLevel": {
    "level": 1,
    "name": "Cấp 1: Tiệm Cũ Rách Nát"
  },
  "scaleRatio": {
    "ownerHeightPx": 116,
    "customerHeightPx": 116,
    "modelHeightPx": 116,
    "objectFit": "contain",
    "baselineAlign": true
  },
  "auth": {
    "enabled": true,
    "demoAccounts": [
      {
        "username": "chuquan",
        "role": "owner",
        "displayName": "Chủ Quán Mây Hồng"
      },
      {
        "username": "admin",
        "role": "admin",
        "displayName": "Quản Trị Viên v3"
      }
    ]
  },
  "dresses": [
    {
      "id": "vay-trang-don-gian",
      "name": "Váy trắng đơn giản",
      "style": "Giản dị",
      "stars": 1,
      "unlockCost": 0,
      "earnPerOrder": 75,
      "color": "#f8f4f0",
      "accent": "#d6c7ba",
      "imageUrl": ""
    },
    {
      "id": "vay-bliss-hoa-noi",
      "name": "Váy Bliss Hoa Nổi",
      "style": "Thanh lịch",
      "stars": 2,
      "unlockCost": 90,
      "earnPerOrder": 145,
      "color": "#fff5f7",
      "accent": "#e5a9b8",
      "imageUrl": ""
    },
    {
      "id": "vay-cong-chua-may-hong",
      "name": "Váy Công Chúa Mây Hồng",
      "style": "Công chúa",
      "stars": 3,
      "unlockCost": 160,
      "earnPerOrder": 230,
      "color": "#ffe8ef",
      "accent": "#eb8ca7",
      "imageUrl": ""
    },
    {
      "id": "vay-voan-gio-bien",
      "name": "Váy Voan Gió Biển",
      "style": "Bãi biển",
      "stars": 3,
      "unlockCost": 180,
      "earnPerOrder": 250,
      "color": "#eff9fc",
      "accent": "#87c7db",
      "imageUrl": ""
    },
    {
      "id": "vay-nu-hoang-anh-kim",
      "name": "Váy Nữ Hoàng Ánh Kim",
      "style": "Hoàng gia",
      "stars": 5,
      "unlockCost": 360,
      "earnPerOrder": 480,
      "color": "#fff8e1",
      "accent": "#dfb144",
      "imageUrl": ""
    }
  ],
  "customers": [
    {
      "id": "kh-1",
      "name": "Minh Anh",
      "hairColor": "#8d5548",
      "outfitColor": "#f2a6b3",
      "requestStyle": "Giản dị"
    },
    {
      "id": "kh-2",
      "name": "Lan Chi",
      "hairColor": "#3d2c2e",
      "outfitColor": "#f7d5dc",
      "requestStyle": "Thanh lịch"
    },
    {
      "id": "kh-3",
      "name": "Ngọc Hân",
      "hairColor": "#43534c",
      "outfitColor": "#b8dcd2",
      "requestStyle": "Bãi biển"
    }
  ],
  "stands": [
    {
      "id": "stand-1",
      "dressId": "vay-trang-don-gian",
      "unlockCost": 0,
      "unlocked": true
    },
    {
      "id": "stand-2",
      "dressId": "vay-bliss-hoa-noi",
      "unlockCost": 80,
      "unlocked": false
    },
    {
      "id": "stand-3",
      "dressId": "vay-cong-chua-may-hong",
      "unlockCost": 180,
      "unlocked": false
    },
    {
      "id": "stand-4",
      "dressId": "vay-nu-hoang-anh-kim",
      "unlockCost": 320,
      "unlocked": false
    }
  ]
};

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

async function loadGameConfig() {
  const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.warn('Config localStorage lỗi, dùng mặc định', e);
    }
  }
  try {
    const res = await fetch('./game-config.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(data));
      return data;
    }
  } catch (e) {
    // Fallback khi mở file trực tiếp qua file://
  }
  const fallback = cloneData(DEFAULT_CONFIG);
  localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(fallback));
  return fallback;
}

function saveGameConfig(cfg) {
  localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(cfg));
}

function resetGameConfig() {
  const fresh = cloneData(DEFAULT_CONFIG);
  saveGameConfig(fresh);
  return fresh;
}

function getSession() {
  const raw = localStorage.getItem(STORAGE_KEY_SESSION);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function setSession(userObj) {
  localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify({
    ...userObj,
    loggedInAt: new Date().toISOString()
  }));
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEY_SESSION);
}

function renderCharacterSvg({ hairColor = '#7d4b42', outfitColor = '#f4a9b8', isOwner = false, isModel = false, dressColor = '#ffffff', dressAccent = '#e5c1cd', imageUrl = '' }) {
  if (isModel && imageUrl) {
    return `<img src="${imageUrl}" alt="Mẫu váy" class="entity-img" />`;
  }
  if (isModel) {
    return `
      <svg class="entity-svg" viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <line x1="60" y1="8" x2="60" y2="20" stroke="#9e8579" stroke-width="3" stroke-linecap="round"/>
        <circle cx="60" cy="8" r="3.5" fill="#9e8579"/>
        <circle cx="60" cy="31" r="11" fill="#fde5d8" stroke="#8a6d62" stroke-width="2"/>
        <path d="M46 46 Q60 41 74 46 L70 64 L50 64 Z" fill="#fffaf7" stroke="#8a6d62" stroke-width="2"/>
        <path d="M50 64 L70 64 L98 124 Q60 132 22 124 Z" fill="${dressColor}" stroke="#8a6d62" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M53 64 L60 92 L67 64" fill="none" stroke="${dressAccent}" stroke-width="2.2"/>
        <path d="M34 114 Q60 122 86 114" fill="none" stroke="${dressAccent}" stroke-width="2.5" stroke-dasharray="4 3"/>
        <line x1="60" y1="124" x2="60" y2="135" stroke="#8a6d62" stroke-width="3"/>
        <ellipse cx="60" cy="136" rx="18" ry="3.5" fill="#8a6d62"/>
      </svg>
    `;
  }
  return `
    <svg class="entity-svg" viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M36 42 Q60 14 84 42 L86 78 Q74 72 68 52 L52 52 Q46 72 34 78 Z" fill="${hairColor}" stroke="#5b4640" stroke-width="2"/>
      <circle cx="60" cy="46" r="18" fill="#fde5d8" stroke="#5b4640" stroke-width="2"/>
      <circle cx="53.5" cy="46" r="2.6" fill="#3c2f2d"/>
      <circle cx="66.5" cy="46" r="2.6" fill="#3c2f2d"/>
      <path d="M56.5 53 Q60 56.5 63.5 53" fill="none" stroke="#b96d77" stroke-width="2" stroke-linecap="round"/>
      ${isOwner ? `<path d="M44 29 Q60 21 76 29 L73 35 Q60 29 47 35 Z" fill="#f5b8c8" stroke="#5b4640" stroke-width="1.6"/>` : ''}
      <path d="M44 65 L76 65 L84 104 L36 104 Z" fill="${outfitColor}" stroke="#5b4640" stroke-width="2" stroke-linejoin="round"/>
      ${isOwner ? `<path d="M50 65 L60 86 L70 65" fill="none" stroke="#ffffff" stroke-width="2.2"/>` : ''}
      <line x1="50" y1="104" x2="50" y2="128" stroke="#5b4640" stroke-width="3" stroke-linecap="round"/>
      <line x1="70" y1="104" x2="70" y2="128" stroke="#5b4640" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="48" cy="130" rx="7" ry="3.5" fill="#6b534c"/>
      <ellipse cx="72" cy="130" rx="7" ry="3.5" fill="#6b534c"/>
    </svg>
  `;
}
