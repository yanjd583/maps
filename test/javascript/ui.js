/*
=================================================
ui.js
UI制御
=================================================
*/


/*
-------------------------------------------------
再描画負荷軽減
-------------------------------------------------
*/
let redrawTimer = null;


/*
-------------------------------------------------
年月日ラベル更新
-------------------------------------------------
*/
function updateDateLabels() {

    const year =
        document.getElementById(
            'threshold'
        );

    const month =
        document.getElementById(
            'month-va'
        );

    const day =
        document.getElementById(
            'day-va'
        );

    document.getElementById(
        'threshold-label'
    ).textContent = year.value;

    document.getElementById(
        'month-label'
    ).textContent = month.value;

    document.getElementById(
        'day-label'
    ).textContent = day.value;
}


/*
-------------------------------------------------
線路数凡例開閉
-------------------------------------------------
*/
function botan() {

    const legend =
        document.getElementById(
            'line_figure'
        );

    if (
        legend.style.display === 'none'
    ) {

        legend.style.display = 'block';

    } else {

        legend.style.display = 'none';
    }
}


/*
-------------------------------------------------
色分け凡例更新
-------------------------------------------------
*/
function updateLayerLegend() {

    const ownerLegend =
        document.getElementById('aaa');

    const gaugeLegend =
        document.getElementById('iii');

    const electrificLegend =
        document.getElementById('uuu');

    ownerLegend.style.display = 'none';
    gaugeLegend.style.display = 'none';
    electrificLegend.style.display = 'none';

    if (
        document
        .getElementById(
            'N05_001'
        )
        .checked
    ) {

        ownerLegend.style.display =
            'block';
    }

    if (
        document
        .getElementById(
            'gauge'
        )
        .checked
    ) {

        gaugeLegend.style.display =
            'block';
    }

    if (
        document
        .getElementById(
            'Electrific'
        )
        .checked
    ) {

        electrificLegend.style.display =
            'block';
    }
}


/*
-------------------------------------------------
再描画要求
-------------------------------------------------
*/
function requestUpdate() {

    updateDateLabels();

    clearTimeout(
        redrawTimer
    );

    redrawTimer =
        setTimeout(
            () => {

                if (
                    typeof updateLayer ===
                    'function'
                ) {

                    updateLayer();
                }

            },
            100
        );
}


/*
-------------------------------------------------
ズーム変更時
-------------------------------------------------
*/
function onMapZoomChanged() {

    if (
        typeof updateLayer ===
        'function'
    ) {

        updateLayer();
    }
}


/*
-------------------------------------------------
ラジオ変更
-------------------------------------------------
*/
function onStyleModeChanged() {

    updateLayerLegend();

    requestUpdate();
}


/*
-------------------------------------------------
初期化
-------------------------------------------------
*/
function initializeUI() {

    updateDateLabels();

    updateLayerLegend();


    /*
    年
    */
    document
        .getElementById(
            'threshold'
        )
        .addEventListener(
            'input',
            requestUpdate
        );


    /*
    月
    */
    document
        .getElementById(
            'month-va'
        )
        .addEventListener(
            'input',
            requestUpdate
        );


    /*
    日
    */
    document
        .getElementById(
            'day-va'
        )
        .addEventListener(
            'input',
            requestUpdate
        );


    /*
    時系列
    */
    document
        .getElementById(
            'time-filter-toggle'
        )
        .addEventListener(
            'change',
            requestUpdate
        );


    /*
    駅名
    */
    document
        .getElementById(
            'name-filter-toggle'
        )
        .addEventListener(
            'change',
            requestUpdate
        );


    /*
    駅アイコン
    */
    document
        .getElementById(
            'icon-filter-toggle'
        )
        .addEventListener(
            'change',
            requestUpdate
        );


    /*
    路線色分け
    */
    document
        .getElementById(
            'N05_001'
        )
        .addEventListener(
            'change',
            onStyleModeChanged
        );

    document
        .getElementById(
            'gauge'
        )
        .addEventListener(
            'change',
            onStyleModeChanged
        );

    document
        .getElementById(
            'Electrific'
        )
        .addEventListener(
            'change',
            onStyleModeChanged
        );
}


/*
-------------------------------------------------
画面ロード
-------------------------------------------------
*/
document.addEventListener(
    'DOMContentLoaded',
    initializeUI
);