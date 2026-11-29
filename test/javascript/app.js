/*
=================================================
app.js
メイン処理
=================================================
*/


/*
-------------------------------------------------
地図生成
-------------------------------------------------
*/

const canvasRenderer = L.canvas();

const map = L.map(
    'map',
    {
        zoomSnap:
            MAP_CONFIG.zoomSnap,

        renderer:
            canvasRenderer
    }
);

map.setView(
    MAP_CONFIG.center,
    MAP_CONFIG.zoom
);

L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution:
            '© OpenStreetMap contributors'
    }
).addTo(map);


/*
-------------------------------------------------
データ保持
-------------------------------------------------
*/

let regionData = [];

let currentLayers = [];


/*
-------------------------------------------------
レイヤ削除
-------------------------------------------------
*/

function clearLayers() {

    currentLayers.forEach(
        layer => {

            if (
                map.hasLayer(layer)
            ) {

                map.removeLayer(layer);
            }
        }
    );

    currentLayers = [];
}


/*
-------------------------------------------------
GeoJSON読込前処理
-------------------------------------------------
*/

function preprocessGeoJSON(data) {

    if (
        !data ||
        !data.features
    ) {
        return;
    }

    data.features.forEach(
        feature =>
            addDateNumbers(
                feature
            )
    );
}


/*
-------------------------------------------------
全GeoJSON読込
-------------------------------------------------
*/

async function loadAllGeoJSON() {

    try {

        const results =
            await Promise.all(

                REGIONS.map(
                    async region => {

                        const rail =
                            await fetch(
                                region.railFile
                            )
                            .then(
                                r => r.json()
                            );

                        const station =
                            await fetch(
                                region.stationFile
                            )
                            .then(
                                r => r.json()
                            );

                        preprocessGeoJSON(
                            rail
                        );

                        preprocessGeoJSON(
                            station
                        );

                        return {

                            ...region,

                            rail,

                            station
                        };
                    }
                )

            );

        regionData = results;

        updateLayer();

    }
    catch (error) {

        console.error(
            error
        );
    }
}


/*
-------------------------------------------------
路線レイヤ生成
-------------------------------------------------
*/

function createRailLayer(
    region
) {

    return L.geoJSON(
        region.rail,
        {

            renderer:
                canvasRenderer,

            filter:
                railFilter,

            style:
                getRailStyle,

            onEachFeature:
                addRailPopup
        }
    );

}


/*
-------------------------------------------------
駅レイヤ生成
-------------------------------------------------
*/

function createStationLayer(
    region
) {

    return L.geoJSON(
        region.station,
        {

            filter:
                stationFilter,

            pointToLayer:
                createStationMarker,

            onEachFeature:
                addStationPopup
        }
    );

}


/*
-------------------------------------------------
駅名レイヤ生成
-------------------------------------------------
*/

function createStationNameLayer(
    region
) {

    return L.geoJSON(
        region.station,
        {

            filter:
                stationNameFilter,

            pointToLayer:
                createStationNameMarker
        }
    );

}


/*
-------------------------------------------------
再描画
-------------------------------------------------
*/

function updateLayer() {

    updateDateLabels();

    clearLayers();

    regionData.forEach(
        region => {

            /*
            --------------------
            路線
            --------------------
            */

            const railLayer =
                createRailLayer(
                    region
                );

            railLayer.addTo(
                map
            );

            currentLayers.push(
                railLayer
            );


            /*
            --------------------
            駅
            --------------------
            */

            const stationLayer =
                createStationLayer(
                    region
                );

            stationLayer.addTo(
                map
            );

            currentLayers.push(
                stationLayer
            );


            /*
            --------------------
            駅名
            --------------------
            */

            const stationNameLayer =
                createStationNameLayer(
                    region
                );

            stationNameLayer.addTo(
                map
            );

            currentLayers.push(
                stationNameLayer
            );

        });

}


/*
-------------------------------------------------
ズーム変更
-------------------------------------------------
*/

map.on(
    'zoomend',
    () => {

        const nameToggle =
            document.getElementById(
                'name-filter-toggle'
            );

        if (
            nameToggle.checked
        ) {

            updateLayer();
        }
    }
);


/*
-------------------------------------------------
初期化
-------------------------------------------------
*/

document.addEventListener(
    'DOMContentLoaded',
    () => {

        loadAllGeoJSON();

    }
);