'use strict';

// 　getCurrentPostion:現在地取得
//　➡成功したらsuccess≪関数１≫へ、失敗したらfail≪関数２≫へ
navigator.geolocation.getCurrentPosition(success, fail);

//≪関数１≫-----------------------
//　success(位置情報(=pos))　➡成功したら、下記の引数で関数４を呼び出し
function success(pos) {
    //ajaxRequest≪関数４≫を呼び出し　引数（緯度、経度）
    ajaxRequest(pos.coords.latitude, pos.coords.longitude);
}
//≪関数２≫-----------------------
//　fail(エラー情報)　➡失敗の場合失敗したとアラート表示
function fail(error) {
    alert('位置情報の取得に失敗しました。エラーコード：' + error.code);
}
//≪関数３≫-----------------------
//　UTC（世界共通時刻）1970/1/1から何秒たったか教えてくれる
//　関数３は、後のコードで取得できる、UTCを、ミリ秒に変換する関数
function utcToJSTime(utcTime) {
    return utcTime * 1000;
}
//≪関数４≫-----------------------
// 　データ取得
function ajaxRequest(lat, long) {
    const url = 'https://api.openweathermap.org/data/2.5/forecast';
    const appId = '保存しておいたAPI Key';
    //≪関数３-処理内容≫ajaxに値を渡す
    //　➡成功したら.doneへ、➡失敗したら.failへ
    $.ajax({
        url: url,
        data: {
            appid: appId,
            lat: lat,
            lon: long,
            units: 'metric',
            lang: 'ja'
        }
    })
        //ajaxが成功した場合.doneを実行　■■■■■■■■■■■■■■■■■■■■■■■■■■■■
        //.done(function( ajaxで取得したデータ ){
        .done(function (data) {
            //id名placeの、テキストを、都市名、国名に置き換え
            $('#place').text(data.city.name + ', ' + data.city.country);

            //data.list（時間ごとの天気の配列）
            //配列なので、forEachが使える
            data.list.forEach(function (forecast, index) {
                //forecast.dt➡1970/1/1から何秒たったか教えてくれる➡ミリ秒に変換
                const dateTime = new Date(utcToJSTime(forecast.dt));
                //以下、dateTimeから、月、日、時間、分を取り出す
                const month = dateTime.getMonth() + 1;
                const date = dateTime.getDate();
                const hours = dateTime.getHours();
                //String＝数字を文字列に変換　padStart＝（何文字にするか、足す数）
                const min = String(dateTime.getMinutes()).padStart(2, '0');
                //Math.round=四捨五入　main=温度情報の箱.temp=気温（箱内には、最高気温とかも）
                const temperature = Math.round(forecast.main.temp);
                //description=天気の情報（晴れ、曇り、雨）
                const description = forecast.weather[0].description;
                const iconPath = `images/${forecast.weather[0].icon}.svg`;

                // 現在の天気とそれ以外で出力を変える
                if (index === 0) {
                    //現在の天気　--------------------------------
                    const currentWeather = `
                    //1⃣画像
                <div class="icon"><img src="${iconPath}"></div>
                <div class="info">
                    <p>
                        //2⃣天気情報
                        <span class="description">現在の天気：${description}</span>
                        //3⃣気温
                        <span class="temp">${temperature}</span>°C
                    </p>
                </div>`;
                    //html➡要素にhtml（上記 currentweatherを入れる）
                    $('#weather').html(currentWeather);

                    //それ以外の天気　-----------------------------
                } else {
                    const tableRow = `
                <tr>
                    //1⃣日付と時刻
                    <td class="info">
                        ${month}/${date} ${hours}:${min}
                    </td>
                    //2⃣画像
                    <td class="icon"><img src="${iconPath}"></td>
                    //3⃣天気
                    <td><span class="description">${description}</span></td>
                    //4⃣気温
                    <td><span class="temp">${temperature}°C</span></td>
                </tr>`;
                    $('#forecast').append(tableRow);
                }
            });
        })
        //$ajaxが失敗したときに実行■■■■■■■■■■■■■■■■■■■■■■■■■■■■
        .fail(function () {
            console.log('$.ajax failed!');
        })
}
