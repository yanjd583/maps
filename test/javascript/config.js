/*
=================================================
config.js
地域設定
=================================================
*/

const REGIONS = [

    {
        id: "01",
        name: "北海道",

        railFile:
            "railfiles/jp/01_Rail_hokkaido.geojson",

        stationFile:
            "railfiles/jp/01_Sta_hokkaido.geojson"
    },

    {
        id: "02",
        name: "東北",

        railFile:
            "railfiles/jp/02_Rail_tohoku.geojson",

        stationFile:
            "railfiles/jp/02_Sta_tohoku.geojson"
    },

    {
        id: "03",
        name: "関東",

        railFile:
            "railfiles/jp/03_Rail_tokaido.geojson",

        stationFile:
            "railfiles/jp/03_Sta_tokaido.geojson"
    },

    {
        id: "04",
        name: "中部",

        railFile:
            "railfiles/jp/04_Rail_tokai.geojson",

        stationFile:
            "railfiles/jp/04_Sta_tokai.geojson"
    },

    {
        id: "05",
        name: "中国",

        railFile:
            "railfiles/jp/05_Rail_chugoku.geojson",

        stationFile:
            "railfiles/jp/05_Sta_chugoku.geojson"
    },

    {
        id: "06",
        name: "九州",

        railFile:
            "railfiles/jp/06_Rail_kyushu.geojson",

        stationFile:
            "railfiles/jp/06_Sta_kyushu.geojson"
    }

];


/*
=================================================
地図初期設定
=================================================
*/

const MAP_CONFIG = {

    center: [
        43.0619,
        141.3544
    ],

    zoom: 10,

    zoomSnap: 0.1
};


/*
=================================================
ファイル読込設定
=================================================
*/

const FILE_CONFIG = {

    /*
     * 駅名は駅ファイルを流用
     */
    stationNameFromStation:
        true
};


/*
=================================================
駅名表示設定
=================================================
*/

const LABEL_CONFIG = {

    /*
     * 駅名を表示し始めるズーム
     */
    minZoom: 11
};


/*
=================================================
アイコン設定
=================================================
*/

const ICON_CONFIG = {

    station: {
        url: "sta.svg",
        size: [10, 10]
    },

    signal: {
        url: "sig_sta.svg",
        size: [11, 11]
    },

    freight: {
        url: "fre_sta.svg",
        size: [12, 12]
    },

    bus: {
        url: "bus_sta.svg",
        size: [11, 11]
    }
};
