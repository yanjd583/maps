while True:
    def degmile2meter(mile):
        mile = float(mile)
        return f'{mile * 1609.344 / 1000}km'

    def mile2meter(mile):
        mile = value.split('.')
        mile = [int(i) for i in mile]
        return f'{mile[0] * 1609.344/1000 + mile[1] * 20.1168/1000 + mile[2] * 0.201168 / 1000}km'

    def meter2mile(meter):
        meter = float(meter)
        mile = meter / 1609.344
        ch = (mile - int(mile)) * 80
        li = (ch - int(ch)) * 100
        return f'{int(mile)}M{int(ch)}C{int(li)}L'

    def meter2degmile(meter):
        meter = float(meter)
        mile = meter / 1609.344
        return f'{mile}Mi'
    
    #変換する方向
    print('mile→kilometer:1, kilometer→mile:2')
    change = int(input())

    if change == 1:
        print('mileは小数点形式ですか？(はい:0, いいえ:1)')
        change = int(input())

    if change > 2 or change < 0:
        print('入力が不正です')
        exit()
    
    while True:
        if change == 1:
            print('変換する値を入力してください(5M 4C 3L → 5.4.3)')
        else:
            print('変換する値を入力してください')
        value = input()

        if value == '':
            break

        if change == 0:
            #mile→kilometer
            meter = degmile2meter(value)
            print(meter)
            value = float(value)
            mile = value // 1
            chain = value % 1 * 100
            link = chain % 1 * 100
            value = f'{int(mile)}.{int(chain)}.{int(link)}'
            print(f'記録がmilechain形式だった場合: {mile2meter(value)}')
        elif change == 1:
            meter = mile2meter(value)
            print(meter)
            mile = value.split('.')
            mile = [int(i) for i in mile]
            value = mile[0] + mile[1] / 100 + mile[2] / 10000
            print(f'記録が小数点形式だった場合: {degmile2meter(value)}')
        elif change == 2:
            value = float(value)*1000
            #meter→kilometer
            mile = meter2mile(value)
            mile2 = meter2degmile(value)
            print(mile)
            print(mile2)

