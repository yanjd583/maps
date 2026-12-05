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

// メモ（前面）
map.createPane("memoPane");
map.getPane("memoPane").style.zIndex = 400;

// 駅名（前面）
map.createPane("ekimeiPane");
map.getPane("ekimeiPane").style.zIndex = 500;

//====================================================
// レイヤ管理
//====================================================

const layerObjects = {};

//====================================================
// レイヤ設定
//====================================================

const layerConfigs = {
    1950: {
        name: "経県値(1950の自治体)",
        pane: "expPane",
        file: "keikenchi/50.geojson",
        attribute: "N03_008",
        colorMap: {1: "#0446ff",
                   2: "#00aaff",
                   3: "#00aa00",
                   4: "#ffaa00",
                   5: "#ff0000"},
        defaultColor: "#ffffff",
        fillOpacity: 0.6
    },

    1995: {
        name: "経県値(1995の自治体)",
        pane: "expPane",
        file: "keikenchi/95.geojson",
        attribute: "N03_008",
        colorMap: {1: "#0446ff",
                   2: "#00aaff",
                   3: "#00aa00",
                   4: "#ffaa00",
                   5: "#ff0000"},
        defaultColor: "#ffffff",
        fillOpacity: 0.6
    },
    2025: {
        name: "経県値(2025の自治体)",
        pane: "expPane",
        file: "keikenchi/25.geojson",
        attribute: "N03_008",
        colorMap: {1: "#0446ff",
                   2: "#00aaff",
                   3: "#00aa00",
                   4: "#ffaa00",
                   5: "#ff0000"},
        defaultColor: "#ffffff",
        fillOpacity: 0.6
    },

    memo: {
        name: "駅メモ",
        pane: "memoPane",
        file: "memo/ekimemo.geojson",
        attribute: "memo_TF",
        colorMap: {1: "#00aa00"},
        defaultColor: "#000000",
        fillOpacity: 1
    },

    ekimei: {
        name: "国鉄駅名全百科",
        pane: "ekimeiPane",
        file: "ekimei/station.geojson",
        attribute: "eki_TF",
        colorMap: {1: "#ff0000"},
        defaultColor: "#0000ff",
        fillOpacity: 1
    },

};

let expLayer = null;

//====================================================
// 色取得
//====================================================

function getFeatureColor(feature, config){
    return (
        config.colorMap[feature.properties[config.attribute]]
        ||
        config.defaultColor
    );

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
                        const color = getFeatureColor(feature, config);
                        return {color: "#000",
                                fillColor: color,
                                weight: 0.5,
                                fillOpacity: config.fillOpacity};
                    },
                
                    pointToLayer: function(feature, latlng) {
                        const color = getFeatureColor(feature, config);
                        return L.circleMarker(
                            latlng,
                            {pane: config.pane,
                             radius: 4,
                             fillColor: color,
                             color: "#000",
                             weight: 0.5,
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

loadGeoJSON("memo");
loadGeoJSON("ekimei");
