// 日本史購買力DB データファイル
// 全数値に source（出典ID）を保持する。出典のない数値は収録しない。
// 推定・仮置きの現代価格には provisional: true を付け、画面でもその旨を表示する。
const MONEY_DATA = {
  meta: {
    title: "両・文・匁 ― 日本史購買力データベース",
    coverage: "江戸時代（主に18世紀〜19世紀前半）を中心に、明治への橋渡し（新貨条例）まで",
    note: "価格は「ある時点・ある場所」の事例です。時期・場所で大きく変わります。"
  },

  sources: [
    { id: "S1", label: "日本銀行金融研究所貨幣博物館「江戸時代の1両は今のいくら？ ―昔のお金の現在価値―」", url: "https://www.imes.boj.or.jp/cm/history/edojidaino1ryowa/" },
    { id: "S2", label: "日本銀行金融研究所貨幣博物館「お金の歴史に関するFAQ」", url: "http://www.imes.boj.or.jp/cm/history/historyfaq/answer.html" },
    { id: "S3", label: "日本銀行金融研究所貨幣博物館『貨幣博物館常設展示図録』", url: "https://www.imes.boj.or.jp/cm/collection/tenjizuroku/mod/webP40_51EarlyModernTimes02.pdf" },
    { id: "S4", label: "『日本貨幣カタログ』（日本貨幣商協同組合）の規定量目・品位（山梨中銀金融資料館 資料による転載）", url: "http://1kokai.kf1-tk.jp/20130526rekisi/tyugin_d.pdf" },
    { id: "S5", label: "造幣局 造幣博物館 特別展 展示品一覧（所蔵品の実測値）", url: "https://www.mint.go.jp/media/2024/10/20241001_Special-Exhibition_Exhibit-List_revised_ver2.pdf" },
    { id: "S6", label: "四日市市立博物館 展示ガイド「貨幣の重さ」", url: "http://guidance.city.yokkaichi.mie.jp/hakubutsukan/en/3478.html" },
    { id: "S7", label: "国土交通省「公共工事設計労務単価」東京都・大工 30,400円/日（令和7年3月適用、府中市公表資料で確認）", url: "https://www.city.fuchu.tokyo.jp/gyosei/kekaku/singikyogi/gyosei/koukeiyakushingi/koukeiyaku8-2.files/02-03.pdf" },
    { id: "S8", label: "総務省統計局「小売物価統計調査」うるち米（単一原料米・コシヒカリ以外）5kg 東京都区部 2025年平均 4,768円", url: "https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&cycle=1&year=20250&month=24101212&kikan=00200&toukei=00200571&tstat=000000680001&result_back=1&result_page=1&tclass1val=0&stat_infid=000040390901" },
    { id: "S9", label: "早稲田大学WINPECワーキングペーパー（新貨条例で1両=1円。日本銀行金融研究所貨幣博物館『貨幣博物館常設展示図録』2017を引用）", url: "https://www.waseda.jp/fpse/winpec/assets/uploads/2024/09/79722f0b1f96cf0dc263031c165403e4.pdf" }
  ],

  // 三貨の公定相場（幕府が定めた交換比率。実際の相場は日々変動した）
  rates: [
    { from_year: 1609, label: "江戸初期（1609年〜）", ryo_to_silver_momme: 50, ryo_to_mon: 4000, source: "S1" },
    { from_year: 1700, label: "中期（1700年〜）", ryo_to_silver_momme: 60, ryo_to_mon: 4000, source: "S1" },
    { from_year: 1842, label: "後期（1842年〜）", ryo_to_silver_momme: 60, ryo_to_mon: 6500, source: "S1" }
  ],

  // 時期別：1両で買えた米の量（kg）
  rice_kg_per_ryo: [
    { period: "edo_early", label: "江戸初期", kg: 350, kg_note: "約350kg", source: "S2" },
    { period: "edo_midlate", label: "江戸中〜後期", kg: 150, kg_note: "約150kg（米1石≒1両）", source: "S2" },
    { period: "edo_end", label: "幕末（慶応3年・1867年頃）", kg: 22.5, kg_note: "約15〜30kg", source: "S2" }
  ],

  // 賃金の事例
  wages: [
    { item: "大工の雇い賃", amount: "1両で大工23人分（1日）", detail: "18世紀後半の事例。1両 = 大工23人日として換算に使用", source: "S1", person_days_per_ryo: 23 },
    { item: "料理人の日給", amount: "1日 300文", detail: "1822年（静岡県史）", source: "S1" },
    { item: "町方奉公人の年給", amount: "男性 年2両／女性 年1両", detail: "1819年（平塚市史）", source: "S1" },
    { item: "武家奉公人（下女）の年給", amount: "年 2〜3両", detail: "1816年（『世事見聞録』）", source: "S1" }
  ],

  // 品目別価格（単位は文）。主に19世紀前半・関東農村／武蔵国の事例
  prices: [
    { item: "そば", unit: "1杯", price_mon: 16, period: "江戸中〜後期", region: "江戸", source_doc: "貨幣博物館資料", source: "S1", calculator_key: "soba" },
    { item: "団子", unit: "1本（四つ刺し）", price_mon: 4, period: "19世紀前半", region: "武蔵国", source_doc: "貨幣博物館資料", source: "S1" },
    { item: "饅頭", unit: "1個", price_mon: 3, period: "19世紀前半", region: "武蔵国", source_doc: "貨幣博物館資料", source: "S1" },
    { item: "豆腐", unit: "1丁", price_mon: 24, period: "1816年", region: "関東農村", source_doc: "林家文書", source: "S1" },
    { item: "卵", unit: "1個", price_mon: 7, period: "1816年", region: "関東農村", source_doc: "林家文書", source: "S1" },
    { item: "油揚げ", unit: "1枚", price_mon: 4, period: "1814年ほか", region: "関東農村", source_doc: "山崎家文書ほか", source: "S1" },
    { item: "傘", unit: "1本", price_mon: 250, period: "19世紀前半", region: "武蔵国", source_doc: "貨幣博物館資料", source: "S1" },
    { item: "日傘", unit: "1本", price_mon: 188, period: "19世紀前半", region: "関東農村", source_doc: "貨幣博物館資料", source: "S1" },
    { item: "長いも", unit: "1本", price_mon: 108, period: "1830年", region: "袖ヶ浦", source_doc: "袖ヶ浦の史料", source: "S1" },
    { item: "蓮根", unit: "1本", price_mon: 78, period: "1829年", region: "袖ヶ浦", source_doc: "袖ヶ浦の史料", source: "S1" },
    { item: "椎茸", unit: "10個", price_mon: 45, period: "1830年", region: "袖ヶ浦", source_doc: "袖ヶ浦の史料", source: "S1" },
    { item: "鰹節", unit: "1本", price_mon: 124, period: "1831年", region: "袖ヶ浦", source_doc: "袖ヶ浦の史料", source: "S1" },
    { item: "ゆず", unit: "1個", price_mon: 16, period: "1835年", region: "関東農村", source_doc: "山崎家文書", source: "S1" },
    { item: "柿", unit: "1個", price_mon: 6, period: "1831年", region: "関東農村", source_doc: "山崎家文書", source: "S1" },
    { item: "こんにゃく", unit: "1丁", price_mon: 8, period: "1831年", region: "関東農村", source_doc: "山崎家文書", source: "S1" },
    { item: "酒", unit: "1升", price_mon: 200, period: "1835年", region: "埼玉・野中", source_doc: "野中の史料", source: "S1" },
    { item: "醤油", unit: "1升", price_mon: 83, period: "1814年", region: "関東農村", source_doc: "山崎家文書", source: "S1" },
    { item: "酢", unit: "1升", price_mon: 124, period: "1835年", region: "関東農村", source_doc: "山崎家文書", source: "S1" },
    { item: "ろうそく", unit: "60本", price_mon: 100, period: "19世紀前半", region: "関東農村", source_doc: "貨幣博物館資料", source: "S1" },
    { item: "鮭", unit: "1本", price_mon: 250, period: "19世紀前半", region: "関東農村", source_doc: "貨幣博物館資料", source: "S1" }
  ],

  // 貨幣スペック（実寸・重量・品位）
  coins: [
    // 金貨（小判・大判）
    { name: "慶長小判", kind: "金貨", denom: "1両", start_year: 1601, weight_g: 17.73, fineness_pct: 85.7, main_metal: "金", note: "最初の小判。品位は最も高い部類", source: "S4" },
    { name: "元禄小判", kind: "金貨", denom: "1両", start_year: 1695, weight_g: 17.81, fineness_pct: 56.4, main_metal: "金", note: "元禄の改鋳で品位が大きく下がった", source: "S4" },
    { name: "宝永小判", kind: "金貨", denom: "1両", start_year: 1710, weight_g: 9.34, fineness_pct: 83.4, main_metal: "金", note: "品位は戻したが量目（重さ）が約半分に", source: "S4" },
    { name: "正徳小判", kind: "金貨", denom: "1両", start_year: 1714, weight_g: 17.72, fineness_pct: 85.7, main_metal: "金", note: "新井白石の進言で慶長の規格に復帰", source: "S4" },
    { name: "享保小判", kind: "金貨", denom: "1両", start_year: 1714, weight_g: 17.78, fineness_pct: 86.1, main_metal: "金", note: "正徳金と同規格で発行が続いた", source: "S4" },
    { name: "元文小判", kind: "金貨", denom: "1両", start_year: 1736, weight_g: 13.00, fineness_pct: 65.3, main_metal: "金", note: "元文の改鋳。以後80年以上この系統が続く", source: "S4" },
    { name: "文政小判", kind: "金貨", denom: "1両", start_year: 1819, weight_g: 13.07, fineness_pct: 55.9, main_metal: "金", note: "重さは元文並み、品位はさらに低下", source: "S4" },
    { name: "天保小判", kind: "金貨", denom: "1両", start_year: 1837, weight_g: 11.20, fineness_pct: 56.8, main_metal: "金", note: "時代劇でおなじみの小判の代表格", source: "S4" },
    { name: "安政小判", kind: "金貨", denom: "1両", start_year: 1859, weight_g: 8.97, fineness_pct: 57.0, main_metal: "金", note: "開国直後の発行。発行量は少ない", source: "S4" },
    { name: "万延小判", kind: "金貨", denom: "1両", start_year: 1860, weight_g: 3.30, fineness_pct: 57.4, main_metal: "金", note: "最後の小判。慶長の約5分の1の重さ", source: "S4" },
    { name: "慶長大判", kind: "金貨", denom: "10両", start_year: 1601, weight_g: 164.7, fineness_pct: 68, main_metal: "金", note: "造幣博物館所蔵品の実測例（縦148.2mm×横92.5mm）。恩賞・贈答用で日常には使われなかった", source: "S5" },
    // 銀貨（丁銀は秤量貨幣：重さは目安の約43匁）
    { name: "慶長丁銀", kind: "銀貨", denom: "秤量（約43匁）", start_year: 1601, weight_g: 161, fineness_pct: 80, main_metal: "銀", note: "重さで取引する秤量銀貨。重さは1枚約43匁（約161g）が目安で、ばらつきがある", source: "S3" },
    { name: "元禄丁銀", kind: "銀貨", denom: "秤量（約43匁）", start_year: 1695, weight_g: 161, fineness_pct: 64, main_metal: "銀", note: "元禄の改鋳で品位低下", source: "S3" },
    { name: "正徳丁銀", kind: "銀貨", denom: "秤量（約43匁）", start_year: 1714, weight_g: 161, fineness_pct: 80, main_metal: "銀", note: "享保丁銀とも。品位は慶長に復帰", source: "S3" },
    { name: "元文丁銀", kind: "銀貨", denom: "秤量（約43匁）", start_year: 1736, weight_g: 161, fineness_pct: 46, main_metal: "銀", note: "元文の改鋳で品位が大きく低下", source: "S3" },
    { name: "文政丁銀", kind: "銀貨", denom: "秤量（約43匁）", start_year: 1820, weight_g: 161, fineness_pct: 36, main_metal: "銀", note: "", source: "S3" },
    { name: "天保丁銀", kind: "銀貨", denom: "秤量（約43匁）", start_year: 1837, weight_g: 161, fineness_pct: 26, main_metal: "銀", note: "", source: "S3" },
    { name: "安政丁銀", kind: "銀貨", denom: "秤量（約43匁）", start_year: 1859, weight_g: 161, fineness_pct: 13, main_metal: "銀", note: "最後の丁銀。銀の含有率は慶長の約6分の1", source: "S3" },
    { name: "天保一分銀", kind: "銀貨", denom: "1分（4枚で1両）", start_year: 1837, weight_g: 8.66, fineness_pct: 99.1, main_metal: "銀", note: "両建ての計数銀貨。寸法は約26.6×16.4mm", source: "S4" },
    { name: "安政一分銀", kind: "銀貨", denom: "1分（4枚で1両）", start_year: 1859, weight_g: 8.63, fineness_pct: 87.3, main_metal: "銀", note: "天保一分銀より品位を下げて発行", source: "S4" },
    // 銭貨
    { name: "寛永通宝（一文銭）", kind: "銭貨", denom: "1文", start_year: 1636, weight_g: 3.75, fineness_pct: null, main_metal: "銅", note: "量目1匁が標準。直径は約2.4cm（造幣博物館の所蔵品実測では直径22.9〜26.0mm・量目2.95〜4.15gとばらつきがある）", source: "S6" },
    { name: "寛永通宝（四文銭）", kind: "銭貨", denom: "4文", start_year: 1768, weight_g: 5.25, fineness_pct: null, main_metal: "銅", note: "量目1匁4分。裏に波の模様がある", source: "S6" }
  ],

  // 明治への橋渡し
  meiji_bridge: [
    { text: "明治4年（1871年）の新貨条例で、従来の1両は新貨幣1円に相当すると定められた。ここから先は「円」の時代になる。", source: "S9" }
  ],

  // 現代の基準価格（計算機の初期値）。公的統計に基づくものと、仮置き（provisional）を区別する
  modern_refs: {
    rice_5kg: { value: 4768, unit_label: "円（米5kg）", label: "総務省「小売物価統計調査」2025年平均・東京都区部", source: "S8", provisional: false },
    carpenter_day: { value: 30400, unit_label: "円（大工1日）", label: "国土交通省「公共工事設計労務単価」東京都・令和7年3月適用", source: "S7", provisional: false },
    soba: { value: 600, unit_label: "円（そば1杯）", label: "仮置きの値（公的統計がないため。店によって大きく異なります）", source: null, provisional: true },
    gold_g: { value: 12000, unit_label: "円（金1g）", label: "仮置きの値（日本銀行金融研究所貨幣博物館の資料が計算例に使った水準。実際の金価格は日々変動します）", source: "S1", provisional: true }
  }
};
