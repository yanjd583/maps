//====================================================
// 地図初期化
//====================================================

const map = L.map("map").setView(
    [35.681, 139.767],
    10
);

L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution:
            "&copy; OpenStreetMap contributors"
    }
).addTo(map);


//====================================================
// レイヤ設定
//====================================================

const layerConfigs = {
    exp: {
        files: {
            "1950": "keikenchi/50.geojson",
            "1995": "keikenchi/95.geojson",
            "2025": "keikenchi/25.geojson"
        },
        attribute: "N03_008",
        colorMap: {
            "1": "#0446ff88",
            "2": "#00aaff88",
            "3": "#00aa0088",
            "4": "#ffaa0088",
            "5": "#ff000088"
        },
        defaultColor: "#ffffff88"
    },

    ekimei: {
        file: "ekimei/station.geojson",
        attribute: "eki_TF",
        colorMap: {
            "1": "#ff0000",
        },
        defaultColor: "#0000ff"
    },

    memo: {
        file: "memo/ekimemo.geojson",
        attribute: "memo_TF",
        colorMap: {
            "1": "#00aa00",
        },
        defaultColor: "#000000"
    }

};

let expLayer = null;

//====================================================
// 色取得
//====================================================

function getFeatureColor(
    feature,
    config
) {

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

        html +=
            `<b>${key}</b>: ${feature.properties[key]}<br>`;
    }

    return html;
}

function loadExpLayer(year){

    const config =
        layerConfigs.exp;

    fetch(
        config.files[year]
    )

    .then(response =>
        response.json()
    )

    .then(data => {

        if(expLayer){

            map.removeLayer(
                expLayer
            );

        }

        expLayer = L.geoJSON(
            data,
            {

                style:function(feature){

                    const color =
                        getFeatureColor(
                            feature,
                            config
                        );

                    return {

                        color:"#000",
                        fillColor:color,
                        weight:2,
                        fillOpacity:0.6

                    };
                },

                onEachFeature:
                function(
                    feature,
                    layer
                ){

                    layer.bindPopup(
                        createPopup(feature)
                    );

                }

            }
        );

        expLayer.addTo(map);

    });

}


//====================================================
// load geojson
//====================================================

function loadGeoJSON(
    layerKey
) {

    const config =
        layerConfigs[layerKey];

    fetch(config.file)
        .then(response =>
            response.json()
        )
        .then(data => {

            const layer = L.geoJSON(
                data,
                {

                    style: function (feature) {

                        const color =
                            getFeatureColor(
                                feature,
                                config
                            );

                        return {

                            color: "#000",
                            fillColor: color,
                            weight: 2,
                            fillOpacity: 0.6

                        };
                    },

                    pointToLayer:
                        function (
                            feature,
                            latlng
                        ) {

                            const color =
                                getFeatureColor(
                                    feature,
                                    config
                                );

                            return L.circleMarker(
                                latlng,
                                {
                                    radius: 4,
                                    fillColor: color,
                                    color: "#000",
                                    weight: 1,
                                    opacity: 1,
                                    fillOpacity: 0.3
                                }
                            );
                        },

                    onEachFeature:
                        function (
                            feature,
                            layer
                        ) {

                            layer.bindPopup(
                                createPopup(feature)
                            );
                        }

                }
            );

            layer.addTo(map);

            layerControl.addOverlay(
                layer,
                layerKey
            );

        })

        .catch(error => {

            console.error(
                layerKey,
                error
            );

        });
}


//====================================================
// レイヤコントロール
//====================================================

const layerControl =
    L.control.layers(
        {},
        {},
        {
//            collapsed: false
        }
    ).addTo(map);


//====================================================
// 読込
//====================================================
loadGeoJSON("ekimei");

loadGeoJSON("memo");

loadExpLayer("2025");

document
    .getElementById(
        "expYear"
    )
    .addEventListener(
        "change",
        function(){

            loadExpLayer(
                this.value
            );

        }
    );