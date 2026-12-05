/*
=================================================
popups.js
ポップアップ生成
=================================================
*/


/*
-------------------------------------------------
空値対策
-------------------------------------------------
*/
function popupValue(value) {

    if (
        value === null ||
        value === undefined ||
        value === ''
    ) {

        return '-';
    }

    return value;
}


/*
-------------------------------------------------
路線ポップアップHTML生成
-------------------------------------------------
*/
function buildRailPopup(feature) {

    const p = feature.properties;

    return `
<div class="popup-rail">

<b>${popupValue(p.N05_002)}</b>

<hr>

会社:${popupValue(p.N05_003)}<br>
軌間:${popupValue(p.gauge)} mm<br>
電化:${popupValue(p.Electrific)}<br>
線路数:${popupValue(p.line)}<br>

<hr>

原開業日:${popupValue(p.start_org)}<br>
表示開始日:${popupValue(p.start)}<br>
表示終了日:${popupValue(p.end)}<br>
原廃止日:${popupValue(p.end_org)}

</div>
`;
}


/*
-------------------------------------------------
駅ポップアップHTML生成
-------------------------------------------------
*/
function buildStationPopup(feature) {

    const p = feature.properties;

    return `
<div class="popup-station">

<b>${popupValue(p.N05_011)}</b>

<hr>

種別:${popupValue(p.type)}<br>
会社:${popupValue(p.N05_003)}<br>
路線:${popupValue(p.N05_002)}<br>

<hr>

原開業日:${popupValue(p.start_org)}<br>
表示開始日:${popupValue(p.start)}<br>
表示終了日:${popupValue(p.end)}<br>
原廃止日:${popupValue(p.end_org)}

</div>
`;
}

/*
-------------------------------------------------
路線レイヤへ適用
-------------------------------------------------
*/
function addRailPopup(
    feature,
    layer
){

    layer.on(
        'click',
        () => {

            if (
                !layer.getPopup()
            ) {

                layer.bindPopup(
                    buildRailPopup(
                        feature
                    ),
                    {
                        maxWidth: 300
                    }
                );
            }

        }
    );

}


/*
-------------------------------------------------
駅レイヤへ適用
-------------------------------------------------
*/
function addStationPopup(
    feature,
    layer
){

    layer.on(
        'click',
        () => {

            if (
                !layer.getPopup()
            ) {

                layer.bindPopup(
                    buildStationPopup(
                        feature
                    ),
                    {
                        maxWidth: 300
                    }
                );
            }

        }
    );

}


/*
-------------------------------------------------
デバッグ用
-------------------------------------------------
*/
function showFeatureProperties(feature) {

    console.log(
        JSON.stringify(
            feature.properties,
            null,
            2
        )
    );
}