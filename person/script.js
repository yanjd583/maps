//====================================================
// 地図初期化
//====================================================

const map = L.map("map").setView([35.681, 139.767], 10);

L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {attribution: "&copy; OpenStreetMap contributors"}
).addTo(map);


//====================
// Pane設定
//====================

// 経県値（背景）
map.createPane("expPane");
map.getPane("expPane").style.zIndex = 300;

// のり
map.createPane("noriPane");
map.getPane("noriPane").style.zIndex = 400;

// メモ
map.createPane("memoPane");
map.getPane("memoPane").style.zIndex = 500;

// 駅名
map.createPane("ekimeiPane");
map.getPane("ekimeiPane").style.zIndex = 600;

//====================================================
// レイヤ管理
//====================================================

const layerObjects = {};

//====================================================
// レイヤ設定
//====================================================

const keikenchiBase = {
    pane: "expPane",
    attribute: "N03_008",
    fillColor: {
        "1": "#05f",
        "2": "#0af",
        "3": "#0a0",
        "4": "#fa0",
        "5": "#f00"
    },
    defaultColor: "#fff",
    lineColor: "#000",
    fillOpacity: 0.3,
    weight: 0.5
};

const layerConfigs = {
    1950: {
        ...keikenchiBase,
        name: "経県値(1950の自治体)",
        file: "keikenchi/50.geojson"
    },

    1995: {
        ...keikenchiBase,
        name: "経県値(1995の自治体)",
        file: "keikenchi/95.geojson"
    },
    2025: {
        ...keikenchiBase,
        name: "経県値(2025の自治体)",
        file: "keikenchi/25.geojson"
    },

    nori: {
        name: "乗りつぶし",
        pane: "noriPane",
        file: "nori/nori_Rail.geojson",
        attribute: "nori_TF",
        fillColor: "#fff",
        defaultColor: "#fff",
        lineColor: {
            "0": "#444",
            "1": "#05f",
            "2": "#0a0",
            "3": "#f00"
        },
        fillOpacity: 1,
        weight: 2.5
    },
    memo: {
        name: "駅メモ",
        pane: "memoPane",
        file: "memo/ekimemo.geojson",
        attribute: "memo_TF",
        fillColor: {1: "#0a0"},
        defaultColor: "#000",
        lineColor: "#000",
        fillOpacity: 1,
        weight: 0.5
    },

    ekimei: {
        name: "国鉄駅名全百科",
        pane: "ekimeiPane",
        file: "ekimei/station.geojson",
        attribute: "eki_TF",
        fillColor: {1: "#f00"},
        defaultColor: "#05f",
        lineColor: "#000",
        fillOpacity: 1,
        weight: 0.5
    },

};

let expLayer = null;

//====================================================
// 色取得
//====================================================

function getFeatureColor(feature, config){
    const attributeValue = feature.properties[config.attribute];

    const fillColor = typeof config.fillColor === "object"
        ? (config.fillColor[attributeValue] || config.defaultColor)
        : config.fillColor;

    const lineColor = typeof config.lineColor === "object"
        ? (config.lineColor[attributeValue] || "#000")
        : config.lineColor;

    return [fillColor, lineColor];
}

//====================================================
// ポップアップ
//====================================================

function createPopup(feature) {
    let html = "";
    for (const key in feature.properties) {
        html +=`<b>${key}</b>: ${feature.properties[key]}<br>`;
    }
    return html;
}



//====================================================
// load geojson
//====================================================

function loadGeoJSON(layerKey) {
    const config = layerConfigs[layerKey];
    fetch(config.file)
        .then(response => response.json())
        .then(data => {        
            const layer = L.geoJSON(
                data,
                {
                    pane: config.pane,
                    style: function(feature) {
                        const [fillColor, lineColor] = getFeatureColor(feature, config);
                        return {color: lineColor,
                                fillColor: fillColor,
                                weight: config.weight,
                                fillOpacity: config.fillOpacity};
                    },
                
                    pointToLayer: function(feature, latlng) {
                        const [fillColor, lineColor] = getFeatureColor(feature, config);
                        return L.circleMarker(
                            latlng,
                            {pane: config.pane,
                             radius: 4,
                             fillColor: fillColor,
                             color: lineColor,
                             weight: config.weight,
                             opacity: 1,
                             fillOpacity: config.fillOpacity}
                        );
                    },
                
                    onEachFeature: function(feature, layer) {
                        layer.bindPopup(createPopup(feature));
                    }
                }
            );
            layerObjects[layerKey] = layer;
            if (layerKey === "2025" ||
                layerKey === "ekimei"
            ) {
                layer.addTo(map);
            }
            layerControl.addOverlay(layer, config.name);
            updateLegend();
        })
        .catch(error => {console.error(layerKey, error);});
}


//====================================================
// レイヤコントロール
//====================================================

const layerControl =
    L.control.layers(
        {},
        {},
        {
            collapsed: false
        }
    ).addTo(map);

//====================================================
// 読込
//====================================================

loadGeoJSON("1950");
loadGeoJSON("1995");
loadGeoJSON("2025");

loadGeoJSON("nori");
loadGeoJSON("memo");
loadGeoJSON("ekimei");
