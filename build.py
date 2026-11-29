# グリッドグリモワール：template.html に engine.js と画像の一覧を入れて index.html を作る
# 使い方: python build.py
#   img/ にある png のファイル名（拡張子なし）が、絵のある札・悪魔・背景として扱われる
import datetime
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    with open(os.path.join(HERE, 'template.html'), encoding='utf-8') as f:
        html = f.read()
    with open(os.path.join(HERE, 'engine.js'), encoding='utf-8') as f:
        engine = f.read()
    img_dir = os.path.join(HERE, 'img')
    art = sorted(os.path.splitext(n)[0] for n in os.listdir(img_dir) if n.lower().endswith('.png')) if os.path.isdir(img_dir) else []
    if '/*__ENGINE__*/' not in html or '/*__ART__*/' not in html:
        raise SystemExit('template.html に /*__ENGINE__*/ か /*__ART__*/ がありません')
    html = html.replace('/*__ENGINE__*/', engine.rstrip() + '\n')
    html = html.replace('/*__ART__*/', json.dumps(art, ensure_ascii=False))
    # 結果画面に出す更新日時（日本時間）
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9)))
    html = html.replace('/*__BUILD__*/', now.strftime('%Y-%m-%d %H:%M'))
    with open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    print(f'index.html を書き出しました（絵 {len(art)} 枚）')


if __name__ == '__main__':
    main()
