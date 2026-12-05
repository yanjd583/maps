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
        zoomSnap: 0.1,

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

let railLayerPool = [];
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

                        const railBounds =
                            L.geoJSON(rail)
                             .getBounds();

                        return {
                        
                            ...region,
                        
                            rail,
                        
                            station,
                        
                            bounds:
                                railBounds
                        
                        };
                    }
                )

            );

        regionData = results;

        buildRailLayerPool();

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

    if(
        map.getZoom() <
        LABEL_CONFIG.minZoom
    ){
        return null;
    }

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

    const currentDate =
        getCurrentDateNumber();

    /*
    ==================================
    路線レイヤ再利用
    ==================================
    */

    railLayerPool.forEach(
        item => {

            if (
                !featureOnScreen(
                    item
                )
            ) {
            
                if (
                    map.hasLayer(
                        item.layer
                    )
                ) {
                
                    map.removeLayer(
                        item.layer
                    );
                }
            
                return;
            }

            const visible =
                featureVisibleFast(
                    item.feature,
                    currentDate
                );

            if (visible) {
            
                item.layer.setStyle(
                    getRailStyle(
                        item.feature
                    )
                );
            
                if (
                    !map.hasLayer(
                        item.layer
                    )
                ) {
                
                    item.layer.addTo(
                        map
                    );
                }

            } else {

                if (
                    map.hasLayer(
                        item.layer
                    )
                ) {

                    map.removeLayer(
                        item.layer
                    );
                }

            }

        }
    );

    /*
    ==================================
    駅・駅名はまだ従来方式
    ==================================
    */

    regionData.forEach(
        region => {

            if (
                !map.getBounds()
                     .pad(0.5)
                     .intersects(
                          region.bounds
                      )
            ) {
                return;
            }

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

            const stationNameLayer =
                createStationNameLayer(
                    region
                );

            if (
                stationNameLayer
            ) {

                stationNameLayer.addTo(
                    map
                );

                currentLayers.push(
                    stationNameLayer
                );
            }

        }
    );

}


function buildRailLayerPool() {

    regionData.forEach(region => {

        region.rail.features.forEach(feature => {

            const layer =
                L.geoJSON(
                    feature,
                    {
                        renderer:
                            canvasRenderer,

                        style:
                            getRailStyle,

                        onEachFeature:
                            addRailPopup
                    }
                );

            const bounds =
                layer.getBounds();

            railLayerPool.push({

                region,

                feature,

                layer,

                bounds

            });

        });

    });

}

function featureOnScreen(
    item
) {

    const mapBounds =
        map.getBounds()
        .pad(0.5);

    return mapBounds.intersects(
        item.bounds
    );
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

map.on(
    'moveend',
    () => {

        updateLayer();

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