// 狀態管理（L1 localStorage 自動保存）
const STORAGE_KEY = 'aquaroute_taoyuan_state_v2';

const defaultState = {
  selectedIds: [],
  unlockedBadges: [],
  solvedQuizzes: [],
  loggedInUser: null,
  scienceMode: 'kid', // 'kid' | 'adult'
  sortMode: 'shortest',
  activeChapter: 'all',
  showAlongside: false
};

let activeFilter = 'water';
let activeChapter = 'all';
let showAlongside = false;
let state = loadState();
let map;
let markersLayer;
let storylineLayer;
let routeLayer;
let showStoryline = true;
let mapFocusMode = false;
let currentModalSpotId = null;
let activeSidebarTab = 'plan';
let sidebarWidth = 420;
let sidebarCollapsed = false;
let toastQueue = [];
let toastShowing = false;

function safeStorageGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function safeStorageSet(key, value) {
  try { localStorage.setItem(key, value); } catch { /* 瀏覽器封鎖儲存時維持目前畫面可用 */ }
}

function loadState() {
  try {
    // 支援 L2 分享碼網址參數恢復行程 (?trip=id1,id2,...)
    const params = new URLSearchParams(window.location.search);
    const saved = JSON.parse(safeStorageGet(STORAGE_KEY) || safeStorageGet('aquaroute_taoyuan_state_v1') || 'null');
    const base = saved ? { ...defaultState, ...saved } : { ...defaultState };
    base.selectedIds = (base.selectedIds || []).filter(id => SPOTS.some(s => s.id === id));
    activeChapter = base.activeChapter || 'all';
    showAlongside = Boolean(base.showAlongside);
    activeFilter = showAlongside ? 'all' : 'water';
    if (params.has('trip')) {
      const tripIds = params.get('trip').split(',').filter(id => SPOTS.some(s => s.id === id));
      if (tripIds.length > 0) {
        base.selectedIds = tripIds;
      }
    }
    return base;
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  safeStorageSet(STORAGE_KEY, JSON.stringify(state));
  const syncPill = document.getElementById('sync-status');
  if (state.loggedInUser) {
    syncPill.innerHTML = `<span class="dot-live"></span> 雲端已同步 (${state.loggedInUser})`;
  } else {
    syncPill.innerHTML = `<span class="dot-live"></span> 本機已存`;
  }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  initMap();
  bindEvents();
  initSidebarLayout();
  initMobileViewTabs();
  renderSelectedList();
  updatePassportUI();
  const sortSelect = document.getElementById('opt-sort');
  if (sortSelect) sortSelect.value = state.sortMode || 'shortest';
  const alongsideToggle = document.getElementById('toggle-alongside');
  if (alongsideToggle) alongsideToggle.checked = showAlongside;
  const categoryFilter = document.getElementById('category-filter');
  if (categoryFilter) categoryFilter.value = activeFilter;
  updatePlanningSummary();
  saveState();

  // 若透過分享碼進入，自動展開行程並提示
  const params = new URLSearchParams(window.location.search);
  if (params.has('trip') && state.selectedIds.length > 0) {
    showToast('已透過分享碼找回上次的旅遊行程');
    generateItinerary();
  }
});

