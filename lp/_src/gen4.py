#!/usr/bin/env python3
"""広告用4LPを pharma リポジトリの /lp/<slug>/ に出力する。python3 gen4.py <repo>"""
import os, sys, re, shutil, html
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/pharma"
src = open(os.path.join(HERE, "gen.py"), encoding="utf-8").read()
src = src[:src.rindex("\nbuild()")]
ns = {"__file__": os.path.join(HERE, "gen.py")}
exec(src, ns)
P, A8, A8IMP, ASOF = ns["P"], ns["A8"], ns["A8IMP"], ns["ASOF"]
SHOT, FLOW, NOTFOR, FACT = ns["SHOT"], ns["FLOW"], ns["NOTFOR"], ns["FACT"]
SHOT = SHOT.replace('src="assets/site-farma.webp"', 'src="/compare/assets/site-farma.webp"')
CHARS = ns["CHARS"].replace('src="assets/', 'src="/assets/')

def secs(k):
    b = P[k][2]
    for s in (ns["SHOT"], FLOW, NOTFOR):
        b = b.replace(s, "")
    b = re.sub(r'\{?<div class="cta"><a [^>]*data-cta="p\d_final".*?</div>', "", b, flags=re.S)
    parts = b.split("<h2>")
    return [parts[0]] + ["<h2>" + p for p in parts[1:]]

def cta(label, pos, sub="登録・相談は無料／応募は求人を見てから決められます"):
    return ns["cta"](label, pos, sub)

def fix(html_, slug):
    # data-cta を LP 名つきに、ファーストビューのキャラと画像のパスを直す
    html_ = re.sub(r'data-cta="p\d_', f'data-cta="{slug}_', html_)
    return html_.replace(ns["CHARS"], CHARS)

TRACK = '<script src="/assets/tracking.js" defer></script>'

def page(slug, title, kw, desc, body, extra_js=""):
    return f'''<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="robots" content="noindex">
<!-- 広告用LP（{slug}）想定KW: {kw} -->
<link rel="stylesheet" href="/lp/lp.css">{TRACK}</head><body data-lp="{slug}">
<div class="pr">本ページはプロモーション（アフィリエイト広告）を含みます</div>
<header class="site">薬剤師キャリア相談室</header>
<main>{body}</main>
<div class="sticky"><a href="{A8}" rel="sponsored nofollow noopener" target="_blank" data-cta="{slug}_sticky">ファルマスタッフに無料で相談する</a></div>
<footer>運営：薬剤師キャリア相談室（薬キャリマン編集部）。掲載情報は{ASOF}時点の公式サイト等にもとづきます。求人の条件や給与は求人ごとに異なり、転職の結果を保証するものではありません。<img src="{A8IMP}" width="1" height="1" alt="" style="border:0"></footer>
{extra_js}</body></html>'''

TAIL = lambda slug, label: SHOT + FLOW + NOTFOR + cta(label, f"{slug}_final")

LPS = {}

# a1 休み・条件（ファルマ特化）
p5, p1, p3 = secs("p5"), secs("p1"), secs("p3")
LPS["kyujitsu"] = ("薬剤師の求人で「土日休み・年間休日120日」を外さない探し方",
 "薬剤師 求人 土日休み / 薬剤師 年間休日120日 / 薬剤師 残業なし 求人",
 "年間休日120日でも休めるとは限りません。求人票でズレやすい4つと、担当者に渡すチェックリスト。",
 p5[0] + p5[1] + p5[2]
 + p1[4].replace("<h2>改定後に見るべき5つのポイント</h2>", "<h2>休みやすさは「職場の体力」で決まります</h2>\n<p>2026年6月の調剤報酬改定で、薬局は「立地」より「機能」で評価されるようになりました。加算が取れない店は人を増やしにくく、結局休みにもしわ寄せが来ます。休みを優先するなら、次の5つも一緒に聞いておくと安心です。</p>")
 + p3[1] + p5[3] + TAIL("kyujitsu", "休みを優先した求人を、無料で紹介してもらう"))

