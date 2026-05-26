/* ====================================================
   地图图层配置文件
   ====================================================
   在此文件中定义所有自定义地图图层。
   添加新图层只需在 layers 数组中新增一个对象。
   ==================================================== */

const mapLayers = [
    // ===== 矢量面图层示例 =====
    {
        id: 'boundary',
        name: '行政边界',
        type: 'geojson',
        url: 'data/samples/sample-boundary.geojson',
        visible: true,
        style: {
            color: '#00C8FF',
            weight: 2,
            opacity: 0.8,
            fillColor: '#00C8FF',
            fillOpacity: 0.12
        },
        popup: props => `<b>${props.name}</b><br/>类型: ${props.type}<br/>面积: ${props.area_km2} km²`,
        category: '矢量图层'
    },
    // ===== 矢量点图层示例 =====
    {
        id: 'stations',
        name: '监测站点',
        type: 'geojson',
        url: 'data/samples/sample-points.geojson',
        visible: true,
        pointStyle: 'circle',      // 'circle' | 'marker'
        circleOptions: {
            radius: 8,
            color: '#FF6B6B',
            fillColor: '#FF6B6B',
            fillOpacity: 0.6,
            weight: 2,
            opacity: 0.8
        },
        popup: props => `<b>${props.name}</b><br/>类型: ${props.type}<br/>值: ${props.value}`,
        category: '矢量图层'
    },
    // ===== 矢量线图层示例 =====
    {
        id: 'subway',
        name: '地铁线路',
        type: 'geojson',
        url: 'data/samples/sample-route.geojson',
        visible: false,
        style: {
            color: '#FFD93D',
            weight: 4,
            opacity: 0.7
        },
        popup: props => `<b>${props.name}</b><br/>类型: ${props.type}<br/>长度: ${props.length_km} km`,
        category: '矢量图层'
    },
    // ===== 预留：图片叠加图层示例（注释掉，用户有数据后可启用） =====
    // {
    //     id: 'heatmap-img',
    //     name: '热力图叠加',
    //     type: 'image',
    //     url: 'data/images/heatmap-overlay.png',
    //     bounds: [[39.70, 116.10], [40.10, 116.70]],
    //     opacity: 0.7,
    //     visible: false,
    //     category: '栅格图层'
    // },
    // ===== 预留：自定义瓦片图层示例 =====
    // {
    //     id: 'custom-tiles',
    //     name: '遥感分类结果',
    //     type: 'tile',
    //     url: 'data/tiles/{z}/{x}/{y}.png',
    //     maxZoom: 18,
    //     opacity: 0.8,
    //     visible: false,
    //     category: '栅格图层'
    // }
];

/* ====================================================
   使用方法：
   1. 将你的 GeoJSON 文件放入 data/geojson/ 目录
   2. 在 layers 数组中新增一个对象
   3. 刷新页面即可看到效果

   字段说明：
   id        - 唯一标识符
   name      - 图层显示名称（图层控制面板上显示）
   type      - 数据类型: 'geojson' | 'image' | 'tile'
   url       - 数据文件路径
   visible   - 初始是否可见
   style     - GeoJSON 矢量样式（面/线）
   pointStyle- 点样式: 'circle' | 'marker'
   circleOptions - 点圆形样式配置
   popup     - 点击要素弹出信息(函数)
   category  - 分组名称（控制面板中分组显示）
   ==================================================== */