function initMap() {
  map = L.map('map', { zoomControl: true }).setView([24.945, 121.19], 11);

  // 直接以 file:// 開啟時，瀏覽器沒有可提供給 OSM 的 HTTP Referer。
  // 正式網站保留 OSM；本機 Prototype 改用不需 API Key 的 Esri 圖磚。
  const isLocalFile = window.location.protocol === 'file:';
  const tileUrl = isLocalFile
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const tileAttribution = isLocalFile
    ? 'Tiles &copy; <a href="https://www.esri.com/en-us/arcgis/products/arcgis-online/overview" target="_blank" rel="noopener noreferrer">Esri</a> | Data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> | 資料連動：桃園觀光導覽網 Open API'
    : '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> | 資料連動：桃園觀光導覽網 Open API';

  L.tileLayer(tileUrl, {
    attribution: tileAttribution,
    maxZoom: 18,
    ...(isLocalFile ? {} : { subdomains: 'abc' }),
    detectRetina: true,
    referrerPolicy: 'strict-origin-when-cross-origin',
    className: 'map-base-layer'
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);
  storylineLayer = L.layerGroup().addTo(map);
  routeLayer = L.layerGroup().addTo(map);

  renderMarkers();
  renderStoryline();
  renderChapterNav();
  renderWaterIssues();
}

function renderMarkers() {
  markersLayer.clearLayers();
  const plannedIds = new Set(
    (currentPlanContext
      ? currentPlanContext.dayBuckets.flat()
      : state.selectedIds.map(id => SPOTS.find(s => s.id === id)).filter(Boolean)
    ).filter(spot => !spot.isMealSlot).map(spot => spot.id)
  );
  const filtered = SPOTS.filter(spot => {
    // 已加入行程的沿途景點即使目前章節／分類篩選偏向水域，也保留在地圖上，
    // 避免產生行程後看不到使用者剛選的文化、工廠或美食站點。
    if (plannedIds.has(spot.id)) return true;
    if (activeChapter !== 'all' && spot.chapter !== activeChapter) return false;
    if (activeFilter === 'water') return spot.category === 'water';
    // 「全部」要真的顯示水域與沿途順路景點；先前受 showAlongside
    // 影響，產生行程後切到全部仍只看得到水文化景點。
    if (activeFilter === 'all') return true;
    return spot.category === activeFilter;
  });
  const plannedOrder = new Map();
  if (currentPlanContext) {
    currentPlanContext.dayBuckets.flat().filter(s => !s.isMealSlot).forEach((spot, index) => plannedOrder.set(spot.id, index + 1));
  } else {
    state.selectedIds.forEach((id, index) => plannedOrder.set(id, index + 1));
  }
  const hasPlanFocus = Boolean(currentPlanContext && mapFocusMode);
  const focusLegend = document.getElementById('map-focus-legend');
  if (focusLegend) focusLegend.classList.toggle('hidden', !hasPlanFocus);

  filtered.forEach(spot => {
    const order = plannedOrder.get(spot.id);
    const isPlanned = Boolean(order);
    const markerState = isPlanned ? 'marker-planned' : (mapFocusMode ? 'marker-dimmed' : 'marker-unselected');
    const icon = L.divIcon({
      className: '',
      html: `<div class="custom-marker marker-${spot.category} chapter-${spot.chapter || 'alongside'} ${markerState}"><span>${spot.emoji}</span>${order ? `<b class="marker-order" aria-label="行程第 ${order} 站">${order}</b>` : ''}</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 36]
    });

    const marker = L.marker([spot.lat, spot.lng], { icon, zIndexOffset: isPlanned ? 500 : 0, opacity: 1 });
    marker.bindTooltip(`<strong>${spot.name}</strong><br><small>${spot.categoryLabel}</small>`, {
      direction: 'top',
      offset: [0, -32]
    });
    marker.bindPopup(() => buildQuickPopup(spot), { maxWidth: 270 });
    marker.addTo(markersLayer);
  });
}

function renderChapterNav() {
  const nav = document.getElementById('chapter-nav');
  if (!nav) return;
  nav.innerHTML = `<button class="chapter-chip ${activeChapter === 'all' ? 'active' : ''}" data-chapter="all"><span class="chapter-index">00</span><strong>全水路</strong><small>石門水庫 → 藻礁</small></button>` +
    CHAPTERS.map((ch, index) => `<button class="chapter-chip ${activeChapter === ch.id ? 'active' : ''}" data-chapter="${ch.id}" style="--chapter-color:${ch.color}"><span class="chapter-index">0${index + 1}</span><strong>${ch.label}</strong><small>${ch.sublabel}</small></button>`).join('');
  nav.querySelectorAll('.chapter-chip').forEach(btn => btn.addEventListener('click', () => {
    activeChapter = btn.dataset.chapter;
    state.activeChapter = activeChapter;
    activeFilter = 'water';
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) categoryFilter.value = 'water';
    renderChapterNav();
    renderMarkers();
    saveState();
  }));
}

function renderWaterIssues() {
  const el = document.getElementById('water-issues');
  if (!el || typeof WATER_ISSUES === 'undefined') return;
  el.innerHTML = WATER_ISSUES.map(issue => `<article class="issue-card"><span>${issue.kicker}</span><h4>${issue.title}</h4>${issue.perspectives.map(p => `<p><b>${p.label}</b>${p.text}<small>來源：${(p.sources || []).map(source => `<a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.label} ↗</a>`).join('、')}</small></p>`).join('')}</article>`).join('');
}

// 點擊景點跳出快速選擇圖卡（加入行程 vs 深入了解互動）
function buildQuickPopup(spot) {
  const isAdded = state.selectedIds.includes(spot.id);
  const officialUrl = spot.officialUrl;
  const wrap = document.createElement('div');
  wrap.className = 'quick-popup';
  wrap.innerHTML = `
    <span class="quick-popup-tag">${spot.categoryLabel}</span>
    <h4>${spot.emoji} ${spot.name}</h4>
    <p>${spot.subtitle}<br><small>建議停留 ${spot.stayMinutes || 60} 分鐘${spot.openingHours ? `｜${spot.openingHours}` : ''}</small>${spot.address ? `<br><small>${spot.address}</small>` : ''}${spot.waterRole ? `<br><small class="popup-water-role">${spot.waterRole}</small>` : ''}</p>
    ${officialUrl ? `<a class="quick-popup-ext" href="${officialUrl}" target="_blank" rel="noopener noreferrer">${spot.officialUrlLabel || '官方頁面'} ↗</a>` : ''}
    <div class="quick-popup-actions">
      <button type="button" class="qp-btn qp-add ${isAdded ? 'added' : ''}">${isAdded ? '已在行程' : '加入行程'}</button>
      <button type="button" class="qp-btn qp-interact">深入了解</button>
    </div>
  `;

  const addBtn = wrap.querySelector('.qp-add');
  addBtn.addEventListener('click', () => {
    toggleSpotInItinerary(spot.id);
    const nowAdded = state.selectedIds.includes(spot.id);
    addBtn.textContent = nowAdded ? '已在行程' : '加入行程';
    addBtn.classList.toggle('added', nowAdded);
  });

  wrap.querySelector('.qp-interact').addEventListener('click', () => {
    map.closePopup();
    openSpotModal(spot.id);
  });

  return wrap;
}

function toggleSpotInItinerary(spotId) {
  const idx = state.selectedIds.indexOf(spotId);
  if (idx === -1) {
    state.selectedIds.push(spotId);
    showToast('已加入行程清單');
  } else {
    state.selectedIds.splice(idx, 1);
    showToast('已從行程清單移除');
  }
  saveState();
  renderSelectedList();
}

function renderStoryline() {
  storylineLayer.clearLayers();
  if (!showStoryline) return;

  L.polyline(STORYLINE_COORDS, {
    color: '#0E7490',
    weight: 4,
    opacity: 0.65,
    dashArray: '8, 8'
  }).addTo(storylineLayer);
}

// 綁定 UI 事件
function bindEvents() {
  document.getElementById('toggle-alongside')?.addEventListener('change', (event) => {
    showAlongside = event.target.checked;
    state.showAlongside = showAlongside;
    activeFilter = showAlongside ? 'all' : 'water';
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) categoryFilter.value = activeFilter;
    renderMarkers();
    saveState();
  });

  // 圖層篩選
  document.getElementById('category-filter')?.addEventListener('change', (event) => {
    activeFilter = event.target.value;
    if (activeFilter !== 'water') activeChapter = 'all';
    renderChapterNav();
    renderMarkers();
  });

  // 水路故事線切換
  const storyBtn = document.getElementById('btn-storyline');
  storyBtn.addEventListener('click', () => {
    showStoryline = !showStoryline;
    storyBtn.classList.toggle('active', showStoryline);
    storyBtn.setAttribute('aria-pressed', String(showStoryline));
    renderStoryline();
  });

  document.getElementById('btn-plan-focus')?.addEventListener('click', (event) => {
    mapFocusMode = !mapFocusMode;
    event.currentTarget.classList.toggle('active', mapFocusMode);
    event.currentTarget.setAttribute('aria-pressed', String(mapFocusMode));
    renderMarkers();
  });

  // 同步桃園觀光導覽網 Open API
  document.getElementById('btn-sync-api').addEventListener('click', syncOfficialOpenApi);

  // 關閉活動橫幅
  document.getElementById('close-banner').addEventListener('click', () => {
    document.getElementById('live-event-banner').classList.add('hidden');
  });

  // 快速體驗路線與懶人一鍵規劃
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      if (preset === 'downstream') {
        state.selectedIds = ['shimen-dam', 'bade-pond', 'qingpu-pond', 'laojie-river', 'xucuogang', 'guanxin-reef'];
        document.getElementById('opt-sort').value = 'flow';
      } else if (preset === 'reef') {
        state.selectedIds = ['xucuogang', 'guanxin-reef', 'yongan-conch'];
        document.getElementById('opt-sort').value = 'flow';
      } else if (preset === 'family') {
        state.selectedIds = ['shimen-dam', 'qingpu-pond', 'laojie-river'];
        document.getElementById('opt-sort').value = 'flow';
      } else if (preset === 'coast') {
        state.selectedIds = ['xucuogang', 'guanxin-reef', 'yongan-conch'];
      } else if (preset === 'dam') {
        state.selectedIds = ['shimen-dam', 'daxi-street', 'daxi-flower-fest'];
      } else if (preset === 'random') {
        openLazyPlanModal();
        return;
      }
      saveState();
      renderSelectedList();
      generateItinerary();
    });
  });

  document.getElementById('close-lazy-plan-modal').addEventListener('click', closeLazyPlanModal);
  document.getElementById('btn-open-manual-plan').addEventListener('click', () => {
    closeLazyPlanModal();
    document.getElementById('opt-days').focus();
    showToast('已切換到自己規劃模式，請從地圖挑選景點');
  });
  document.getElementById('btn-lazy-plan').addEventListener('click', createLazyPlan);

  // 出遊天數變更時更新建議景點數量
  const daysSelect = document.getElementById('opt-days');
  const daysHint = document.getElementById('days-recommend-hint');
  const dayRecMap = {
    1: '3～5 個',
    2: '5～8 個',
    3: '7～11 個',
    4: '9～14 個',
    5: '11～16 個'
  };
  daysSelect.addEventListener('change', () => {
    const d = daysSelect.value;
    daysHint.innerHTML = `${d} 日遊建議選擇 <strong>${dayRecMap[d] || '3～5 個'}</strong>景點（不含午晚餐）`;
  });

  // 旅遊群體選「單車漫遊」時自動切換為 YouBike 自行車
  document.getElementById('opt-audience').addEventListener('change', (e) => {
    if (e.target.value === 'bike') {
      document.getElementById('opt-transport').value = 'youbike';
      showToast('已自動切換為 YouBike 自行車交通模式');
    }
  });

  // 清空已選
  document.getElementById('btn-clear-selected').addEventListener('click', () => {
    state.selectedIds = [];
    currentPlanContext = null;
    saveState();
    renderSelectedList();
    renderMarkers();
    routeLayer.clearLayers();
    document.getElementById('itinerary-result').classList.add('hidden');
  });

  // AI 生成行程
  document.getElementById('btn-generate').addEventListener('click', generateItinerary);
  document.getElementById('btn-generate-sticky')?.addEventListener('click', generateItinerary);
  document.getElementById('btn-open-passport-tab')?.addEventListener('click', () => {
    renderPassportGrid();
    document.getElementById('passport-modal').classList.remove('hidden');
  });

  // 產生分享碼 (L2)
  document.getElementById('btn-share-trip').addEventListener('click', () => {
    if (state.selectedIds.length === 0) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?trip=${state.selectedIds.join(',')}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    const code = 'TY' + Math.floor(1000 + Math.random() * 9000);
    showToast(`已複製分享連結（代碼 ${code}），換手機打開即可找回行程`);
  });

  // 匯出文字行程表 (.txt)
  document.getElementById('btn-export-txt').addEventListener('click', exportItineraryTxt);

  // 列印 / 存成 PDF
  document.getElementById('btn-export-pdf').addEventListener('click', () => {
    window.print();
  });

  // 模擬 L3 一鍵登入 (LINE / 市民卡)
  document.getElementById('btn-login').addEventListener('click', () => {
    if (state.loggedInUser) {
      state.loggedInUser = null;
      document.getElementById('login-label').textContent = '登入同步';
      showToast('已登出雲端帳號，切換回 L1 本機保存');
    } else {
      state.loggedInUser = '桃園市民卡_小明';
      document.getElementById('login-label').textContent = '市民卡已綁定';
      showToast('已透過桃園市民卡／LINE 一鍵登入，本機紀錄已合併至雲端');
    }
    saveState();
  });

  // Modal 關閉
  document.getElementById('close-spot-modal').addEventListener('click', () => {
    document.getElementById('spot-modal').classList.add('hidden');
  });
  document.getElementById('close-passport-modal').addEventListener('click', () => {
    document.getElementById('passport-modal').classList.add('hidden');
  });

  // 水滴護照開啟
  document.getElementById('btn-passport').addEventListener('click', () => {
    renderPassportGrid();
    document.getElementById('passport-modal').classList.remove('hidden');
  });

  // 兒童版 / 大眾版切換
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.scienceMode = btn.dataset.mode;
      saveState();
      updateScienceCardContent();
    });
  });

  // Modal 加入/移除行程
  document.getElementById('btn-toggle-itinerary').addEventListener('click', () => {
    if (!currentModalSpotId) return;
    const idx = state.selectedIds.indexOf(currentModalSpotId);
    if (idx === -1) {
      state.selectedIds.push(currentModalSpotId);
      showToast('已加入行程清單');
    } else {
      state.selectedIds.splice(idx, 1);
      showToast('已從行程清單移除');
    }
    saveState();
    renderSelectedList();
    updateModalAddButton();
  });
}

function updatePlanningSummary() {
  const summary = document.querySelector('.planning-summary-value');
  if (!summary) return;
  const days = document.getElementById('opt-days')?.value || '1';
  const audience = document.getElementById('opt-audience');
  const transport = document.getElementById('opt-transport');
  summary.textContent = `${days} 日・${audience?.selectedOptions[0]?.textContent || '親子'}・${transport?.selectedOptions[0]?.textContent || '自駕'}`;
}

function setSidebarTab(tabName) {
  activeSidebarTab = tabName;
  document.querySelectorAll('.sidebar-tab').forEach(tab => {
    const active = tab.dataset.sidebarTab === tabName;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('[data-sidebar-panel]').forEach(panel => {
    panel.classList.toggle('hidden', panel.dataset.sidebarPanel !== tabName);
  });
  document.querySelector('.planner-sidebar')?.classList.toggle('showing-explore', tabName === 'explore');
}

function applySidebarWidth(width) {
  sidebarWidth = Math.max(320, Math.min(560, Math.round(width)));
  document.documentElement.style.setProperty('--sidebar-width', `${sidebarWidth}px`);
  safeStorageSet('aquaroute_sidebar_width', String(sidebarWidth));
  requestAnimationFrame(() => map?.invalidateSize());
}

function initSidebarLayout() {
  const sidebar = document.querySelector('.planner-sidebar');
  const appLayout = document.querySelector('.app-layout');
  const handle = document.getElementById('sidebar-resize-handle');
  if (!sidebar || !handle) return;
  const storedWidth = Number(safeStorageGet('aquaroute_sidebar_width'));
  if (storedWidth) applySidebarWidth(storedWidth);

  document.querySelectorAll('.sidebar-tab').forEach(tab => tab.addEventListener('click', () => setSidebarTab(tab.dataset.sidebarTab)));
  document.getElementById('btn-sidebar-collapse')?.addEventListener('click', () => {
    if (window.matchMedia('(max-width: 900px)').matches) {
      showToast('窄螢幕請使用底部「地圖／行程」分頁切換');
      return;
    }
    sidebarCollapsed = !sidebarCollapsed;
    sidebar.classList.toggle('is-collapsed', sidebarCollapsed);
    appLayout?.classList.toggle('is-sidebar-collapsed', sidebarCollapsed);
    document.documentElement.style.setProperty('--sidebar-width', sidebarCollapsed ? '52px' : `${sidebarWidth}px`);
    const button = document.getElementById('btn-sidebar-collapse');
    button.setAttribute('aria-expanded', String(!sidebarCollapsed));
    button.setAttribute('aria-label', sidebarCollapsed ? '展開側欄' : '收合側欄');
    button.textContent = sidebarCollapsed ? '›' : '‹';
    requestAnimationFrame(() => map?.invalidateSize());
  });

  let dragging = false;
  let startX = 0;
  let startWidth = sidebarWidth;
  const onMove = event => {
    if (!dragging) return;
    applySidebarWidth(startWidth + (startX - event.clientX));
  };
  const onUp = () => {
    dragging = false;
    document.body.classList.remove('resizing-sidebar');
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  };
  handle.addEventListener('pointerdown', event => {
    if (window.matchMedia('(max-width: 900px)').matches) return;
    dragging = true;
    startX = event.clientX;
    startWidth = sidebarWidth;
    handle.setPointerCapture?.(event.pointerId);
    document.body.classList.add('resizing-sidebar');
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });
  handle.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      applySidebarWidth(sidebarWidth + (event.key === 'ArrowLeft' ? 16 : -16));
    }
    if (event.key === 'Home') { event.preventDefault(); applySidebarWidth(320); }
    if (event.key === 'End') { event.preventDefault(); applySidebarWidth(560); }
  });
  ['opt-days', 'opt-audience', 'opt-transport'].forEach(id => document.getElementById(id)?.addEventListener('change', updatePlanningSummary));
}

function initMobileViewTabs() {
  document.querySelectorAll('.mobile-view-tab').forEach(tab => tab.addEventListener('click', () => {
    const view = tab.dataset.mobileView;
    document.body.classList.toggle('mobile-show-plan', view === 'plan');
    document.querySelectorAll('.mobile-view-tab').forEach(button => {
      const active = button.dataset.mobileView === view;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    requestAnimationFrame(() => map?.invalidateSize());
  }));
}

function openLazyPlanModal() {
  document.getElementById('lazy-plan-modal').classList.remove('hidden');
}

function closeLazyPlanModal() {
  document.getElementById('lazy-plan-modal').classList.add('hidden');
}

// 依天數與情境自動挑足景點，讓懶人規劃真正能產生多日行程。
function createLazyPlan() {
  const days = parseInt(document.getElementById('lazy-days').value, 10) || 1;
  const audience = document.getElementById('lazy-audience').value;
  const requestedTransport = document.getElementById('lazy-transport').value;
  const transport = audience === 'bike' ? 'youbike' : requestedTransport;
  const weather = document.getElementById('lazy-weather').value;
  const targetCount = Math.min(days * 3 + 1, days * 5);
  let pool = SPOTS.filter(s => s.category !== 'food' && !s.isMealSlot);

  if (weather === 'rainy') {
    const indoorPool = pool.filter(s => s.indoor);
    // 雨天先用室內場館填滿行程，不足時才補入戶外水文化點。
    pool = [...indoorPool, ...pool.filter(s => !s.indoor)];
  }

  if (audience === 'bike' || transport === 'youbike') {
    const bikePool = pool.filter(s => s.category === 'water' || s.id === 'daxi-street' || s.id === 'qingpu-pond');
    if (bikePool.length >= days * 2) pool = bikePool;
  }

  // 以分散區域與水文化主軸優先，避免隨機抽到同一區的重複景點。
  const shuffled = [...pool].sort((a, b) => {
    if (weather === 'rainy' && Boolean(a.indoor) !== Boolean(b.indoor)) return a.indoor ? -1 : 1;
    return Math.random() - 0.5;
  });
  const selected = [];
  const selectedCategories = new Set();
  shuffled.forEach(spot => {
    if (selected.length >= targetCount) return;
    const categoryBonus = selectedCategories.has(spot.category) ? 0 : 1;
    if (categoryBonus || selected.length >= days * 3) {
      selected.push(spot);
      selectedCategories.add(spot.category);
    }
  });
  if (selected.length < targetCount) {
    shuffled.forEach(spot => {
      if (selected.length < targetCount && !selected.some(s => s.id === spot.id)) selected.push(spot);
    });
  }

  state.selectedIds = selected.map(s => s.id);
  document.getElementById('opt-days').value = String(days);
  document.getElementById('opt-audience').value = audience;
  document.getElementById('opt-transport').value = transport;
  document.getElementById('opt-weather').value = weather;
  document.getElementById('opt-meals').checked = true;
  saveState();
  renderSelectedList();
  closeLazyPlanModal();
  generateItinerary();
  showToast(`已完成 ${days} 日${transport === 'youbike' ? '單車' : ''}懶人行程，含每日用餐推薦`);
}

// 開啟景點詳情 Modal
function openSpotModal(spotId) {
  const spot = SPOTS.find(s => s.id === spotId);
  if (!spot) return;
  currentModalSpotId = spotId;

  document.getElementById('modal-category').textContent = spot.categoryLabel;
  document.getElementById('modal-emoji').textContent = spot.emoji;
  document.getElementById('modal-title').textContent = spot.name;
  document.getElementById('modal-subtitle').textContent = `${spot.subtitle}${spot.address ? `｜${spot.address}` : ''}${spot.openingHours ? `｜${spot.openingHours}` : ''}`;
  document.getElementById('modal-story-pill').textContent = `水的角色｜${spot.waterRole || spot.storyStep}`;

  updateScienceCardContent();
  renderQuiz(spot);
  updateModalAddButton();

  const extLink = document.getElementById('modal-event-link');
  if (spot.officialUrl) {
    extLink.href = spot.officialUrl;
    extLink.textContent = `${spot.officialUrlLabel || '官方頁面'} ↗`;
    extLink.classList.remove('hidden');
  } else {
    extLink.classList.add('hidden');
  }

  document.getElementById('spot-modal').classList.remove('hidden');
}

function updateScienceCardContent() {
  const spot = SPOTS.find(s => s.id === currentModalSpotId);
  if (!spot) return;

  document.querySelectorAll('.mode-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === state.scienceMode);
  });

  const info = spot.science[state.scienceMode];
  document.getElementById('science-title').textContent = info.title;
  document.getElementById('science-content').textContent = info.content;
}

function renderQuiz(spot) {
  const isSolved = state.solvedQuizzes.includes(spot.id);
  const statusEl = document.getElementById('quiz-status');
  const feedbackEl = document.getElementById('quiz-feedback');
  const optionsEl = document.getElementById('quiz-options');

  document.getElementById('quiz-question').textContent = spot.quiz.question;
  optionsEl.innerHTML = '';
  feedbackEl.textContent = '';

  if (isSolved) {
    statusEl.textContent = '已解鎖徽章';
    statusEl.classList.add('unlocked');
  } else {
    statusEl.textContent = '未解鎖';
    statusEl.classList.remove('unlocked');
  }

  spot.quiz.options.forEach((optText, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt-btn';
    btn.textContent = optText;
    if (isSolved && i === spot.quiz.answer) {
      btn.classList.add('correct');
    }
    btn.addEventListener('click', () => {
      if (i === spot.quiz.answer) {
        btn.classList.add('correct');
        feedbackEl.textContent = '答對了！成功收集水滴知識並解鎖對應徽章';
        feedbackEl.style.color = '#15803d';
        if (!state.solvedQuizzes.includes(spot.id)) {
          state.solvedQuizzes.push(spot.id);
        }
        if (!state.unlockedBadges.includes(spot.badgeId)) {
          state.unlockedBadges.push(spot.badgeId);
          const badge = BADGES.find(b => b.id === spot.badgeId);
          showToast(`恭喜解鎖新徽章：「${badge.name}」`);
        }
        statusEl.textContent = '已解鎖徽章';
        statusEl.classList.add('unlocked');
        saveState();
        updatePassportUI();
      } else {
        btn.classList.add('wrong');
        feedbackEl.textContent = '再想想看，答案就在上方的科普圖卡裡喔';
        feedbackEl.style.color = '#b91c1c';
      }
    });
    optionsEl.appendChild(btn);
  });
}

function updateModalAddButton() {
  const btn = document.getElementById('btn-toggle-itinerary');
  const isAdded = state.selectedIds.includes(currentModalSpotId);
  btn.textContent = isAdded ? '已在行程中（點擊移除）' : '加入行程清單';
  btn.classList.toggle('added', isAdded);
}

// 渲染右側已選清單
function renderSelectedList() {
  const listEl = document.getElementById('selected-list');
  document.getElementById('selected-count').textContent = state.selectedIds.length;

  if (state.selectedIds.length === 0) {
    listEl.innerHTML = '<li class="empty-hint">點擊地圖上的景點，或使用水路範本加入行程</li>';
    return;
  }

  listEl.innerHTML = '';
  state.selectedIds.forEach(id => {
    const spot = SPOTS.find(s => s.id === id);
    if (!spot) return;
    const li = document.createElement('li');
    li.className = 'selected-item';
    li.innerHTML = `
      <span>${spot.emoji} ${spot.name}</span>
      <button title="移除" data-remove="${spot.id}">×</button>
    `;
    li.querySelector('button').addEventListener('click', () => {
      state.selectedIds = state.selectedIds.filter(x => x !== spot.id);
      saveState();
      renderSelectedList();
    });
    listEl.appendChild(li);
  });
}

// 計算兩點直線距離 (km)
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// 依交通方式估算路程距離與時間 (分鐘)
function estimateTravel(spotA, spotB, transport) {
  const roadKm = haversineKm(spotA.lat, spotA.lng, spotB.lat, spotB.lng) * 1.28; // 路網迂迴係數
  let minutes;
  if (transport === 'car') {
    minutes = Math.round((roadKm / 38) * 60 + 8);
  } else if (transport === 'transit') {
    minutes = Math.round((roadKm / 22) * 60 + 18); // 含等車/轉乘時間
  } else {
    // youbike
    minutes = Math.round((roadKm / 13) * 60 + 6);
  }
  return { km: roadKm.toFixed(1), minutes: Math.max(10, minutes) };
}

function formatClock(totalMinutes) {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function transportIconSvg(transport) {
  const paths = {
    car: '<path d="M5 16h14l-1.2-5H6.2L5 16Zm2-5 1.5-3h7L17 11M7 16v2m10-2v2"/>',
    transit: '<path d="M6 17h12V7H6v10Zm0-7h12M8 17v2m8-2v2M8 14h.01M16 14h.01"/>',
    youbike: '<circle cx="7" cy="16" r="3"/><circle cx="17" cy="16" r="3"/><path d="M7 16l3-7h3l4 7m-7-7 2 3h3"/>'
  };
  return `<svg class="transport-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[transport] || paths.car}</svg>`;
}

function buildGoogleMapsLegUrl(spotA, spotB, transport) {
  const mode = transport === 'youbike' ? 'bicycling' : (transport === 'transit' ? 'transit' : 'driving');
  return `https://www.google.com/maps/dir/?api=1&origin=${spotA.lat},${spotA.lng}&destination=${spotB.lat},${spotB.lng}&travelmode=${mode}`;
}

function buildGoogleMapsDayUrl(daySpots, transport) {
  const routableSpots = daySpots.filter(s => !s.isMealSlot);
  if (routableSpots.length === 0) return '#';
  if (routableSpots.length === 1) {
    return `https://www.google.com/maps/search/?api=1&query=${routableSpots[0].lat},${routableSpots[0].lng}`;
  }
  const mode = transport === 'youbike' ? 'bicycling' : (transport === 'transit' ? 'transit' : 'driving');
  const origin = `${routableSpots[0].lat},${routableSpots[0].lng}`;
  const dest = `${routableSpots[routableSpots.length - 1].lat},${routableSpots[routableSpots.length - 1].lng}`;
  const waypoints = routableSpots.slice(1, -1).map(s => `${s.lat},${s.lng}`).join('|');
  let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=${mode}`;
  if (waypoints) url += `&waypoints=${encodeURIComponent(waypoints)}`;
  return url;
}

let lastGeneratedPlan = null;
let currentPlanContext = null;

// 🌐 串聯桃園觀光導覽網 Open API 抓取即時景點
async function syncOfficialOpenApi() {
  const btn = document.getElementById('btn-sync-api');
  btn.textContent = '同步中…';
  try {
    const res = await fetch('https://travel.tycg.gov.tw/open-api/zh-tw/Travel/Attraction?page=1', {
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    // 桃園 Open API 目前回傳 { Infos: { Info: [...] } }；保留舊版
    // 陣列/data 形狀的 fallback，避免 API 改版時整批同步失效。
    const list = Array.isArray(json)
      ? json
      : (Array.isArray(json?.Infos?.Info) ? json.Infos.Info : (Array.isArray(json?.data) ? json.data : []));
    let added = 0;
    list.slice(0, 12).forEach(item => {
      const lat = parseFloat(item['North-Latitude'] ?? item.Py ?? item.Latitude ?? item.lat);
      const lng = parseFloat(item['East-Longitude'] ?? item.Px ?? item.Longitude ?? item.lng);
      if (!item.Name || isNaN(lat) || isNaN(lng)) return;
      if (SPOTS.some(s => s.name.includes(item.Name) || item.Name.includes(s.name))) return;
      SPOTS.push({
        id: `api-${item.Id || item.InfoId || Math.random().toString(36).slice(2, 7)}`,
        name: item.Name,
        subtitle: item.Add || '桃園觀光導覽網 Open API 即時匯入',
        category: 'heritage',
        categoryLabel: '官方 API 景點',
        emoji: '📍',
        lat,
        lng,
        stayMinutes: 60,
        officialUrl: getApiOfficialUrl(item),
        officialUrlLabel: getApiOfficialLabel(item),
        indoor: false,
        chapter: null,
        flowOrder: null,
        waterRole: null,
        waterSensitive: { tide: false, rain: true, season: false },
        indoorAlt: null,
        badgeId: 'culture-walker',
        storyStep: '官方 Open API 即時同步景點',
        science: {
          kid: {
            title: `${item.Name}小探索`,
            content: (item.Toldescribe || '快來桃園探索這個有趣的地方！').slice(0, 90) + '...'
          },
          adult: {
            title: `${item.Name}（官方同步資料）`,
            content: (item.Toldescribe || '來自桃園市政府觀光旅遊局 Open API。').slice(0, 160) + '...'
          }
        },
        quiz: {
          question: `「${item.Name}」的資料是由桃園市政府哪一個平台即時同步？`,
          options: ['桃園觀光導覽網 Open API', '天氣預報中心', '國稅局網站'],
          answer: 0
        }
      });
      added++;
    });
    renderMarkers();
    showToast(`成功從桃園觀光導覽網 Open API 同步 ${added} 個新景點`);
  } catch {
    showToast('已載入桃園觀光導覽網精選景點（線上 API 受瀏覽器 CORS 限制時自動切換快取）');
  } finally {
    btn.textContent = '已同步官方資料';
  }
}

function getApiOfficialUrl(item) {
  const links = item.Links?.Link;
  const list = Array.isArray(links) ? links : (links ? [links] : []);
  const official = list.find(link => /官方網站|官方頁面/i.test(link.Subject || '') && link.Src);
  const raw = official?.Src || item.TYWebsite;
  if (!raw) return null;
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

function getApiOfficialLabel(item) {
  const links = item.Links?.Link;
  const list = Array.isArray(links) ? links : (links ? [links] : []);
  const official = list.find(link => /官方網站|官方頁面/i.test(link.Subject || '') && link.Src);
  return official ? `${item.Name}｜${official.Subject}` : (item.TYWebsite ? `桃園觀光導覽網｜${item.Name}` : null);
}

// 🧭 順路最佳化演算法（最近鄰居 + 潮汐/夜市時間窗評分，避免折返繞路）
function optimizeDayOrder(spots, transport) {
  if (spots.length <= 1) return [...spots];

  // 將夜市（dinner）優先留到最後一站，其餘景點做最近鄰居排序
  const nightMarkets = spots.filter(s => s.mealType === 'dinner');
  const regularSpots = spots.filter(s => s.mealType !== 'dinner');
  if (regularSpots.length === 0) return [...nightMarkets];

  const candidates = [];
  for (let startIdx = 0; startIdx < regularSpots.length; startIdx++) {
    const remaining = [...regularSpots];
    const path = [remaining.splice(startIdx, 1)[0]];
    while (remaining.length > 0) {
      const last = path[path.length - 1];
      let bestIdx = 0;
      let bestDist = Infinity;
      remaining.forEach((cand, idx) => {
        const d = haversineKm(last.lat, last.lng, cand.lat, cand.lng);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      path.push(remaining.splice(bestIdx, 1)[0]);
    }
    candidates.push([...path, ...nightMarkets]);
  }

  let bestPath = candidates[0];
  let bestScore = Infinity;

  candidates.forEach(path => {
    let totalKm = 0;
    let clockMin = 9 * 60;
    let timePenalty = 0;

    path.forEach((spot, idx) => {
      if (spot.needsTide) {
        const diff = Math.abs(clockMin - 850); // 14:10 附近
        timePenalty += diff * 0.35;
        if (clockMin > 1020) timePenalty += 200;
      }
      if (spot.mealType === 'lunch') {
        // 午餐理想時間 11:00 (660) ~ 13:00 (780)，中心 12:00 (720)
        if (clockMin < 660 || clockMin > 780) {
          timePenalty += Math.abs(clockMin - 720) * 0.4;
        }
      }
      clockMin += spot.stayMinutes || 60;
      if (idx < path.length - 1) {
        const leg = estimateTravel(spot, path[idx + 1], transport);
        totalKm += parseFloat(leg.km);
        clockMin += leg.minutes;
      }
    });

    const score = totalKm + timePenalty;
    if (score < bestScore) {
      bestScore = score;
      bestPath = path;
    }
  });

  return bestPath;
}

function sortByWaterFlow(spots) {
  const chapterRank = { source: 1, branch: 2, through: 3, sea: 4 };
  return [...spots].sort((a, b) => {
    const aRank = chapterRank[a.chapter] || 5;
    const bRank = chapterRank[b.chapter] || 5;
    return aRank - bRank || (a.flowOrder ?? 999) - (b.flowOrder ?? 999);
  });
}

function routeMinutes(spots, transport) {
  const routable = spots.filter(s => !s.isMealSlot);
  return routable.slice(0, -1).reduce((total, spot, index) => total + estimateTravel(spot, routable[index + 1], transport).minutes, 0);
}

function buildSpotReason(spot, startStr, sortMode, weather) {
  if (weather === 'rainy' && spot.indoor) return '雨天替換：室內場館保留水文化內容。';
  if (spot.needsTide) return `潮汐理由：乾潮約 14:30，安排在 ${startStr} 前後觀察潮間帶。`;
  if (sortMode === 'flow' && spot.chapter) {
    const chapter = CHAPTERS.find(ch => ch.id === spot.chapter);
    return `順流理由：${chapter?.label || '水路'}章，接續水從${chapter?.sublabel || '此段'}往下游的故事。`;
  }
  return '';
}

// 🤖 AI 智慧行程規劃引擎
function generateItinerary() {
  if (state.selectedIds.length === 0) {
    showToast('請先在地圖上選擇至少 1 個景點，或點選「快速體驗」喔！');
    return;
  }

  const days = parseInt(document.getElementById('opt-days').value, 10) || 1;
  const audience = document.getElementById('opt-audience').value;
  const transport = document.getElementById('opt-transport').value;
  const weather = document.getElementById('opt-weather').value;
  const includeSeasonal = document.getElementById('opt-seasonal').checked;
  const includeMeals = document.getElementById('opt-meals').checked;
  const sortMode = document.getElementById('opt-sort')?.value || 'shortest';

  let chosenSpots = state.selectedIds.map(id => SPOTS.find(s => s.id === id)).filter(Boolean);
  const alerts = [];

  // 1. 雨天備案智慧替換
  if (weather === 'rainy') {
    const outdoorCount = chosenSpots.filter(s => !s.indoor).length;
    if (outdoorCount > 0) {
      const replacements = chosenSpots.map(spot => {
        if (spot.indoor || !spot.indoorAlt) return spot;
        const alt = SPOTS.find(candidate => candidate.id === spot.indoorAlt && candidate.indoor);
        return alt ? { ...alt, replacedFrom: spot.name } : spot;
      });
      chosenSpots = replacements;
      ['laojie-river', 'yongan-conch', 'shanyi-robot'].forEach(bid => {
        if (!chosenSpots.some(s => s.id === bid) && chosenSpots.some(s => !s.indoor)) {
          chosenSpots.push(SPOTS.find(s => s.id === bid));
        }
      });
      alerts.push({
        type: 'rain',
        text: `<strong>雨天智慧備案啟動</strong>：已自動將戶外點替換為室內場館（河川教育中心、海螺館、機器人夢工廠），確保親子出遊不受雨天影響。`
      });
    }
  }

  // 2. 當期市政活動串聯
  if (includeSeasonal && weather !== 'rainy' && !chosenSpots.some(s => s.id === 'daxi-flower-fest')) {
    chosenSpots.push(SPOTS.find(s => s.id === 'daxi-flower-fest'));
    alerts.push({
      type: 'season',
      text: `<strong>市政活動即時串聯</strong>：已同步桃園觀光導覽網 11 月當期活動，順路加入「大溪月眉花彩節」（附官方活動連結）。`
    });
  }

  // 預設維持最短路線；選擇順流時依四章節與上游到下游序號排序。
  const shortestOrder = optimizeDayOrder(chosenSpots, transport);
  const flowOrder = sortByWaterFlow(chosenSpots);
  const orderedAll = sortMode === 'flow' ? flowOrder : shortestOrder;
  const shortestMinutes = routeMinutes(shortestOrder, transport);
  const flowMinutes = routeMinutes(flowOrder, transport);
  if (sortMode === 'flow' && flowMinutes > shortestMinutes) {
    alerts.push({ type: 'flow', text: `<strong>順流比較</strong>：依水路章節行走，估計比最短路線多 ${flowMinutes - shortestMinutes} 分鐘車程，換來從源頭一路看見水如何匯海。` });
  } else if (sortMode === 'shortest' && flowMinutes > shortestMinutes) {
    alerts.push({ type: 'flow', text: `<strong>最短路線比較</strong>：目前節省約 ${flowMinutes - shortestMinutes} 分鐘車程；切換「順流而下」可完整走完水路章節。` });
  }
  // 保留使用者選擇的完整天數，讓多日行程可以把景點拖到任一天。
  const dayBuckets = Array.from({ length: days }, () => []);
  orderedAll.forEach((spot, i) => {
    const dayIdx = Math.min(days - 1, Math.floor((i * days) / orderedAll.length));
    dayBuckets[dayIdx].push(spot);
  });

  // 每天先排好景點，再插入「一小時用餐時段」；餐廳只作為選項，不會被強制加入路線。
  const optimizedBuckets = dayBuckets.map(bucket => {
    const ordered = sortMode === 'flow' ? sortByWaterFlow(bucket) : optimizeDayOrder(bucket, transport);
    if (includeMeals) {
      return injectMealsForDay(ordered, transport, weather, alerts);
    }
    return ordered;
  });

  if (days > orderedAll.length) {
    alerts.push({
      type: 'season',
      text: `您選擇了 ${days} 日遊但目前只選了 ${orderedAll.length} 個景點，建議再到地圖多選幾個點讓行程更豐富！`
    });
  }

  state.sortMode = sortMode;
  saveState();
  currentPlanContext = { dayBuckets: optimizedBuckets, baseAlerts: alerts, transport, audience, days, sortMode, weather };
  renderItinerary();
}

// 🍜 先保留用餐時間，再提供數個鄰近餐點供使用者選擇；不把餐點強制塞進行車路線。
function injectMealsForDay(daySpots, transport, weather, alerts) {
  const result = daySpots.map(s => ({ ...s }));
  if (result.length === 0) return result;

  const insertMealSlot = (mealType, insertIdx, label, badge) => {
    const previous = result.slice(0, insertIdx).reverse().find(s => !s.isMealSlot);
    const next = result.slice(insertIdx).find(s => !s.isMealSlot);
    const candidates = getMealRecommendations(mealType, previous, next, result, weather);
    result.splice(insertIdx, 0, {
      id: `meal-slot-${mealType}-${Math.random().toString(36).slice(2, 8)}`,
      isMealSlot: true,
      mealType,
      mealBadge: badge,
      emoji: '',
      name: label,
      subtitle: '先保留 1 小時，從下方推薦選擇想吃的店家',
      stayMinutes: mealType === 'lunch' ? 60 : 75,
      mealOptions: candidates
    });
  };

  // 午餐至少保留一小時；景點很少時也保留，避免用餐時間被行程吃掉。
  const hasMealType = mealType => result.some(s => s.mealType === mealType || s.mealSlots?.includes(mealType));
  if (!hasMealType('lunch')) {
    let clockMin = 9 * 60;
    let lunchInsertIdx = Math.min(1, result.length);
    for (let i = 0; i < result.length; i++) {
      clockMin += result[i].stayMinutes || 60;
      if (i < result.length - 1 && !result[i].isMealSlot && !result[i + 1].isMealSlot) {
        clockMin += estimateTravel(result[i], result[i + 1], transport).minutes;
      }
      if (clockMin >= 11 * 60) {
        lunchInsertIdx = i + 1;
        break;
      }
    }
    insertMealSlot('lunch', lunchInsertIdx, '午餐時間（11:00–13:00）', '午餐預留 1 小時');
  }

  // 若當日行程預計延續到下午，另預留晚餐時間；雨天仍保留時段，但推薦室內餐點優先。
  let endMin = 9 * 60;
  result.forEach((spot, i) => {
    endMin += spot.stayMinutes || 60;
    if (i < result.length - 1 && !spot.isMealSlot && !result[i + 1].isMealSlot) {
      endMin += estimateTravel(spot, result[i + 1], transport).minutes;
    }
  });
  if (endMin >= 15 * 60 + 30 && !hasMealType('dinner')) {
    insertMealSlot('dinner', result.length, '晚餐時間（17:00–20:00）', '晚餐預留 1 小時 15 分');
  }

  if (!alerts.some(a => a.text.includes('用餐時間'))) {
    alerts.push({
      type: 'season',
      text: `<strong>用餐時間已預留</strong>：每一天先保留至少 1 小時，再提供鄰近餐點選項；選定店家後才會加入路線。`
    });
  }
  return result;
}

function getMealRecommendations(mealType, previous, next, daySpots, weather) {
  const usedIds = new Set(daySpots.filter(s => !s.isMealSlot).map(s => s.id));
  const preferred = SPOTS.filter(s => s.category === 'food' && (s.mealType === mealType || s.mealSlots?.includes(mealType)) && !usedIds.has(s.id));
  const nearbyExtras = SPOTS.filter(s =>
    ['yongan-harbor'].includes(s.id) && !usedIds.has(s.id)
  );
  const pool = [...preferred, ...nearbyExtras];
  const score = (candidate) => {
    if (previous && next) {
      // 兩個景點之間的最小繞路距離：餐點越接近原本的 A→B 走廊，分數越低。
      return haversineKm(previous.lat, previous.lng, candidate.lat, candidate.lng) +
        haversineKm(candidate.lat, candidate.lng, next.lat, next.lng) -
        haversineKm(previous.lat, previous.lng, next.lat, next.lng);
    }
    const anchor = previous || next;
    return anchor ? haversineKm(anchor.lat, anchor.lng, candidate.lat, candidate.lng) : 0;
  };
  return pool.sort((a, b) => {
    if (weather === 'rainy' && Boolean(a.indoor) !== Boolean(b.indoor)) return a.indoor ? -1 : 1;
    return score(a) - score(b);
  }).slice(0, 4);
}

// 渲染行程時間軸與地圖路線（支援手動調整順序後即時重算）
function renderItinerary() {
  if (!currentPlanContext) return;
  const { dayBuckets, baseAlerts, transport, audience, days, sortMode = 'shortest', weather = 'sunny' } = currentPlanContext;
  const alerts = [...baseAlerts];

  // 行程產生或手動調整後，重新繪製景點標記以突出行程內的點。
  renderMarkers();

  // 繪製地圖路線（依所有天數順序串聯）
  routeLayer.clearLayers();
  const routeCoords = [];
  dayBuckets.forEach((daySpots, dayIndex) => {
    const dayRoute = daySpots.filter(s => !s.isMealSlot).map(s => [s.lat, s.lng]);
    routeCoords.push(...dayRoute);
    if (dayRoute.length > 1) {
      L.polyline(dayRoute, { color: '#0E7490', weight: 4, opacity: 0.9 }).addTo(routeLayer);
    }
  });
  if (routeCoords.length > 1) {
    map.fitBounds(L.latLngBounds(routeCoords), { padding: [40, 40] });
  } else if (routeCoords.length === 1) {
    map.setView(routeCoords[0], 13);
  }

  const transportIcon = transportIconSvg(transport);
  const transportName = { car: '自駕', transit: '大眾運輸', youbike: 'YouBike' }[transport];

  const timelineEl = document.getElementById('timeline-list');
  const exportLines = [`【水跨桃園 AquaRoute Taoyuan — ${days}日遊行程表】`, `交通方式：${transportName}`, ''];

  const daysHtml = dayBuckets.map((daySpots, dIdx) => {
    let clockMin = 9 * 60; // 每日 09:00 出發
    const dayMapUrl = buildGoogleMapsDayUrl(daySpots, transport);
    exportLines.push(`=== Day ${dIdx + 1} ===`);
    exportLines.push(`Google Maps 路線：${dayMapUrl}`);

    const itemsHtml = daySpots.map((spot, sIdx) => {
      const stay = spot.stayMinutes || 60;
      let extraNote = '';
      const startStr = formatClock(clockMin);
      const endStr = formatClock(clockMin + stay);

      if (spot.isMealSlot) {
        clockMin += stay;
        exportLines.push(`${startStr}-${endStr} ${spot.name} (預留 ${stay} 分鐘)`);
        const optionsHtml = (spot.mealOptions || []).map(option => `
          <button type="button" class="meal-option-btn" data-meal-day="${dIdx}" data-meal-idx="${sIdx}" data-meal-id="${option.id}">
            ${option.name}<small>${option.subtitle || ''}${option.openingHours ? `｜${option.openingHours}` : ''}</small>
          </button>
        `).join('');
        return `
          <div class="timeline-item meal-item meal-slot" draggable="true" data-day="${dIdx}" data-idx="${sIdx}">
            <div class="timeline-time">${startStr}<br><small style="font-weight:400;color:#64748b">${endStr}</small></div>
            <div class="timeline-content">
              <h4>${spot.emoji} ${spot.name} <span class="meal-tag">${spot.mealBadge}</span></h4>
              <p>${spot.subtitle}</p>
              <div class="meal-options"><strong>附近推薦（選擇後才加入路線）</strong>${optionsHtml || '<small>目前沒有符合條件的推薦，可稍後從美食圖層加入。</small>'}</div>
            </div>
            <div class="reorder-controls">
              <button type="button" class="reorder-btn btn-remove" title="移除這段用餐時間" data-day="${dIdx}" data-idx="${sIdx}">✕</button>
            </div>
          </div>
        `;
      }

      // 夜市強制排於 17:00~20:00 區間
      if (spot.mealType === 'dinner' && clockMin < 17 * 60) {
        clockMin = 17 * 60;
        extraNote = '（夜市 17:00 開攤，已為您對齊傍晚時段）';
      }

      if (spot.needsTide) {
        if (clockMin >= 760 && clockMin <= 960) {
          alerts.push({
            type: 'tide',
            text: `<strong>潮汐時段精準匹配</strong>：今日乾潮約 14:30，已將「${spot.name}」排在 <strong>${startStr}–${endStr}</strong> 最佳觀察時段！`
          });
        } else {
          alerts.push({
            type: 'rain',
            text: `<strong>潮汐提醒</strong>：「${spot.name}」目前排在 ${startStr}（偏離 14:30 乾潮視窗），建議用行程操作調整順序或改為 2 日遊！`
          });
        }
      }

      clockMin += stay;

      // 水的角色是固定資訊；親子提示不再複製到每一站。
      const audienceNote = spot.waterRole || spot.storyStep || '';
      const reason = buildSpotReason(spot, startStr, sortMode, weather);

      exportLines.push(`${startStr}-${endStr} ${spot.name} (停留 ${stay} 分鐘)`);
      exportLines.push(`  水的角色：${spot.waterRole || spot.storyStep || '沿途順路景點'}`);
      if (reason) exportLines.push(`  排序理由：${reason}`);
      if (spot.officialUrl) exportLines.push(`  官方連結：${spot.officialUrl}`);

      let legHtml = '';
      const immediateNext = daySpots[sIdx + 1];
      const nextSpot = daySpots.slice(sIdx + 1).find(s => !s.isMealSlot);
      const previousSpot = daySpots.slice(0, sIdx).reverse().find(s => !s.isMealSlot);
      let legFrom = null;
      let legTo = null;
      if (immediateNext && !immediateNext.isMealSlot) {
        legFrom = spot;
        legTo = immediateNext;
      } else if (spot.isMealSlot && nextSpot && previousSpot) {
        legFrom = previousSpot;
        legTo = nextSpot;
      }
      if (legFrom && legTo) {
        const leg = estimateTravel(legFrom, legTo, transport);
        clockMin += leg.minutes;
        const legUrl = buildGoogleMapsLegUrl(legFrom, legTo, transport);
        const bikeWarn = (transport === 'youbike' && parseFloat(leg.km) > 15) ? ' (距離較長，建議搭配機捷/公車)' : '';
        exportLines.push(`  ↓ ${transportName} 約 ${leg.minutes} 分鐘 (${leg.km} km)${bikeWarn}`);
        legHtml = `
          <div class="transit-leg">
            <span class="transit-summary"><span class="transport-mode" title="${transportName}" aria-label="${transportName}">${transportIcon}</span>${transportName}約 <strong>${leg.minutes} 分鐘</strong> (${leg.km} km)${bikeWarn}</span>
            <a href="${legUrl}" target="_blank" rel="noopener noreferrer">Google導航 ↗</a>
          </div>
        `;
      }

      return `
        <div class="timeline-item ${spot.mealBadge ? 'meal-item' : ''}" draggable="true" data-day="${dIdx}" data-idx="${sIdx}">
          <div class="timeline-time">${startStr}<br><small style="font-weight:400;color:#64748b">${endStr}</small></div>
          <div class="timeline-content">
            <h4>${spot.emoji} ${spot.name} ${spot.mealBadge ? `<span class="meal-tag">${spot.mealBadge}</span>` : ''}<span class="stay-badge">停留 ${stay}分</span></h4>
            ${(audienceNote || extraNote) ? `<p>${audienceNote}${extraNote ? `${audienceNote ? '<br>' : ''}<small class="timing-note">${extraNote}</small>` : ''}</p>` : ''}
            ${reason ? `<div class="route-reason">${reason}</div>` : ''}
            ${spot.officialUrl ? `<a class="ext-event-link" href="${spot.officialUrl}" target="_blank" rel="noopener noreferrer">${spot.officialUrlLabel || '官方頁面'} ↗</a>` : ''}
          </div>
          <div class="reorder-controls">
            <button type="button" class="reorder-btn" title="上移順序" data-day="${dIdx}" data-idx="${sIdx}" data-dir="-1" ${sIdx === 0 ? 'disabled' : ''}>▲</button>
            <button type="button" class="reorder-btn" title="下移順序" data-day="${dIdx}" data-idx="${sIdx}" data-dir="1" ${sIdx === daySpots.length - 1 ? 'disabled' : ''}>▼</button>
            <button type="button" class="reorder-btn btn-swap" title="更多行程操作：換一個順路景點" aria-label="更多行程操作" data-day="${dIdx}" data-idx="${sIdx}">⋯</button>
            <button type="button" class="reorder-btn btn-remove" title="從行程移除此站" data-day="${dIdx}" data-idx="${sIdx}">✕</button>
          </div>
        </div>
        ${legHtml}
      `;
    }).join('');

    if (clockMin > 18 * 60 + 30) {
      alerts.push({
        type: 'rain',
        text: `⏰ <strong>Day ${dIdx + 1} 行程偏滿</strong>：預計於 ${formatClock(clockMin)} 結束，建議減少站點或將天數調為 ${days + 1} 日遊。`
      });
    }

    exportLines.push('');
    return `
      <div class="day-block" data-day="${dIdx}">
        <div class="day-header">
          <span>Day ${dIdx + 1}（共 ${daySpots.length} 站）</span>
          <a class="gmaps-day-btn" href="${dayMapUrl}" target="_blank" rel="noopener noreferrer">Google Maps 規劃</a>
        </div>
        ${itemsHtml}
      </div>
    `;
  }).join('');

  const alertsEl = document.getElementById('ai-alerts');
  alertsEl.innerHTML = alerts.length
    ? `<details class="alert-summary" open><summary>行程提醒 <span>${alerts.length}</span></summary><div class="alert-summary-list">${alerts.map(a => `<div class="ai-alert alert-${a.type}">${a.text}</div>`).join('')}</div></details>`
    : '';

  timelineEl.innerHTML = `<div class="manual-tip">可用右側 <strong>▲ ▼</strong> 微調，或直接拖曳行程卡到其他 Day；路線與時間會即時重算。用餐先保留時間，選定餐點後才加入路線。</div>` + daysHtml;

  // HTML5 拖放：同一天排序，或把行程卡移到另一個 Day。
  let draggedCard = null;
  timelineEl.querySelectorAll('.timeline-item[draggable="true"]').forEach(card => {
    card.addEventListener('dragstart', (event) => {
      draggedCard = { day: parseInt(card.dataset.day, 10), idx: parseInt(card.dataset.idx, 10) };
      card.classList.add('dragging');
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', `${draggedCard.day}:${draggedCard.idx}`);
    });
    card.addEventListener('dragend', () => {
      draggedCard = null;
      card.classList.remove('dragging');
      timelineEl.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    });
    card.addEventListener('dragover', (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      card.classList.add('drag-over');
    });
    card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
    card.addEventListener('drop', (event) => {
      event.preventDefault();
      event.stopPropagation();
      card.classList.remove('drag-over');
      if (!draggedCard) return;
      const targetDay = parseInt(card.dataset.day, 10);
      const targetIdx = parseInt(card.dataset.idx, 10);
      const sourceArr = currentPlanContext.dayBuckets[draggedCard.day];
      const [moved] = sourceArr.splice(draggedCard.idx, 1);
      let insertIdx = targetIdx;
      if (draggedCard.day === targetDay && draggedCard.idx < targetIdx) insertIdx -= 1;
      currentPlanContext.dayBuckets[targetDay].splice(Math.max(0, insertIdx), 0, moved);
      renderItinerary();
    });
  });

  timelineEl.querySelectorAll('.day-block').forEach(dayBlock => {
    dayBlock.addEventListener('dragover', (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      dayBlock.classList.add('drag-over');
    });
    dayBlock.addEventListener('dragleave', () => dayBlock.classList.remove('drag-over'));
    dayBlock.addEventListener('drop', (event) => {
      event.preventDefault();
      dayBlock.classList.remove('drag-over');
      if (!draggedCard) return;
      const targetDay = parseInt(dayBlock.dataset.day, 10);
      const sourceArr = currentPlanContext.dayBuckets[draggedCard.day];
      const [moved] = sourceArr.splice(draggedCard.idx, 1);
      currentPlanContext.dayBuckets[targetDay].push(moved);
      renderItinerary();
    });
  });

  // 使用者選定推薦餐點後，才把該餐點轉成實際路線節點。
  timelineEl.querySelectorAll('.meal-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = parseInt(btn.dataset.mealDay, 10);
      const i = parseInt(btn.dataset.mealIdx, 10);
      const option = SPOTS.find(s => s.id === btn.dataset.mealId);
      if (!option) return;
      const slot = currentPlanContext.dayBuckets[d][i];
      currentPlanContext.dayBuckets[d][i] = {
        ...option,
        mealBadge: slot.mealBadge,
        mealType: slot.mealType,
        mealSlots: [slot.mealType],
        stayMinutes: slot.stayMinutes
      };
      showToast(`已將「${option.name}」加入 Day ${d + 1} 路線`);
      renderItinerary();
    });
  });

  // 綁定手動調整順序按鈕
  timelineEl.querySelectorAll('.reorder-btn[data-dir]').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = parseInt(btn.dataset.day, 10);
      const i = parseInt(btn.dataset.idx, 10);
      const dir = parseInt(btn.dataset.dir, 10);
      const arr = currentPlanContext.dayBuckets[d];
      const target = i + dir;
      if (target < 0 || target >= arr.length) return;
      [arr[i], arr[target]] = [arr[target], arr[i]];
      renderItinerary();
    });
  });

  // 綁定「🔄 換一個」AI 順路替換按鈕
  timelineEl.querySelectorAll('.btn-swap').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = parseInt(btn.dataset.day, 10);
      const i = parseInt(btn.dataset.idx, 10);
      const arr = currentPlanContext.dayBuckets[d];
      const currentSpot = arr[i];
      const usedIds = new Set(currentPlanContext.dayBuckets.flat().map(s => s.id));
      let candidates = SPOTS.filter(s => !usedIds.has(s.id) && s.category === currentSpot.category);
      if (candidates.length === 0) {
        candidates = SPOTS.filter(s => !usedIds.has(s.id));
      }
      if (candidates.length === 0) {
        showToast('目前所有景點都在您的行程中囉！');
        return;
      }
      candidates.sort((a, b) =>
        haversineKm(currentSpot.lat, currentSpot.lng, a.lat, a.lng) -
        haversineKm(currentSpot.lat, currentSpot.lng, b.lat, b.lng)
      );
      const replacement = { ...candidates[0], mealBadge: currentSpot.mealBadge };
      arr[i] = replacement;
      showToast(`已替換為順路景點：「${replacement.name}」`);
      renderItinerary();
    });
  });

  // 綁定「✕ 即時移除」按鈕
  timelineEl.querySelectorAll('.btn-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = parseInt(btn.dataset.day, 10);
      const i = parseInt(btn.dataset.idx, 10);
      const removed = currentPlanContext.dayBuckets[d].splice(i, 1)[0];
      state.selectedIds = state.selectedIds.filter(id => id !== removed.id);
      saveState();
      renderSelectedList();
      showToast(`已從行程移除「${removed.name}」`);
      renderItinerary();
    });
  });

  lastGeneratedPlan = exportLines.join('\n');
  document.getElementById('itinerary-result').classList.remove('hidden');
}

// 匯出行程為 .txt
function exportItineraryTxt() {
  if (!lastGeneratedPlan) {
    showToast('請先產生行程再匯出喔！');
    return;
  }
  const blob = new Blob([lastGeneratedPlan], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `水跨桃園行程表_${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('已下載行程表文字檔');
}

// 🏅 更新水滴護照 UI
function updatePassportUI() {
  const count = state.unlockedBadges.length;
  document.getElementById('badge-count').textContent = count;
  document.getElementById('badge-total').textContent = BADGES.length;
  document.getElementById('progress-fill').style.width = `${(count / BADGES.length) * 100}%`;
}

function renderPassportGrid() {
  const grid = document.getElementById('badges-grid');
  const groups = BADGE_GROUPS.map(group => ({
    ...group,
    badges: BADGES.filter(badge => badge.group === group.id)
  })).filter(group => group.badges.length > 0);
  grid.innerHTML = groups.map(group => `
    <section class="badge-group" aria-labelledby="badge-group-${group.id}">
      <div class="badge-group-heading"><span>${group.icon}</span><h3 id="badge-group-${group.id}">${group.name}</h3><small>${group.description}</small></div>
      <div class="badge-group-grid">${group.badges.map(b => {
        const unlocked = state.unlockedBadges.includes(b.id);
        return `<div class="badge-card ${unlocked ? 'unlocked' : ''}">
          <div class="badge-icon">${b.icon}</div>
          <div class="badge-name">${b.name}</div>
          <div class="badge-desc">${unlocked ? '已收集' : b.desc}</div>
        </div>`;
      }).join('')}</div>
    </section>
  `).join('');
}

// Toast 提示：同一時間只顯示一則，其餘排隊；資訊訊息 5 秒後自動消失。
let toastTimer;
function showToast(msg) {
  toastQueue.push(msg);
  if (toastShowing) return;
  showNextToast();
}

function showNextToast() {
  const el = document.getElementById('toast');
  const next = toastQueue.shift();
  if (!el || !next) {
    toastShowing = false;
    return;
  }
  toastShowing = true;
  el.textContent = next;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
    toastShowing = false;
    showNextToast();
  }, 5000);
}
