/* ====================================================
   个人主页 - JS 主逻辑
   ==================================================== */

/* ====================================================
   工具：暗色地图瓦片
   ==================================================== */
const darkTile = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const darkAttr = '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>';

function createTileLayer() {
    return L.tileLayer(darkTile, {
        attribution: darkAttr,
        maxZoom: 19,
        subdomains: 'abcd'
    });
}

/* ====================================================
   Zima Blue 自定义标记图标
   ==================================================== */
const zimaIcon = L.divIcon({
    className: 'zima-marker',
    html: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" fill="#00C8FF" opacity="0.3"/>
        <circle cx="12" cy="12" r="5" fill="#00C8FF"/>
        <circle cx="12" cy="12" r="2" fill="#fff"/>
    </svg>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14]
});

/* ====================================================
   主页专用：渲染项目卡片 + 小地图 + 模态框 + 全幅地图
   这些函数仅在主页加载时运行
   ==================================================== */

function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;

    projects.forEach(p => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.dataset.lat = p.lat;
        card.dataset.lng = p.lng;
        card.dataset.zoom = p.zoom;
        card.dataset.name = p.name;

        // 地图容器
        const mapDiv = document.createElement('div');
        mapDiv.className = 'project-map';
        mapDiv.id = 'map-' + p.id;

        // 信息区域
        const infoDiv = document.createElement('div');
        infoDiv.className = 'project-info';
        infoDiv.innerHTML = `
            <h3>${p.name} <span class="badge">GIS</span></h3>
            <p>${p.desc}</p>
            <div class="techs">${p.techs.map(t => `<span>${t}</span>`).join('')}</div>
            <a href="project.html?id=${p.id}" class="project-link">了解更多 →</a>
        `;

        card.appendChild(mapDiv);
        card.appendChild(infoDiv);
        grid.appendChild(card);

        // 初始化小地图（延迟确保 DOM 已渲染）
        setTimeout(() => {
            const el = document.getElementById('map-' + p.id);
            if (!el) return;
            const map = L.map(el, {
                center: [p.lat, p.lng],
                zoom: p.zoom,
                zoomControl: false,
                dragging: false,
                scrollWheelZoom: false,
                doubleClickZoom: false,
                touchZoom: false,
                keyboard: false,
                attributionControl: false
            });
            createTileLayer().addTo(map);
            L.marker([p.lat, p.lng], { icon: zimaIcon }).addTo(map);
            // 点击小地图 → 打开全屏模态框
            el.addEventListener('click', () => openModal(p.lat, p.lng, p.zoom, p.name));
        }, 100);
    });
}

/* ====================================================
   模态框全屏地图
   ==================================================== */
const modal = document.getElementById('mapModal');
const closeBtn = document.getElementById('closeModal');
let modalMap = null;

function openModal(lat, lng, zoom, name) {
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
        const container = document.getElementById('modalMapContainer');
        if (!container) return;
        if (modalMap) modalMap.remove();
        modalMap = L.map(container, {
            center: [lat, lng],
            zoom: zoom + 1,
            zoomControl: true
        });
        createTileLayer().addTo(modalMap);
        L.marker([lat, lng], { icon: zimaIcon })
            .addTo(modalMap)
            .bindPopup(`<b style="color:#00C8FF">${name}</b>`)
            .openPopup();
        setTimeout(() => modalMap.invalidateSize(), 200);
    }, 200);
}

function closeModalFn() {
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (modalMap) { modalMap.remove(); modalMap = null; }
}

if (closeBtn) closeBtn.addEventListener('click', closeModalFn);
if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModalFn();
    });
}
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModalFn();
});

/* ====================================================
   底部全幅交互地图 — 自定义多图层版本
   ==================================================== */
let mapInstance = null;

function renderFullMap() {
    const fullMapEl = document.getElementById('fullMapContainer');
    if (!fullMapEl) return;

    // 如果已有地图实例，先销毁
    if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
    }

    mapInstance = L.map(fullMapEl, {
        center: [39.90, 116.40],
        zoom: 9,
        zoomControl: true
    });
    createTileLayer().addTo(mapInstance);

    // 异步加载所有自定义图层
    loadAllLayers(mapInstance).then(layerMap => {
        createLayerPanel(layerMap);

        // 调整视图到所有可见图层的范围
        const allBounds = [];
        mapLayers.forEach(cfg => {
            if (!cfg.visible) return;
            const layer = layerMap[cfg.id];
            if (!layer) return;
            try {
                const bounds = layer.getBounds();
                if (bounds.isValid()) allBounds.push(bounds);
            } catch (e) {
                // 某些图层可能没有 getBounds
            }
        });

        if (allBounds.length > 0) {
            const combined = allBounds.reduce((acc, b) => acc.extend(b));
            mapInstance.fitBounds(combined, { padding: [40, 40], maxZoom: 13 });
        }
    });

    setTimeout(() => {
        if (mapInstance) mapInstance.invalidateSize();
    }, 300);
}

