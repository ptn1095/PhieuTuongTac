#!/usr/bin/env python3
"""Claude tự chấm Sản phẩm học sinh (điểm thường xuyên Tiểu học: T / H / C + nhận xét).

Đọc các lượt nộp CHƯA chấm qua link trợ lý chấm của cô (sp_cham_ds), mở từng file,
chấm theo tiêu chí bên dưới rồi ghi kết quả bằng sp_cham_ghi (máy chủ không cho đè bài cô đã chấm).

  python3 tools/cham_sanpham.py <mã link>            # chấm và ghi
  python3 tools/cham_sanpham.py <mã link> --thu      # chỉ in kết quả, không ghi

<mã link> là phần sau "?cham=" trong link 🔗 Link cho Claude (không lưu vào kho).
Chấm được: Scratch (.sb3), Word (.docx). Excel, PDF, Canva để cô tự chấm.
"""
import io, json, re, sys, urllib.parse, urllib.request, zipfile, collections

URL = 'https://nzaubqoggwznmglmxgtq.supabase.co'
KEY = 'sb_publishable_d8CagAcoUSCyAlfieU4j0A_LLR9wEmK'   # khoá công khai (giống classlive/cauhinh.js)


def rpc(ten, du):
    r = urllib.request.Request(URL + '/rest/v1/rpc/' + ten, data=json.dumps(du).encode(),
                               headers={'apikey': KEY, 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=60))


def tai(path):
    u = URL + '/storage/v1/object/public/sanpham/' + '/'.join(urllib.parse.quote(p) for p in path.split('/'))
    return urllib.request.urlopen(u, timeout=120).read()


def ten_goi(ten):
    return ten.strip().split(' ')[-1] if ten else 'em'


# ---------------- Scratch ----------------
def cham_scratch(data, ten):
    pj = json.loads(zipfile.ZipFile(io.BytesIO(data)).read('project.json'))
    tg = pj['targets']
    nv = [t for t in tg if not t.get('isStage')]
    san = next((t for t in tg if t.get('isStage')), {'costumes': [], 'blocks': {}})
    kh = [b for t in tg for b in t['blocks'].values() if isinstance(b, dict) and not b.get('shadow')]
    ops = collections.Counter(b['opcode'] for b in kh)
    mu = lambda *p: sum(v for k, v in ops.items() if k.startswith(p))
    mo_dau = [b for b in kh if b.get('topLevel') and (b['opcode'].startswith('event_when') or b['opcode'] == 'control_start_as_clone')]
    # chỉ đếm khối nằm trong chương trình (có khối bắt đầu), bỏ khối rời
    so_khoi = sum(1 for b in kh if not b['opcode'].endswith('_menu'))
    nhom = {k.split('_')[0] for k in ops if k.split('_')[0] in ('motion', 'looks', 'sound', 'control', 'event', 'pen', 'sensing', 'operator', 'data', 'music')}
    loai_sk = {b['opcode'] for b in mo_dau}
    lap = mu('control_forever', 'control_repeat')
    noi = mu('looks_say', 'looks_think')
    am = mu('sound_play', 'music_')
    di = mu('motion_move', 'motion_glide', 'motion_goto', 'motion_turn', 'motion_change', 'motion_pointin', 'motion_ifonedge')
    doi = mu('looks_nextcostume', 'looks_switchcostume', 'looks_change', 'looks_set', 'looks_show', 'looks_hide')
    nen = any(c.get('name', '').lower() not in ('backdrop1', 'phông nền1', 'nền1') for c in san.get('costumes', [])) or mu('looks_switchbackdrop', 'looks_nextbackdrop')

    chay = len(mo_dau) >= 1 and so_khoi >= 4
    diem = sum([len(nv) >= 2, len(nv) >= 3, len(mo_dau) >= 2, len(mo_dau) >= 3, so_khoi >= 10, so_khoi >= 20,
                len(nhom) >= 3, len(nhom) >= 4, bool(lap), bool(noi), bool(am), bool(di), bool(doi), bool(nen), len(loai_sk) >= 2])
    muc = 'C' if not chay else 'T' if diem >= 10 else 'H'

    khen = []
    if len(nv) >= 2: khen.append(f'có {len(nv)} nhân vật')
    if nen: khen.append('chọn phông nền đẹp')
    if noi: khen.append('nhân vật biết nói chuyện')
    if di: khen.append('nhân vật chuyển động')
    if doi: khen.append('đổi trang phục, hiệu ứng sinh động')
    if am: khen.append('có âm thanh')
    if lap: khen.append('biết dùng vòng lặp')
    if len(loai_sk) >= 2: khen.append('dùng nhiều kiểu sự kiện')
    goi = []
    if not am: goi.append('thêm âm thanh')
    if 'event_whenthisspriteclicked' not in loai_sk and 'event_whenkeypressed' not in loai_sk: goi.append('cho nhân vật phản ứng khi bấm chuột hoặc phím')
    if not lap: goi.append('dùng khối lặp để nhân vật hoạt động liên tục')
    if len(nv) < 2: goi.append('thêm nhân vật để câu chuyện phong phú hơn')
    if not noi: goi.append('cho nhân vật nói chuyện')
    g = ten_goi(ten)
    if muc == 'C' and so_khoi == 0:
        nx = f'Bài của {g} chưa có khối lệnh nào, có thể em lưu nhầm file. Em kiểm tra lại rồi nộp lại cho cô nhé.'
    elif muc == 'C':
        nx = f'{g} đã có ý tưởng nhưng chương trình chưa chạy được: em cần lắp khối bắt đầu (lá cờ xanh) và thêm các lệnh cho nhân vật nhé.'
    else:
        dau = 'Sản phẩm rất sáng tạo' if muc == 'T' else 'Em hoàn thành sản phẩm'
        nx = f'{dau}: {", ".join(khen[:4]) or "chương trình chạy được"}.'
        if goi: nx += f' Lần sau em thử {goi[0]} nhé!' if muc == 'T' else f' Em hãy {" và ".join(goi[:2])} để sản phẩm hay hơn.'
    chi = dict(nv=len(nv), kich_ban=len(mo_dau), khoi=so_khoi, nhom=len(nhom), diem=diem)
    return muc, nx, chi


