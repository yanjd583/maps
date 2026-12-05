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

let mapRedrawTimer = null;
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
                        
                            station,
                        
                            railFeatureBounds:
                                getFeatureBounds(rail),

                            stationFeatureBounds:
                                getFeatureBounds(station)
                        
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

    const timeFilterEnabled =
        document.getElementById(
            'time-filter-toggle'
        ).checked;

    const styleMode =
        getCurrentStyleMode();

    const mapBounds =
        map.getBounds();

    /*
    ==================================
    地域ごとの路線レイヤ
    ==================================
    */

    regionData.forEach(
        region => {

            if (
                !hasFeatureOnScreen(
                    region.railFeatureBounds,
                    mapBounds
                )
            ) {
            
                if (
                    region.railLayer &&
                    map.hasLayer(
                        region.railLayer
                    )
                ) {
                
                    map.removeLayer(
                        region.railLayer
                    );
                }
            
            } else {

                const layerNeedsRefresh =
                    !region.railLayer ||
                    region.railLayerDate !== currentDate ||
                    region.railLayerTimeFilterEnabled !==
                        timeFilterEnabled;

                if (layerNeedsRefresh) {

                    if (
                        region.railLayer &&
                        map.hasLayer(
                            region.railLayer
                        )
                    ) {
                        map.removeLayer(
                            region.railLayer
                        );
                    }

                    region.railLayer =
                        createRailLayer(
                            region
                        );

                    region.railLayerDate =
                        currentDate;

                    region.railLayerTimeFilterEnabled =
                        timeFilterEnabled;

                    region.railLayerStyleMode =
                        styleMode;

                } else if (
                    region.railLayerStyleMode !==
                    styleMode
                ) {

                    region.railLayer.eachLayer(
                        layer =>
                            layer.setStyle(
                                getRailStyle(
                                    layer.feature
                                )
                            )
                    );

                    region.railLayerStyleMode =
                        styleMode;
                }

                if (
                    !map.hasLayer(
                        region.railLayer
                    )
                ) {
                    region.railLayer.addTo(
                        map
                    );
                }
            }

            if (
                !hasFeatureOnScreen(
                    region.stationFeatureBounds,
                    mapBounds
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

function getFeatureBounds(data) {

    return data.features.map(
        feature =>
            L.geoJSON(feature)
             .getBounds()
    );
}

function hasFeatureOnScreen(
    featureBounds,
    mapBounds
) {

    return featureBounds.some(
        bounds =>
            mapBounds.intersects(
                bounds
            )
    );
}

/*
-------------------------------------------------
ズーム変更
-------------------------------------------------
*/

map.on(
    'zoomend',
    requestMapUpdate
);

map.on(
    'moveend',
    requestMapUpdate
);

function requestMapUpdate(){

    clearTimeout(
        mapRedrawTimer
    );

    mapRedrawTimer =
        setTimeout(
            updateLayer,
            100
        );
}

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