/* ====================================================
   导航高亮 & 汉堡菜单
   ==================================================== */
function initNav() {
    const sections = document.querySelectorAll('section[id]');
    const navAnchors = document.querySelectorAll('.nav-links a');

    function updateNav() {
        let current = '';
        sections.forEach(sec => {
            const top = sec.offsetTop - 120;
            if (window.scrollY >= top) current = sec.id;
        });
        navAnchors.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === '#' + current);
        });
    }

    window.addEventListener('scroll', updateNav);
    window.addEventListener('load', updateNav);

    // 汉堡菜单
    const toggleBtn = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    if (toggleBtn && navLinks) {
        toggleBtn.addEventListener('click', () => {
            navLinks.classList.toggle('open');
        });
        navAnchors.forEach(a => {
            a.addEventListener('click', () => navLinks.classList.remove('open'));
        });
    }
}

/* ====================================================
   Hero 浮动粒子
   ==================================================== */
function createDots() {
    const container = document.getElementById('heroDots');
    if (!container) return;
    for (let i = 0; i < 30; i++) {
        const dot = document.createElement('span');
        dot.style.left = Math.random() * 100 + '%';
        dot.style.top = Math.random() * 100 + '%';
        dot.style.animationDelay = Math.random() * 6 + 's';
        dot.style.animationDuration = (4 + Math.random() * 4) + 's';
        container.appendChild(dot);
    }
}

/* ====================================================
   初始化主页所有功能
   ==================================================== */
function initHomePage() {
    renderProjects();
    renderFullMap();
    initNav();
    createDots();
}

/* ====================================================
   详情页：根据 URL 参数渲染项目详情
   ==================================================== */
function renderProjectDetail() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    const detailContent = document.getElementById('detailContent');
    if (!detailContent) return;

    if (!id) {
        detailContent.innerHTML = `
            <div class="detail-not-found">
                <h2>项目未指定</h2>
                <p>请在 URL 中添加 ?id=xxx 参数来查看项目详情。</p>
                <a href="index.html" class="hero-btn">返回首页</a>
            </div>
        `;
        return;
    }

    const project = projects.find(p => p.id === id);
    if (!project) {
        detailContent.innerHTML = `
            <div class="detail-not-found">
                <h2>项目未找到</h2>
                <p>没有找到 ID 为 "${id}" 的项目，请检查 URL 是否正确。</p>
                <a href="index.html" class="hero-btn">返回首页</a>
            </div>
        `;
        return;
    }

    // 更新页面标题
    document.title = project.name + ' | 个人主页';

    // 渲染详情
    detailContent.innerHTML = `
        <div class="detail-hero">
            <div class="map-wrap" id="detailMap"></div>
        </div>
        <div class="detail-content">
            <div class="container">
                <div class="detail-header">
                    <h1>${project.name}</h1>
                    <div class="meta">
                        ${project.date ? `<span><span class="label">日期</span> ${project.date}</span>` : ''}
                        ${project.role ? `<span><span class="label">角色</span> ${project.role}</span>` : ''}
                    </div>
                </div>

                <div class="detail-body">
                    <h2>项目概述</h2>
                    ${project.detail.map(p => `<p>${p}</p>`).join('')}

                    <h2>功能亮点</h2>
                    <ul class="feature-list">
                        ${project.features.map(f => `<li>${f}</li>`).join('')}
                    </ul>

                    <h2>技术栈</h2>
                    <div class="detail-techs">
                        ${project.techs.map(t => `<span>${t}</span>`).join('')}
                    </div>

                    ${project.github !== '#' || project.demo !== '#' ? `
                    <div class="detail-links">
                        ${project.github !== '#' ? `<a href="${project.github}" class="btn" target="_blank" rel="noopener">🔗 GitHub 仓库</a>` : ''}
                        ${project.demo !== '#' ? `<a href="${project.demo}" class="btn" target="_blank" rel="noopener">🚀 在线 Demo</a>` : ''}
                    </div>
                    ` : ''}
                </div>
            </div>
        </div>
    `;

    // 初始化详情页地图
    setTimeout(() => {
        const detailMapEl = document.getElementById('detailMap');
        if (!detailMapEl) return;
        const map = L.map(detailMapEl, {
            center: [project.lat, project.lng],
            zoom: project.zoom,
            zoomControl: true
        });
        createTileLayer().addTo(map);
        L.marker([project.lat, project.lng], { icon: zimaIcon })
            .addTo(map)
            .bindPopup(`<b style="color:#00C8FF">${project.name}</b>`)
            .openPopup();
        setTimeout(() => map.invalidateSize(), 200);
    }, 200);
}

/* ====================================================
   页面初始化：自动检测当前页面并执行对应逻辑
   ==================================================== */
document.addEventListener('DOMContentLoaded', function() {
    // 检查是否在详情页
    if (document.getElementById('detailContent')) {
        renderProjectDetail();
    } else {
        // 否则认为在主页
        initHomePage();
    }
});