# ---------------- Word ----------------
def cham_word(data, ten):
    z = zipfile.ZipFile(io.BytesIO(data))
    xml = z.read('word/document.xml').decode('utf8', 'ignore')
    chu = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', re.sub(r'</w:p>', '\n', xml))).strip()
    anh = sum(1 for n in z.namelist() if n.startswith('word/media/'))
    kieu = {
        'chữ đậm': bool(re.search(r'<w:b(?:\s|/>)(?![^>]*w:val="(?:0|false)")', xml)),
        'chữ nghiêng': bool(re.search(r'<w:i(?:\s|/>)(?![^>]*w:val="(?:0|false)")', xml)),
        'gạch chân': bool(re.search(r'<w:u w:val="(?!none)', xml)),
        'màu chữ': bool(re.search(r'<w:color w:val="(?!000000|auto)', xml)),
        'cỡ chữ': len(set(re.findall(r'<w:sz w:val="(\d+)"', xml))) >= 2,
        'phông chữ': bool(re.search(r'w:ascii="', xml)),
        'tô nền': bool(re.search(r'<w:(highlight|shd)\b', xml)),
        'căn lề': bool(re.search(r'<w:jc w:val="(center|right|both)"', xml)),
    }
    co = [k for k, v in kieu.items() if v]
    du_chu = len(chu) >= 150
    muc = 'C' if len(chu) < 60 or len(co) < 1 else 'T' if du_chu and len(co) >= 4 else 'H'
    thieu = [k for k in ('chữ đậm', 'chữ nghiêng', 'màu chữ', 'cỡ chữ', 'căn lề') if not kieu[k]]
    g = ten_goi(ten)
    if muc == 'C':
        nx = f'{g} cần gõ đủ nội dung và định dạng thêm (chữ đậm, nghiêng, màu, cỡ chữ) cho văn bản nhé.'
    else:
        nx = ('Văn bản trình bày đẹp' if muc == 'T' else 'Em đã định dạng văn bản') + f': {", ".join(co[:5])}' + (', có chèn ảnh' if anh else '') + '.'
        if thieu: nx += f' Em thử thêm {", ".join(thieu[:2])} nhé!'
    return muc, nx, dict(kieu=len(co), chu=len(chu), anh=anh)


CHAM = {'scratch': cham_scratch, 'word': cham_word}


def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    ma, thu = sys.argv[1], '--thu' in sys.argv
    d = rpc('sp_cham_ds', {'p_t': ma})
    if not d: sys.exit('Link chấm đã tắt hoặc sai.')
    ten_bai = {g['id']: g['ten'] for g in (d.get('bai_giao') or [])}
    nhom = collections.OrderedDict()
    for b in d['bai']:
        if b.get('muc'): continue
        nhom.setdefault(b['nhom'], []).append(b)
    kq, bo = [], collections.Counter()
    for n, ds in nhom.items():
        b = next((x for x in ds if x['loai'] in CHAM and x.get('path') and x['path'].lower().endswith(('.sb3', '.docx'))), None)
        if not b: bo[ds[0]['loai']] += 1; continue
        try: muc, nx, chi = CHAM[b['loai']](tai(b['path']), b['ten'])
        except Exception as e:
            muc, nx, chi = 'C', f'File của {ten_goi(b["ten"])} bị lỗi, cô chưa mở được. Em lưu lại file rồi nộp lại nhé.', {'loi': str(e)[:80]}
        if not thu: rpc('sp_cham_ghi', {'p_t': ma, 'p_id': b['id'], 'p_muc': muc, 'p_nx': nx})
        kq.append(dict(lop=b['lop'], ten=b['ten'], bai=ten_bai.get(b['bai_id'], ''), loai=b['loai'], muc=muc, nhan_xet=nx, chi_tiet=chi))
        print(f"{b['lop']}\t{muc}\t{b['ten']}\t{nx}\t{chi}", flush=True)
    dem = collections.Counter((k['bai'], k['muc']) for k in kq)
    print('\nTÓM TẮT:', json.dumps({'da_cham': len(kq), 'theo_bai': {f'{a} | {m}': v for (a, m), v in sorted(dem.items())},
                                    'de_co_tu_cham': dict(bo)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
