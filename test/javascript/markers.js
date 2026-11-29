/*
=================================================
markers.js
駅・信号場・貨物駅などのマーカー生成
=================================================
*/

/*
-------------------------------------------------
種別ごとのアイコン判定
-------------------------------------------------
*/
function getStationIconInfo(feature) {

    const type = feature.properties.type || "";

    // 信号場系
    if (
        type === '信号場' ||
        type === '臨時信号場' ||
        type === '仮信号場' ||
        type === '連絡所' ||
        type === '聯絡所' ||
        type === '待避場' ||
        type === '待避所' ||
        type === '交換所' ||
        type === '分岐点' ||
        type === '分界点' ||
        type === '合図所'
    ) {
        return {
            iconUrl: 'icon/sig_sta.svg',
            iconSize: [11, 11]
        };
    }

    // 貨物駅系
    if (
        type === '貨物駅' ||
        type === '臨時貨物駅' ||
        type === '仮貨物駅' ||
        type === '操車場'
    ) {
        return {
            iconUrl: 'icon/fre_sta.svg',
            iconSize: [12, 12]
        };
    }

    // バス停系
    if (
        type === 'バス停' ||
        type === '臨時バス停'
    ) {
        return {
            iconUrl: 'icon/bus_sta.svg',
            iconSize: [11, 11]
        };
    }

    // 通常駅
    return {
        iconUrl: 'icon/sta.svg',
        iconSize: [10, 10]
    };
}


/*
-------------------------------------------------
Leafletマーカー作成
pointToLayerから呼び出す
-------------------------------------------------
*/
function createStationMarker(feature, latlng) {
    const info = getStationIconInfo(feature);
    return L.marker(
        latlng,
        {
            icon: L.icon({
                iconUrl: info.iconUrl,
                iconSize: info.iconSize
            })
        }
    );
}


/*
-------------------------------------------------
駅名ラベル
-------------------------------------------------
*/
function createStationNameMarker(feature, latlng) {
    return L.marker(
        latlng,
        {
            icon: L.divIcon({
                className: 'station-name-icon',
                html:
                    '<div class="icontext">' +
                    feature.properties.N05_011 +
                    '</div>',
                iconSize: [0, 0]
            })
        }
    );
}


/*
-------------------------------------------------
駅名表示可否
ズームアウト時はラベル生成しない
-------------------------------------------------
*/
function stationLabelVisible(map) {
    const toggle =
        document.getElementById(
            'name-filter-toggle'
        );
    if (!toggle.checked) {
        return false;
    }
    if (
        map.getZoom() <
        LABEL_CONFIG.minZoom
    ) {
        return false;
    }
    return true;
}


/*
-------------------------------------------------
アイコン表示可否
-------------------------------------------------
*/
function stationIconVisible() {
    return document
        .getElementById(
            'icon-filter-toggle'
        )
        .checked;
}


/*
-------------------------------------------------
駅種別判定
デバッグ用
-------------------------------------------------
*/
function stationCategory(feature) {

    const type =
        feature.properties.type || "";

    if (
        type.includes('信号')
        ||
        type.includes('連絡')
        ||
        type.includes('交換')
        ||
        type.includes('待避')
        ||
        type.includes('分岐')
    ) {
        return 'signal';
    }

    if (
        type.includes('貨物')
        ||
        type === '操車場'
    ) {
        return 'freight';
    }

    if (
        type.includes('バス')
    ) {
        return 'bus';
    }

    return 'station';
}


/*
-------------------------------------------------
将来用

駅名だけON/OFFしたいとき

createStationNameMarker()

駅アイコンだけ出したいとき

createStationMarker()

を使う。
-------------------------------------------------
*/