/* ========== 珊珍珠 · 核心逻辑 ========== */

let restaurants = [];
let currentFilters = { city: '全部', level: '全部', cuisine: '全部' };

/* ---------- 数据加载 ---------- */
async function loadData() {
  try {
    const res = await fetch('data/restaurants.json');
    restaurants = await res.json();
  } catch {
    // 如果 fetch 失败（file:// 协议），使用内嵌数据
    restaurants = window.__RESTAURANTS_DATA || [];
  }
}

/* ---------- 珊珠等级渲染 ---------- */
function renderPearlLevel(level) {
  const names = { 1: '一珊珠', 2: '二珊珠', 3: '三珊珠' };
  let dots = '';
  for (let i = 0; i < level; i++) {
    dots += '<span class="dot"></span>';
  }
  return `<span class="pearl-level pearl-level-${level}">${dots} ${names[level]}</span>`;
}

/* ---------- 餐厅卡片 ---------- */
function renderCard(r) {
  return `
    <div class="restaurant-card" onclick="goDetail(${r.id})">
      <div class="card-image">
        <img src="${r.image}" alt="${r.name}" loading="lazy" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22><rect fill=%22%23f5f0ed%22 width=%22400%22 height=%22300%22/><text x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%23c9a96e%22 font-size=%2224%22>${encodeURIComponent(r.name)}</text></svg>'">
        <div class="card-level-badge">${renderPearlLevel(r.level)}</div>
        <div class="card-score">${r.score}</div>
      </div>
      <div class="card-body">
        <div class="card-title">${r.name}</div>
        <div class="card-subtitle">${r.nameEn}</div>
        <div class="card-meta">
          <span>📍 ${r.city}</span>
          <span>🍽️ ${r.cuisine}</span>
          <span>💰 ¥${r.avgPrice}/人</span>
        </div>
        <div class="card-tags">
          ${r.tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
      </div>
    </div>
  `;
}

/* ---------- 筛选逻辑 ---------- */
function getFilteredList() {
  return restaurants.filter(r => {
    if (currentFilters.city !== '全部' && r.city !== currentFilters.city) return false;
    if (currentFilters.level !== '全部' && r.level !== parseInt(currentFilters.level)) return false;
    if (currentFilters.cuisine !== '全部' && r.cuisine !== currentFilters.cuisine) return false;
    return true;
  });
}

function applyFilters() {
  const grid = document.getElementById('restaurantGrid');
  if (!grid) return;
  const filtered = getFilteredList();
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state"><div class="empty-icon">🔍</div><p>暂无符合条件的餐厅</p></div>';
  } else {
    grid.innerHTML = filtered.map(renderCard).join('');
  }
  // 更新计数
  const count = document.getElementById('resultCount');
  if (count) count.textContent = filtered.length;
}

function setFilter(type, value, btn) {
  currentFilters[type] = value;
  // 切换按钮状态
  const group = btn.parentElement;
  group.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  applyFilters();
}

/* ---------- 页面导航 ---------- */
function goDetail(id) {
  window.location.href = `detail.html?id=${id}`;
}

function goList(level) {
  const params = level ? `?level=${level}` : '';
  window.location.href = `list.html${params}`;
}

/* ---------- 首页初始化 ---------- */
async function initHome() {
  await loadData();
  // 渲染精选推荐（三珊珠）
  const featured = document.getElementById('featuredGrid');
  if (featured) {
    const top = restaurants.filter(r => r.level === 3);
    featured.innerHTML = top.map(renderCard).join('');
  }
  // 渲染所有推荐
  const allGrid = document.getElementById('allGrid');
  if (allGrid) {
    const rest = restaurants.filter(r => r.level <= 2).slice(0, 6);
    allGrid.innerHTML = rest.map(renderCard).join('');
  }
}

/* ---------- 榜单页初始化 ---------- */
async function initList() {
  await loadData();
  // URL 参数预设筛选
  const params = new URLSearchParams(window.location.search);
  const preLevel = params.get('level');
  if (preLevel) {
    currentFilters.level = preLevel;
    document.querySelectorAll('[data-filter="level"]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.value === preLevel);
    });
  }
  applyFilters();
}

/* ---------- 详情页初始化 ---------- */
async function initDetail() {
  await loadData();
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id'));
  const r = restaurants.find(item => item.id === id);
  if (!r) {
    document.getElementById('detailContent').innerHTML = '<div class="empty-state"><div class="empty-icon">😢</div><p>未找到该餐厅信息</p></div>';
    return;
  }

  document.title = `${r.name} - 珊珍珠餐厅榜单`;

  document.getElementById('detailContent').innerHTML = `
    <div class="detail-hero">
      <div class="section">
        <a class="detail-back" href="list.html">← 返回榜单</a>
        <div class="detail-header">
          <div>
            <h1>${r.name}</h1>
            <div class="name-en">${r.nameEn}</div>
          </div>
          <div style="margin-left:auto; text-align:right;">
            ${renderPearlLevel(r.level)}
            <div style="font-size:32px; font-weight:800; color:var(--coral-dark); margin-top:8px;">${r.score}</div>
          </div>
        </div>
        <div class="detail-info">
          <span>📍 ${r.address}</span>
          <span>📞 ${r.phone}</span>
          <span>🕐 ${r.hours}</span>
          <span>💰 人均 ¥${r.avgPrice}</span>
        </div>
        <div class="detail-summary">${r.summary}</div>
      </div>
    </div>

    <div class="section">
      <div class="detail-gallery">
        <img src="${r.image}" alt="${r.name}" loading="lazy">
        ${r.gallery.slice(0, 2).map(g => `<img src="${g}" alt="${r.name}" loading="lazy">`).join('')}
      </div>

      <div class="recommends-section">
        <h3>🌟 主厨推荐</h3>
        <div class="recommend-tags">
          ${r.recommends.map(d => `<span class="recommend-tag">${d}</span>`).join('')}
        </div>
      </div>

      <h3 style="font-size:20px; font-weight:700; margin-bottom:16px;">📊 评分维度</h3>
      <div class="scores-grid">
        ${Object.entries({ taste: '口味', environment: '环境', service: '服务', value: '性价比' })
          .map(([key, label]) => `
            <div class="score-item">
              <div class="score-val">${r.scores[key]}</div>
              <div class="score-label">${label}</div>
              <div class="score-bar"><div class="score-bar-fill" style="width:${r.scores[key] * 10}%"></div></div>
            </div>
          `).join('')}
      </div>
    </div>
  `;
}

/* ---------- 移动端菜单 ---------- */
function toggleMobileMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

/* ---------- 导航高亮 ---------- */
function setActiveNav() {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (path.endsWith(href)) a.classList.add('active');
  });
}

document.addEventListener('DOMContentLoaded', setActiveNav);
