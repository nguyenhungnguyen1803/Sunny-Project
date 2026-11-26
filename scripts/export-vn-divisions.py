"""
Xuất danh sách tỉnh/thành + phường/xã SAU SÁP NHẬP (từ 1/7/2025: 34 tỉnh, 2 cấp,
không còn quận/huyện) từ package `vietnam-provinces` ra public/vn-divisions.json
cho form địa chỉ dùng làm gợi ý.

    pip install -U vietnam-provinces
    python scripts/export-vn-divisions.py

Định dạng: [[tên tỉnh, [tên phường/xã, ...]], ...], sắp theo bảng chữ cái tiếng Việt.
"""
import json
import pathlib

import vietnam_provinces as vp

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "vn-divisions.json"

import unicodedata

# Sắp theo tên chính (bỏ "Tỉnh", "Phường"...), so chữ cái trước (a ă â … đ …), dấu thanh sau.
PREFIXES = ("Thành phố ", "Tỉnh ", "Phường ", "Xã ", "Đặc khu ")
LETTERS = "aăâbcdđeêfghijklmnoôơpqrstuưvwxyz"
RANK = {" ": -1, **{c: i for i, c in enumerate(LETTERS)}}
TONES = "̣̀̉̃́"  # huyền hỏi ngã sắc nặng


def vi_key(name: str):
    for p in PREFIXES:
        name = name.removeprefix(p)
    letters, tones = [], []
    for ch in name.lower():
        d = unicodedata.normalize("NFD", ch)
        tone = next((t for t in d if t in TONES), "")
        base = unicodedata.normalize("NFC", "".join(c for c in d if c not in TONES))
        letters.append(RANK.get(base, 100 + ord(base[0])))
        tones.append(TONES.find(tone) + 1)
    return letters, tones


def main() -> None:
    data = json.loads(pathlib.Path(vp.NESTED_DIVISIONS_JSON_PATH).read_text(encoding="utf-8"))
    out = [
        [p["name"], sorted((w["name"] for w in p["wards"]), key=vi_key)]
        for p in sorted(data, key=lambda p: vi_key(p["name"]))
    ]
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    wards = sum(len(w) for _, w in out)
    print(f"{OUT.relative_to(ROOT)}: {len(out)} tỉnh/thành, {wards} phường/xã, {OUT.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
