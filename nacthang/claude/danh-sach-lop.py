# Nấc 6: danh sách (list) và hàm (def)
def xep_loai(diem):
    if diem >= 8:
        return "Tốt"
    elif diem >= 6.5:
        return "Khá"
    elif diem >= 5:
        return "Đạt"
    return "Chưa đạt"

lop = [("An", 8.5), ("Bình", 6.8), ("Chi", 9.2), ("Dũng", 4.5), ("Hoa", 7.0)]
print("Danh sách lớp:")
for ten, diem in lop:
    print(f"- {ten:<6} {diem:>4}  {xep_loai(diem)}")

cao_nhat = max(lop, key=lambda hs: hs[1])
print("Điểm cao nhất:", cao_nhat[0], "–", cao_nhat[1])
print("Điểm trung bình lớp:", round(sum(d for _, d in lop) / len(lop), 2))
