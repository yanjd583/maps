from datetime import datetime, timezone, timedelta
import ephem
import time as jikan
import sys
import csv
from zoneinfo import ZoneInfo
scale = 1  # 秒単位での更新間隔を設定

# CSVファイルから地点情報を読み込む
points = {}
with open('time.csv', 'r', encoding='utf-8') as f:
    reader = csv.reader(f)
    for row in reader:
        if len(row) >= 4:
            name = row[0].strip()
            lat = row[1].strip()
            lon = row[2].strip()
            ele = row[3].strip()
            tz = row[4].strip()
            country = row[5].strip()
            points[name] = (lat, lon, ele, tz, country)

print("地点名を入力してください")
location_name = input().strip()

if location_name == "":
    location_name = "東京"
elif location_name not in points:
    print("指定された地点は見つかりません。")
    sys.exit()

print("-------------------------------------------")
while True:
    # 今日の日の出と日の入りを計算して表示
    def location():
        observer = ephem.Observer()
        observer.lat = points[location_name][0]
        observer.lon = points[location_name][1]
        observer.elevation = float(points[location_name][2])
        observer.date = datetime.now(timezone.utc)  # 現在のUTC時刻を設定
        return observer

    def keta(num):
        if num < 10:
            return f"0{num}"
        else:
            return str(num)

    observer = location()

    pointzone = ZoneInfo(points[location_name][3])
    offset =datetime.now(pointzone).utcoffset()

    def now_utc():
        return datetime.now(timezone.utc)
    
    def datetime_change(date):
        if isinstance(date, datetime):
            utc_dt = date.replace(tzinfo=timezone.utc)
        else:
            utc_dt = date.datetime().replace(tzinfo=timezone.utc)
        return utc_dt

    def display_time(date, tz):
        time = datetime_change(date).astimezone(tz)
        return f"{keta(time.hour)}:{keta(time.minute)}:{keta(time.second)}"

    def display_date(date, tz):
        day = datetime_change(date).astimezone(tz)
        time = display_time(date, tz)
        return f"{day.date()} {time}"

    print(f"　現在の世界標準時刻: {display_date(now_utc(), timezone.utc)}")
    print(f"　現在の端末内部時刻: {display_date(now_utc(), now_utc().astimezone().tzinfo)}")
    print(f"　現在の指定地域時刻: {display_date(now_utc(), pointzone)}")
    print(f"　地点名: {location_name}")
    print(f"　タイムゾーン: {points[location_name][4]}")
    print(f"　時差: {offset.total_seconds() / 3600:.1f}時間, 標高: {observer.elevation:.1f}m")
    print(f"　緯度: {observer.lat}, 経度: {observer.lon}")

    sun = ephem.Sun()
    next_sunrise = observer.next_rising(sun)
    next_sunset = observer.next_setting(sun)
    previous_sunrise = observer.previous_rising(sun)
    previous_sunset = observer.previous_setting(sun)

    zure = timedelta(minutes=30)
    previous_tasogare = datetime_change(previous_sunset) + zure
    previous_hakumei = datetime_change(previous_sunrise) - zure
    next_tasogare = datetime_change(next_sunset) + zure
    next_hakumei = datetime_change(next_sunrise) - zure

    #print(next_sunrise, next_sunset, previous_sunrise, previous_sunset)

    #print(point_next_sunrise, point_next_sunset, point_previous_sunrise, point_previous_sunset)

    noon = False
    if previous_sunset < previous_sunrise:
        noon = True
        print("　現在は昼間です。")
    else:
        noon = False
        print("　現在は夜間です。")
    print("-------------------------------------------")

    jikoku = []
    if noon == True:
        namae = ["日の入", "黄　昏", "白　明", "日の出"]
        jikoku.append(f"{display_time(previous_sunset, pointzone)}")
        jikoku.append(f"{display_time(previous_tasogare, pointzone)}")
        jikoku.append(f"{display_time(previous_hakumei, pointzone)}")
        jikoku.append(f"{display_time(previous_sunrise, pointzone)}")
        jikoku.append(f"{display_time(next_sunset, pointzone)}")
        jikoku.append(f"{display_time(next_tasogare, pointzone)}")
        jikoku.append(f"{display_time(next_hakumei, pointzone)}")
        jikoku.append(f"{display_time(next_sunrise, pointzone)}")
    else:
        namae = ["白　明", "日の出", "日の入", "黄　昏"]
        jikoku.append(f"{display_time(previous_hakumei, pointzone)}")
        jikoku.append(f"{display_time(previous_sunrise, pointzone)}")
        jikoku.append(f"{display_time(previous_sunset, pointzone)}")
        jikoku.append(f"{display_time(previous_tasogare, pointzone)}")
        jikoku.append(f"{display_time(next_hakumei, pointzone)}")
        jikoku.append(f"{display_time(next_sunrise, pointzone)}")
        jikoku.append(f"{display_time(next_sunset, pointzone)}")
        jikoku.append(f"{display_time(next_tasogare, pointzone)}")

    print(f"　　　　 　前　回　　 　次　回")
    for i in range(len(jikoku)//2):
        print(f"　{namae[i]} : {jikoku[i]}　|　{jikoku[i + (len(jikoku)//2)]} : {namae[i]}")
    print("-------------------------------------------")


    # 今日の昼夜の長さと各時刻を算出
    justtime = {}
    name_noon = ["朝五つ", "朝四つ", "昼九つ", "昼八つ", "夕七つ", "暮六つ"]
    name_night = ["宵五つ", "夜四つ", "夜九つ", "暁八つ", "暁七つ", "明六つ"]
    # 今日の昼夜の長さを算出
    ichiran = []
    if noon == True:
        hiruma = next_tasogare - previous_hakumei
        #print("今日の昼の長さ:", hiruma)
        hiru = hiruma.seconds / 6
        #print("一時:", timedelta(seconds=hiru))
        for i in range(6):
            time = previous_hakumei + timedelta(seconds=hiru * (i + 1))
            #justtime[f"{time.hour}:{time.minute}:{time.second}"] = name_noon[i]
            justtime[time] = name_noon[i]
            ichiran.append(f"{name_noon[i]} : {display_time(time, pointzone)}")
        yonaka = next_hakumei - next_tasogare
        #print("今日の夜の長さ:", yonaka)
        yoru = yonaka.seconds / 6
        #print("一時:", timedelta(seconds=yoru))
        for i in range(6):
            time = previous_tasogare + timedelta(seconds=yoru * (i + 1))
            #justtime[f"{time.hour}:{time.minute}:{time.second}"] = name_night[i]
            justtime[time] = name_night[i]
            ichiran.append(f"{display_time(time, pointzone)} : {name_night[i]}")
    else:
        yonaka = next_hakumei - previous_tasogare
        #print("今日の夜の長さ:", yonaka)
        yoru = yonaka.seconds / 6
        #print("一時:", timedelta(seconds=yoru))
        for i in range(6):
            time = previous_tasogare + timedelta(seconds=yoru * (i + 1))
            #justtime[f"{time.hour}:{time.minute}:{time.second}"] = name_night[i]
            justtime[time] = name_night[i]
            ichiran.append(f"{name_night[i]} : {display_time(time, pointzone)}")
        hiruma = next_tasogare - next_hakumei
        #print("今日の昼の長さ:", hiruma)
        hiru = hiruma.seconds / 6
        #print("一時:", timedelta(seconds=hiru))
        for i in range(6):
            time = previous_hakumei + timedelta(seconds=hiru * (i + 1))
            #justtime[f"{time.hour}:{time.minute}:{time.second}"] = name_noon[i]
            justtime[time] = name_noon[i]
            ichiran.append(f"{display_time(time, pointzone)} : {name_noon[i]}")

    for i in range(len(ichiran)//2):
        print(f"　{ichiran[i]}　|　{ichiran[i + (len(ichiran)//2)]}")
    print("-------------------------------------------")
    #print(justtime)
    #print(local_date)
    justtime_keys = list(justtime.keys())
    #print(justtime_keys)



    for i in range(6):
        if justtime_keys[i] < now_utc():
            print(f"　{display_date(justtime_keys[i], pointzone)} : {justtime[justtime_keys[i]]}")
            continue
        else:
            #print(justtime[justtime_keys[i]])
            #print(justtime_keys[i])
            nowsec = now_utc().second
            presec = nowsec
            while True:
                jikan.sleep(0.5)
                nowsec = now_utc().second
                #jisa = justtime_keys[i] - datetime_change(location().date, pointzone)
                #print(jisa)
                #if jisa < datetime.timedelta(seconds=scale + int(scale/2)):
                if justtime_keys[i] < now_utc():
                    #jikan.sleep(jisa.seconds)
                    print(f"\r　{display_date(now_utc(), pointzone)} : {justtime[justtime_keys[i]]}")
                    jikan.sleep(5)
                    break   
                elif nowsec-presec == scale or nowsec-presec == scale-60:
                    #jikan.sleep(scale-(datetime_change(location().date, pointzone).second % scale))
                    #print(f"\r{datetime_change(location().date, pointzone)}", end='')
                    print(f"\r　{display_date(now_utc(), pointzone)}", end='')
                    presec = nowsec



