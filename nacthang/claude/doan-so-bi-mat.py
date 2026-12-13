# Nấc 5: vòng lặp while, số ngẫu nhiên
import random

bi_mat = random.randint(1, 100)
so_lan = 0
print("Máy đã nghĩ một số từ 1 đến 100. Em đoán thử nhé!")
while True:
    doan = int(input("Em đoán: "))
    so_lan = so_lan + 1
    if doan < bi_mat:
        print("Lớn hơn nữa ⬆")
    elif doan > bi_mat:
        print("Nhỏ hơn chút ⬇")
    else:
        print("Đúng rồi! Em đoán", so_lan, "lần 🎉")
        break
