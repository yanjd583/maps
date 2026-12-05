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
map.getPane("expPane").style.zIndex = 100;

// メモ（前面）
map.createPane("memoPane");
map.getPane("memoPane").style.zIndex = 200;

// 駅名（前面）
map.createPane("ekimeiPane");
map.getPane("ekimeiPane").style.zIndex = 300;


//====================================================
// レイヤ設定
//====================================================

const layerConfigs = {
    1950: {
        pane: "expPane",
        file: "keikenchi/50.geojson",
        attribute: "N03_008",
        colorMap: {"1": "#0446ff88",
                   "2": "#00aaff88",
                   "3": "#00aa0088",
                   "4": "#ffaa0088",
                   "5": "#ff000088"},
        defaultColor: "#ffffff88"
    },

    1995: {
        pane: "expPane",
        file: "keikenchi/95.geojson",
        attribute: "N03_008",
        colorMap: {"1": "#0446ff88",
                   "2": "#00aaff88",
                   "3": "#00aa0088",
                   "4": "#ffaa0088",
                   "5": "#ff000088"},
        defaultColor: "#ffffff88"
    },
    2025: {
        pane: "expPane",
        file: "keikenchi/25.geojson",
        attribute: "N03_008",
        colorMap: {"1": "#0446ff88",
                   "2": "#00aaff88",
                   "3": "#00aa0088",
                   "4": "#ffaa0088",
                   "5": "#ff000088"},
        defaultColor: "#ffffff88"
    },

    memo: {
        pane: "memoPane",
        file: "memo/ekimemo.geojson",
        attribute: "memo_TF",
        colorMap: {"1": "#00aa00"},
        defaultColor: "#000000"
    },

    ekimei: {
        pane: "ekimeiPane",
        file: "ekimei/station.geojson",
        attribute: "eki_TF",
        colorMap: {"1": "#ff0000"},
        defaultColor: "#0000ff"
    },

};

let expLayer = null;

//====================================================
// 色取得
//====================================================

function getFeatureColor(feature, config) {
    const value =
        feature.properties[config.attribute];
    return (
        config.colorMap[value]
        || config.defaultColor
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
                                fillOpacity: 0.6};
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
                             fillOpacity: 0.3}
                        );
                    },
                
                    onEachFeature: function(feature, layer) {
                        layer.bindPopup(createPopup(feature));
                    }
                }
            );
            layer.addTo(map);

            if(layerKey === "1950" ||
               layerKey === "1995" ||
               layerKey === "2025"){
                layer.bringToBack();
            }

            layerControl.addOverlay(layer, layerKey);
        })
        .catch(error => {console.error(layerKey, error);});
}


//====================================================
// レイヤコントロール
//====================================================




//====================================================
// 読込
//====================================================

loadGeoJSON("1950");
loadGeoJSON("1995");
loadGeoJSON("2025");

loadGeoJSON("memo");
loadGeoJSON("ekimei");
