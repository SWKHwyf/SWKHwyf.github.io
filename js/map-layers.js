/* ====================================================
   地图图层引擎 — 加载、渲染、控制自定义图层
   ==================================================== */

/**
 * 根据 mapLayers 配置加载所有图层
 * @param {L.Map} map - Leaflet 地图实例
 * @returns {Object} 包含所有图层对象的字典: { layerId: L.Layer }
 */
async function loadAllLayers(map) {
    const layerMap = {};

    for (const cfg of mapLayers) {
        try {
            let layer = null;

            switch (cfg.type) {
                case 'geojson':
                    layer = await loadGeoJSONLayer(cfg);
                    break;
                case 'image':
                    layer = loadImageLayer(cfg);
                    break;
                case 'tile':
                    layer = loadTileLayer(cfg);
                    break;
                default:
                    console.warn(`未知图层类型: ${cfg.type} (${cfg.id})`);
                    continue;
            }

            if (layer) {
                layerMap[cfg.id] = layer;
                layer._cfg = cfg; // 挂载配置以便后续管理
                if (cfg.visible) {
                    layer.addTo(map);
                }
            }
        } catch (err) {
            console.error(`图层加载失败 [${cfg.id}]:`, err);
        }
    }

    return layerMap;
}

/**
 * 加载 GeoJSON 矢量图层
 */
async function loadGeoJSONLayer(cfg) {
    const resp = await fetch(cfg.url);
    if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} — ${cfg.url}`);
    }
    const data = await resp.json();

    // 判断几何类型: 点 / 线 / 面
    // 只检查第一个 feature 的类型即可
    const firstFeature = data.features && data.features[0];
    const geomType = firstFeature ? firstFeature.geometry.type : 'Point';

    const isPoint = geomType === 'Point' || geomType === 'MultiPoint';

    const layer = L.geoJSON(data, {
        style: isPoint ? undefined : (cfg.style || {}),
        pointToLayer: isPoint ? (feature, latlng) => {
            if (cfg.pointStyle === 'circle') {
                return L.circleMarker(latlng, cfg.circleOptions || {
                    radius: 7,
                    color: '#00C8FF',
                    fillColor: '#00C8FF',
                    fillOpacity: 0.5,
                    weight: 2
                });
            }
            // 默认使用自定义 DivIcon
            return L.marker(latlng, { icon: zimaIcon });
        } : undefined,
        onEachFeature: (feature, layer) => {
            if (cfg.popup && feature.properties) {
                layer.bindPopup(cfg.popup(feature.properties));
            }
        }
    });

    return layer;
}

/**
 * 加载图片叠加图层
 */
function loadImageLayer(cfg) {
    if (!cfg.bounds || cfg.bounds.length !== 2) {
        console.warn(`图片图层 ${cfg.id} 缺少 bounds 配置`);
        return null;
    }
    return L.imageOverlay(cfg.url, cfg.bounds, {
        opacity: cfg.opacity !== undefined ? cfg.opacity : 0.8
    });
}

/**
 * 加载自定义瓦片图层
 */
function loadTileLayer(cfg) {
    return L.tileLayer(cfg.url, {
        maxZoom: cfg.maxZoom || 18,
        opacity: cfg.opacity !== undefined ? cfg.opacity : 0.8,
        attribution: cfg.attribution || ''
    });
}

/* ====================================================
   UI：图层控制面板
   ==================================================== */

/**
 * 构建图层控制面板的 DOM，注入到页面
 * @param {Object} layerMap - loadAllLayers 返回的图层字典
 */
function createLayerPanel(layerMap) {
    // 移除旧面板（如有）
    const oldPanel = document.getElementById('layerPanel');
    if (oldPanel) oldPanel.remove();

    const panel = document.createElement('div');
    panel.id = 'layerPanel';
    panel.className = 'layer-panel';

    // 面板标题头
    const header = document.createElement('div');
    header.className = 'layer-panel-header';
    header.innerHTML = `
        <span class="layer-panel-title">图层控制</span>
        <button class="layer-panel-toggle" id="layerPanelToggle" aria-label="切换面板">▸</button>
    `;
    panel.appendChild(header);

    // 按分类分组
    const categories = {};
    mapLayers.forEach(cfg => {
        const cat = cfg.category || '其他';
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(cfg);
    });

    const body = document.createElement('div');
    body.className = 'layer-panel-body';

    Object.keys(categories).forEach(catName => {
        const group = document.createElement('div');
        group.className = 'layer-group';

        const groupTitle = document.createElement('div');
        groupTitle.className = 'layer-group-title';
        groupTitle.textContent = catName;
        group.appendChild(groupTitle);

        categories[catName].forEach(cfg => {
            const layer = layerMap[cfg.id];
            if (!layer) return;

            const item = document.createElement('label');
            item.className = 'layer-item';
            if (!cfg.visible) item.classList.add('layer-item-hidden');

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = cfg.visible;
            checkbox.dataset.layerId = cfg.id;

            // 切换显示
            checkbox.addEventListener('change', () => {
                const checked = checkbox.checked;
                if (checked) {
                    layer.addTo(mapInstance);
                    item.classList.remove('layer-item-hidden');
                } else {
                    mapInstance.removeLayer(layer);
                    item.classList.add('layer-item-hidden');
                }
            });

            // 颜色指示器
            const indicator = document.createElement('span');
            indicator.className = 'layer-indicator';
            const style = cfg.style || cfg.circleOptions || {};
            indicator.style.backgroundColor = style.fillColor || style.color || '#00C8FF';

            const label = document.createElement('span');
            label.className = 'layer-label';
            label.textContent = cfg.name;

            // 透明度滑条
            const opacityGroup = document.createElement('div');
            opacityGroup.className = 'layer-opacity';
            const opacityInput = document.createElement('input');
            opacityInput.type = 'range';
            opacityInput.min = 0;
            opacityInput.max = 100;
            opacityInput.value = (layer.options && layer.options.opacity !== undefined
                ? layer.options.opacity
                : (cfg.opacity !== undefined ? cfg.opacity : 1)) * 100;
            opacityInput.addEventListener('input', () => {
                const val = opacityInput.value / 100;
                if (layer.setOpacity) {
                    layer.setOpacity(val);
                } else if (layer.setStyle) {
                    layer.setStyle({ opacity: val, fillOpacity: val * 0.6 });
                }
            });

            item.appendChild(checkbox);
            item.appendChild(indicator);
            item.appendChild(label);
            item.appendChild(opacityGroup);
            opacityGroup.appendChild(opacityInput);
            group.appendChild(item);
        });

        body.appendChild(group);
    });

    panel.appendChild(body);
    document.getElementById('fullMapContainer').appendChild(panel);

    // 面板折叠/展开
    const toggleBtn = document.getElementById('layerPanelToggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            panel.classList.toggle('collapsed');
            toggleBtn.textContent = panel.classList.contains('collapsed') ? '◂' : '▸';
        });
    }
}

/**
 * 图例生成（如有需要可扩展）
 */
function createLegend(layerMap) {
    // 保留未来扩展: 为每个可见图层生成图例
}