/*
=================================================
styles.js
路線スタイル管理
=================================================
*/


/*
-------------------------------------------------
事業者種別
-------------------------------------------------
*/
function getOwnerColor(owner) {

    return owner === '1' ? '#ff0000' :   // 新幹線
           owner === '2' ? '#000000' :   // 国鉄・JR
           owner === '3' ? '#0000aa' :   // 公営
           owner === '4' ? '#0088ff' :   // 私鉄
           owner === '5' ? '#008800' :   // 第三セクター
           owner === '6' ? '#880088' :   // 簡易軌道
           owner === '7' ? '#773300' :   // 森林鉄道
                             '#777777';  // その他
}


/*
-------------------------------------------------
軌間
-------------------------------------------------
*/
function getGaugeColor(gauge) {

    return gauge === 1435 ? '#ff0000' :   // 赤
           gauge === 1391 ? '#005522' :   // 深緑
           gauge === 1372 ? '#0000aa' :   // 紺
           gauge === 1067 ? '#0088ff' :   // 水
           gauge === 1050 ? '#008800' :   // 緑
           gauge === 838  ? '#77bb00' :   // 黄緑
           gauge === 762  ? '#880088' :   // 紫
           gauge === 737  ? '#ff55cc' :   // ピンク
           gauge === 635  ? '#552200' :   // 茶
           gauge === 610  ? '#773300' :   // 黄土
           gauge === 600  ? '#660000' :   // 暗赤
           gauge === 576  ? '#000000' :   // 黒

           gauge === 1    ? '#ff55cc' :   // モノレール
           gauge === 2    ? '#dd6600' :   // 新交通
           gauge === 3    ? '#777777' :   // バス

                             '#000000';
}


/*
-------------------------------------------------
電化方式
-------------------------------------------------
*/
function getElectrificColor(electrific) {

    return electrific === 'AC 25000V' ? '#ff0000' :
           electrific === 'AC 20000V' ? '#ff55cc' :
           electrific === 'AC 600V'   ? '#dd6600' :

           electrific === 'DC 1500V'  ? '#0088ff' :
           electrific === 'DC 1200V'  ? '#0000aa' :
           electrific === 'DC 750V'   ? '#008800' :
           electrific === 'DC 600V'   ? '#880088' :
           electrific === 'DC 550V'   ? '#773300' :

           electrific === 'バス'      ? '#777777' :

                                         '#000000';
}


/*
-------------------------------------------------
線路数による太さ
-------------------------------------------------
*/
function getLineWeight(feature) {

    const lineNum =
        Number(feature.properties.line);

    if (isNaN(lineNum)) {
        return 2;
    }

    return Math.max(1, lineNum * 2);
}


/*
-------------------------------------------------
種別表示選択中？
-------------------------------------------------
*/
function ownerMode() {

    const radio =
        document.getElementById('N05_001');

    return radio && radio.checked;
}


/*
-------------------------------------------------
軌間表示選択中？
-------------------------------------------------
*/
function gaugeMode() {

    const radio =
        document.getElementById('gauge');

    return radio && radio.checked;
}


/*
-------------------------------------------------
電化表示選択中？
-------------------------------------------------
*/
function electrificMode() {

    const radio =
        document.getElementById('Electrific');

    return radio && radio.checked;
}


/*
-------------------------------------------------
路線スタイル本体
-------------------------------------------------
*/
function getRailStyle(feature) {

    const style = {

        weight:
            getLineWeight(feature),

        opacity: 1.0,

        color: '#000000'
    };


    /*
    ---------------------------------------------
    事業者種別
    ---------------------------------------------
    */
    if (ownerMode()) {

        style.color =
            getOwnerColor(
                String(
                    feature.properties.N05_001
                )
            );

        return style;
    }


    /*
    ---------------------------------------------
    軌間
    ---------------------------------------------
    */
    if (gaugeMode()) {

        style.color =
            getGaugeColor(
                Number(
                    feature.properties.gauge
                )
            );

        return style;
    }


    /*
    ---------------------------------------------
    電化方式
    ---------------------------------------------
    */
    if (electrificMode()) {

        style.color =
            getElectrificColor(
                feature.properties.Electrific
            );

        return style;
    }


    /*
    ---------------------------------------------
    デフォルト
    ---------------------------------------------
    */
    return style;
}


/*
-------------------------------------------------
将来拡張用

現在表示されている
表示モード名称
-------------------------------------------------
*/
function getCurrentStyleMode() {

    if (ownerMode()) {
        return 'owner';
    }

    if (gaugeMode()) {
        return 'gauge';
    }

    if (electrificMode()) {
        return 'electrific';
    }

    return 'default';
}