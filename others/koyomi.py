import datetime as dt

# リリウス暦の開始日の前日
Lilian = dt.datetime(1582, 10, 14)

# datatime型のデータを「YYYY年MM月DD日」の形式に
def ymd(datedata):
    year = datedata.year
    month = datedata.month
    day = datedata.day
    return f"{year:04d}年{month:02d}月{day:02d}日"

# 「YYYY-MM-DD」のデータをdatetime型に
def dtkata(datedata, comma):
    datedata = datedata.split(comma)
    date = dt.datetime(int(datedata[0]), int(datedata[1]), int(datedata[2]))
    return date

# 換算元の日付を取得
print('日付を入力してください(例:2024-01-01)')
datedata = input()
datedata = dtkata(datedata, '-')

# リリウス暦の数値を算出
dates = datedata - Lilian
dates = dates.days

print('日付の差を入力してください(例:100)')
delta = int(input())

date = Lilian + dt.timedelta(days=dates) + dt.timedelta(days=delta)

print(f"{ymd(date)}")
print(f"{ymd(Lilian + dt.timedelta(days=delta))}")