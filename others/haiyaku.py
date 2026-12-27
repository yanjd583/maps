import sys
import random

#分配する人数
print('内容を分ける人数を入力してください')
a0 = input()
a = int(a0)

#分配する人と内容
print('分配先の名前を入力してください(敬称略)')
x = 0
name = []
while x < a:
    person = input()
    name.append(person)
    x += 1
    print(name)
    
print('分配する内容を入力してください')
x = 0
tasks = []
while x < a:
    works = input()
    tasks.append(works)
    x += 1
    print(tasks)

#5回乱数生成
ransuire = []
x = 0
while x < a:
    y = 0
    ransu = 0.0
    #乱数を5回生成し総和をとる
    while y < 5:
        ransu += random.random()
        y += 1
        #print(ransu)

    #生成した乱数の平均
    ransu = ransu / 5
    #print(ransu)
    ransuire.append(ransu)
    x += 1
#print(ransuire)


#乱数の降順に名前も並べ替え
sign = 1
while sign != 0:
    x = 0
    sign = 0
    while x < a-1:
        if ransuire[x] < ransuire[x+1]:
            kari = ransuire[x]
            ransuire[x] = ransuire[x+1]
            ransuire[x+1] = kari

            toriaezu = name[x]
            name[x] = name[x+1]
            name[x+1] = toriaezu

            sign +=1 
            #print(name)
            #print(ransuire)
        x += 1
        #print(ransuire)
        #print(sign)

x = 0
while x < a:
    print(name[x] + 'さんは' + tasks[x] + 'の仕事になりました')
    x += 1