# a2 迷い・相談（ファルマ特化）
p4, p2 = secs("p4"), secs("p2")
LPS["mayoi"] = ("転職するか迷っている薬剤師へ｜「転職しない相談」から始めていい",
 "薬剤師 転職 迷う / 薬剤師 転職 相談 / 薬剤師 辞めたい",
 "辞めると決める前に、外の条件を知っておく。ファルマスタッフの「転職しない相談会」と、派遣・正社員の比べ方。",
 p4[0] + p4[1] + p4[2] + p4[3] + p2[1].replace("<h2>先に結論：こう分かれます</h2>", "<h2>動くなら、派遣と正社員どちらが合うか</h2>")
 + p3[1] + p3[2] + p4[4] + TAIL("mayoi", "迷っている今のうちに、無料で相談する"))

def build(repo):
    out = os.path.join(repo, "lp")
    os.makedirs(out, exist_ok=True)
    shutil.copy(os.path.join(HERE, "lab.css"), os.path.join(out, "lp.css"))
    shutil.copy(os.path.join(HERE, "svc.js"), os.path.join(out, "svc.js"))
    for slug, (t, kw, d, b) in LPS.items():
        os.makedirs(os.path.join(out, slug), exist_ok=True)
        open(os.path.join(out, slug, "index.html"), "w", encoding="utf-8").write(page(slug, t, kw, d, fix(b, slug)))
    # 比較型（b1, b2）は lab の s1/s2 をもとに組み立てる
    for slug, srcf, kw, d, add in [
        ("shindan", "s1.html", "薬剤師 転職サイト おすすめ / 薬剤師 転職サイト 比較 / 選び方",
         "3つの質問に答えるだけで、合いそうな薬剤師の転職サイトを3社表示します。", p1[1].replace("<h2>何が変わったのか、3行で</h2>", "<h2>2026年の改定で、職場選びの基準が変わりました</h2>") + re.sub(r'<div class="cta">.*?</div>', '', p1[4], flags=re.S)),
        ("hatarakikata", "s2.html", "薬剤師 パート 求人 / 薬剤師 派遣 求人 / 薬剤師 パート 転職サイト",
         "パート・正社員・派遣で、使いやすい薬剤師の転職サイトは違います。働き方別に5社を比較。", p2[1])]:
        os.makedirs(os.path.join(out, slug), exist_ok=True)
        s = open(os.path.join(HERE, "dist", srcf), encoding="utf-8").read()
        title = re.search(r"<title>(.*?)</title>", s).group(1)
        body = s[s.index("<main>") + 6: s.index("</main>")]
        js = s[s.index('<script src="svc.js">'): s.index("</body>")].replace('src="svc.js"', 'src="/lp/svc.js"')
        body = body.replace('<h2>なぜ「働き方」から選ぶのか</h2>', add + '<h2>なぜ「働き方」から選ぶのか</h2>') if slug == "shindan" else body.replace('<h2>働き方を選ぶときの注意</h2>', add.replace("<h2>先に結論：こう分かれます</h2>", "<h2>派遣と正社員、どちらが合う？</h2>") + '<h2>働き方を選ぶときの注意</h2>')
        body = re.sub(r'data-cta="p\d_', f'data-cta="{slug}_', body)
        html_ = page(slug, title, kw, d, body, js)
        html_ = html_.replace("掲載5社はすべて広告提携先です", "").replace(
            '本ページはプロモーション（アフィリエイト広告）を含みます</div>',
            '本ページはプロモーション（アフィリエイト広告）を含みます。掲載5社はすべて広告提携先です</div>')
        # 比較LPの追従ボタンは診断・比較へ戻す
        html_ = re.sub(r'<div class="sticky">.*?</div>', '<div class="sticky"><a href="#top">条件を選び直す</a></div>', html_, flags=re.S)
        html_ = html_.replace("<main>", '<main id="top">')
        html_ = html_.replace("</main>", '<p class="note">掲載順・診断結果は、各社の公式案内をもとに編集部が決めたもので、第三者の評価ではありません。広告提携が掲載に関係します。求人の有無や条件は地域・時期で変わります。</p></main>')
        open(os.path.join(out, slug, "index.html"), "w", encoding="utf-8").write(
            html_.replace(f"{ASOF}時点の公式サイト等", "2026年11〜12月時点の各社公式サイト等"))
    print("built", os.listdir(out))

build(REPO)
