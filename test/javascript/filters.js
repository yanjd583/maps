/*
=================================================
filters.js
時系列フィルタ
=================================================
*/


/*
-------------------------------------------------
現在選択中の日付を取得
戻り値例:
19870401
-------------------------------------------------
*/
function preprocessGeoJSON(data) {

    data.features.forEach(
        feature => {

            feature.properties.startNum =
                Number(
                    feature.properties.start
                    .replaceAll('-', '')
                );

            feature.properties.endNum =
                Number(
                    feature.properties.end
                    .replaceAll('-', '')
                );

        }
    );

}

function getCurrentDateNumber() {

    const year =
        document.getElementById('year-va')
        .value;

    const month =
        document.getElementById('month-va')
        .value
        .padStart(2, '0');

    const day =
        document.getElementById('day-va')
        .value
        .padStart(2, '0');

    return Number(
        year +
        month +
        day
    );
}


/*
-------------------------------------------------
文字列日付を整数化

1987-04-01
↓
19870401
-------------------------------------------------
*/
function dateStringToNumber(dateString) {

    if (!dateString) {
        return 0;
    }

    return Number(
        dateString.replaceAll('-', '')
    );
}


/*
-------------------------------------------------
表示対象判定

start <= current < end
-------------------------------------------------
*/
function featureVisible(
    feature,
    currentDate
) {

    if (
        !document
        .getElementById(
            'time-filter-toggle'
        )
        .checked
    ) {

        return true;
    }

    return (
        currentDate >=
        feature.properties.startNum
        &&
        currentDate <
        feature.properties.endNum
    );
}

/*
-------------------------------------------------
路線用フィルタ
-------------------------------------------------
*/
function railFilter(
    feature
) {

    const currentDate =
        getCurrentDateNumber();

    return featureVisible(
        feature,
        currentDate
    );
}


/*
-------------------------------------------------
駅アイコン用フィルタ
-------------------------------------------------
*/
function stationFilter(
    feature
) {

    const iconToggle =
        document.getElementById(
            'icon-filter-toggle'
        );

    if (!iconToggle.checked) {
        return false;
    }

    const currentDate =
        getCurrentDateNumber();

    return featureVisible(
        feature,
        currentDate
    );
}


/*
-------------------------------------------------
駅名用フィルタ
-------------------------------------------------
*/
function stationNameFilter(
    feature
) {

    const nameToggle =
        document.getElementById(
            'name-filter-toggle'
        );

    if (!nameToggle.checked) {
        return false;
    }

    if (
        map.getZoom() <
        LABEL_CONFIG.minZoom
    ) {
        return false;
    }

    const currentDate =
        getCurrentDateNumber();

    return featureVisible(
        feature,
        currentDate
    );
}


/*
-------------------------------------------------
日付ラベル更新
-------------------------------------------------
*/
function updateDateLabels() {

    document.getElementById(
        'year-label'
    ).textContent =
        document.getElementById(
            'year-va'
        ).value;

    document.getElementById(
        'month-label'
    ).textContent =
        document.getElementById(
            'month-va'
        ).value;

    document.getElementById(
        'day-label'
    ).textContent =
        document.getElementById(
            'day-va'
        ).value;
}


/*
-------------------------------------------------
GeoJSON読込時高速化

最初に一度だけ

addDateNumbers(feature)

を実行すると
以後の判定が速くなる
-------------------------------------------------
*/
function addDateNumbers(
    feature
) {

    feature.properties.startNum =
        dateStringToNumber(
            feature.properties.start
        );

    feature.properties.endNum =
        dateStringToNumber(
            feature.properties.end
        );

    return feature;
}


/*
-------------------------------------------------
高速版表示判定

startNum/endNum
を使う
-------------------------------------------------
*/
function featureVisibleFast(
    feature,
    currentDate
) {

    const timeEnabled =
        document.getElementById(
            'time-filter-toggle'
        ).checked;

    if (!timeEnabled) {
        return true;
    }

    return (
        currentDate >=
            feature.properties.startNum
        &&
        currentDate <
            feature.properties.endNum
    );
}