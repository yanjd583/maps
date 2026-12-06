const legend = L.control({position: "bottomright"});

legend.onAdd = function () {
    const div =L.DomUtil.create("div", "legend");
    div.id = "legend";
    return div;
};

legend.addTo(map);

function updateLegend(){
    const div = document.getElementById("legend");
    if(!div){return;}

    let html = "";

    if(
        map.hasLayer(layerObjects["1950"]) ||
        map.hasLayer(layerObjects["1995"]) ||
        map.hasLayer(layerObjects["2025"])
    ){
        html +=
            "<div class='legend-title'>経県値</div>" +
            "<div><span class='legend-symbol' style='background:#ffffff'></span>未訪問</div>" +
            "<div><span class='legend-symbol' style='background:#0446ff'></span>通過</div>" +
            "<div><span class='legend-symbol' style='background:#00aaff'></span>接地</div>" +
            "<div><span class='legend-symbol' style='background:#00aa00'></span>短時間滞在</div>" +
            "<div><span class='legend-symbol' style='background:#ffaa00'></span>長時間滞在</div>" +
            "<div><span class='legend-symbol' style='background:#ff0000'></span>宿泊</div>";
    }

    if(map.hasLayer(layerObjects["memo"])){
        html +=
            "<hr>" +
            "<div class='legend-title'>駅メモ</div>" +
            "<div><span style='color:#00aa00'>●</span> 登録済み</div>" +
            "<div><span style='color:#000000'>●</span> 未登録</div>";
    }

    if(map.hasLayer(layerObjects["ekimei"])){
        html +=
            "<hr>" +
            "<div class='legend-title'>訪問駅</div>" +
            "<div><span style='color:#ff0000'>●</span> 訪問済</div>" +
            "<div><span style='color:#0000ff'>●</span> 未訪問</div>";
    }

    if(map.hasLayer(layerObjects["noti"])){
        html +=
            "<hr>" +
            "<div class='legend-title'>訪問駅</div>" +
            "<div><span style='color:#ff0000'>●</span> 乗車済み</div>" +
            "<div><span style='color:#ff0000'>●</span> 廃止後通過</div>" +
            "<div><span style='color:#ff0000'>●</span> 未乗車</div>" +
            "<div><span style='color:#0000ff'>●</span> 廃止済み</div>";
    }
    div.innerHTML = html;
}


map.on("overlayadd", updateLegend);
map.on("overlayremove", updateLegend);