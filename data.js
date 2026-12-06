// 日本史購買力DB データファイル
// 全数値に source（出典ID）を保持する。出典のない数値は収録しない。
// 推定・仮置きの現代価格には provisional: true を付け、画面でもその旨を表示する。
const MONEY_DATA = {
  meta: {
    title: "両・文・匁 ― 日本史購買力データベース",
    coverage: "中世（1240〜1600年・京都畿内）の米価と賃金、江戸時代の米価の年次系列（1600〜1867年）と三井文庫の時期別価格・19世紀前半の品目価格事例を中心に、明治の賃金・価格事例と、新貨条例による「円」への接続まで",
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
    { id: "S9", label: "早稲田大学WINPECワーキングペーパー（新貨条例で1両=1円。日本銀行金融研究所貨幣博物館『貨幣博物館常設展示図録』2017を引用）", url: "https://www.waseda.jp/fpse/winpec/assets/uploads/2024/09/79722f0b1f96cf0dc263031c165403e4.pdf" },
    { id: "S10", label: "信州デジタルコモンズ（県立長野図書館）所蔵「中村家勘定帳」（1878年・長野県上水内郡柏原村の農村家計の記録）", url: "https://shinshu-dcommons.pref.nagano.lg.jp/" },
    { id: "S11", label: "『名古屋市史』（愛知県警察部『震災記録』に基づく、1891年濃尾地震直後の名古屋の物価・賃金の記録）", url: "https://ndlsearch.ndl.go.jp/books/R100000002-I000001474577" },
    { id: "S12", label: "一橋大学経済研究所「長期経済統計データベース（LTES）」第8巻『物価』第4表「品目別ウェイト，基準価格および価格指数」（大川一司ほか編『長期経済統計 第8巻 物価』東洋経済新報社）", url: "https://d-infra.ier.hit-u.ac.jp/Japanese/ltes/a000.html" },
    { id: "S13", label: "日本銀行金融研究所貨幣博物館 特別展「幕末ゴールドラッシュ ―安政の五カ国条約と金貨流出―」図録（2008年）", url: "https://www.imes.boj.or.jp/cm/exhibition/2008/mod/08toku_anseileef.pdf" },
    { id: "S14", label: "前田淳「幕末の通貨混乱の経緯とメカニズム ―裁定取引の観点からの再考―」北九州市立大学『商経論集』第59巻合併号（2025年）", url: "https://kitakyu.repo.nii.ac.jp/record/2000393/files/%28SR00591234MJ%29%E5%89%8D%E7%94%B0%E6%B7%B3.pdf" },
    { id: "S15", label: "The Royal Mint（英国王立造幣局）公式サイト：ソブリン金貨の仕様（重量7.98g・品位0.916）", url: "https://www.royalmint.com/sovereign/all/1929-George-V-Gold-Sovereign-Melbourne-AU58/" },
    { id: "S16", label: "Numista カタログ「20 Francs - Napoleon I」（N#8249）。量目・品位は1803年の貨幣法（フラン・ジェルミナル）で定められた法定規格", url: "https://en.numista.com/8249" },
    { id: "S17", label: "アメリカ合衆国「1837年貨幣法」（Coinage Act of 1837、合衆国法令集第5巻136ページ、govinfo）。10ドル金貨（イーグル）の量目258グレイン・品位900/1000を規定", url: "https://www.govinfo.gov/content/pkg/STATUTE-5/pdf/STATUTE-5-Pg136.pdf" },
    { id: "S18", label: "三条信用金庫発行「天明後米1俵価格表」（新潟市「新潟米」情報センター「米一俵価格」ページの転載表を、Wayback Machineの2008年3月6日のアーカイブで直接確認し、全58点を全文転写。先行して照合済みの7点とも全一致。転載表の出典注記には県農業会議所蔵掛軸「米一石価格」（福井県居関久男氏調べ）も併記されている。転載ページは現存せず）", url: "https://web.archive.org/web/20080306012602/https://niigatamai.info/userimg/10377/kakaku.html" },
    { id: "S19", label: "Jean-Pascal Bassino, Kyoji Fukao, Masanori Takashima, “Rice Price, Grain Wages of Carpenters, and Skill Premium in Kyoto ca. 1260-1600: A Comparison with London, Florence, Istanbul, and Cairo”, Asian Historical Economics Conference, Tsinghua University, Beijing, 19–21 May 2010（学会発表論文。京都の米価系列は東寺・矢野家文書、国立歴史民俗博物館「古代・中世都市生活史（物価）データベース」、京都大学近世物価史研究会『15〜17世紀における物価変動の研究』（1962年）の3系統を合成したもの）", url: "https://ahes.ier.hit-u.ac.jp/ahec_beijing/papers/may20_no19.pdf" },
    { id: "S20", label: "Jean-Pascal Bassino, Stephen Broadberry, Kyoji Fukao, Bishnupriya Gupta, Masanori Takashima, “Japan and the Great Divergence, 730–1874”, Explorations in Economic History 72 (2019), pp. 1–22（S19と同一データ系列の典拠と賃金クラスターを再確認した査読誌掲載版。リンク先は一橋大学CEIワーキングペーパー No. 2018-13）", url: "https://cei.ier.hit-u.ac.jp/Japanese/wp2018-13.pdf" },
    { id: "S21", label: "岩橋勝『近世日本物価史の研究―近世米価の構造と変動』大原新生社（1981）付表1「各地米価（1石あたり）」（pp.460-465）。数値はカリフォルニア大学デービス校の学術データベースGPIH（Global Price and Income History）で公開されたデジタル転記から抽出した（地域名と価格種別の注記は斎藤修の補足による）", url: "https://gpih.ucdavis.edu/files/Japan_rice_P_1620-1867.xls" },
    { id: "S22", label: "三井文庫編『近世後期における主要物価の動態』東京大学出版会（1989）第6表（京都）・第7表（江戸）・第8表（大坂）―三井家の各店が記録した小売価格と日雇賃（春・秋の平均、銀匁建て）。数値はBassino & Ma (2005) の付属データとしてGPIHで公開されたデジタル転記（作成：Jean-Pascal Bassino）から抽出した", url: "https://gpih.ucdavis.edu/files/Japan_1710-1871.xls" },
    { id: "S23", label: "Kimura, Masahiro (1987) La Revolución de los precios en la cuenca del Pacífico, 1600-1650, Universidad Nacional Autónoma de México（大坂の米価の年次系列）。数値はGPIHで公開されたデジタル転記（作成：David Jacks）から抽出した", url: "https://gpih.ucdavis.edu/files/Osaka_1600-1650.xls" },
    { id: "S24", label: "Numista カタログ「天保通宝（100 Mon \"Tenpōtsūhō\"）」（N#11614）。量目・寸法・素材構成はカタログ値で、規定量目5匁5分（約20.6g）・規定品位（銅78%・鉛12%・錫10%）に基づく。典拠として Hartill『Early Japanese Coins』（2011）等を参照", url: "https://en.numista.com/11614" }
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
    { name: "寛永通宝（四文銭）", kind: "銭貨", denom: "4文", start_year: 1768, weight_g: 5.25, fineness_pct: null, main_metal: "銅", note: "量目1匁4分。裏に波の模様がある", source: "S6" },
    { name: "天保通宝（当百銭）", kind: "銭貨", denom: "100文", start_year: 1835, weight_g: 20.6, fineness_pct: null, main_metal: "銅", note: "規定量目5匁5分（約20.6g）、規定品位は銅78%・鉛12%・錫10%。楕円形で縦約49mm×横約32mm、裏面に「當百」。額面（100文）どおりには通用せず、それ以下で使われた", source: "S24" }
  ],

  // 明治への橋渡し
  meiji_bridge: [
    { text: "明治4年（1871年）の新貨条例で、従来の1両は新貨幣1円に相当すると定められた。ここから先は「円」の時代になる。", source: "S9" },
    { text: "注意：この「1両＝1円」は、1871年（明治4年5月10日、太政官布告第267号）の新貨条例が定めた法令上の等価（純金1.5g＝1円）であり、市場の相場ではありません。当時は政府紙幣や藩札も並行して流通しており、単位の切替はあくまで法令上の換算です。実際の購買力のつながりは、明治の価格・賃金の事例（物価・賃金・相場のページ）でご覧ください。", source: "S9" }
  ],

  // 明治の賃金事例：1878年・長野県上水内郡柏原村、中村家勘定帳（単一の農村家計の記録）
  meiji_wages_1878: {
    heading: "1878年（明治11年）長野県柏原村の賃金 ― 中村家勘定帳",
    caveat: "単一の農村家計（中村家）の勘定帳に基づく記録です。地域や家計による偏りがあり、当時の全国的な水準を代表するものではありません。",
    source: "S10",
    entries: [
      { item: "土工の日当", amount: "12.5銭/日", detail: "20日分2円50銭" },
      { item: "石工の日当", amount: "約26.5銭/日", detail: "29.5日分7円81銭8厘" },
      { item: "女性雇人（氷蕎麦製造）の日当", amount: "5銭/日", detail: "1878年2月" }
    ]
  },

  // 明治の価格・賃金事例：1891年10月・名古屋、濃尾地震直後（すべて災害時価格）
  meiji_nagoya_1891: {
    heading: "1891年（明治24年）濃尾地震直後の名古屋 ― 災害時の価格と賃金",
    caveat: "濃尾地震（1891年10月28日）直後の災害時価格です。いずれも平常時の価格ではなく、平常価格の参考にはなりません。",
    source: "S11",
    entries: [
      { item: "白米", kind: "価格", amount: "1升 8銭 → 9銭2厘", detail: "1891年10月30日。便乗値上げで12銭5厘の店もあり、警察が説諭した" },
      { item: "タバコ", kind: "価格", amount: "2銭 → 2銭5厘", detail: "" },
      { item: "大工の日当", kind: "賃金", amount: "1円", detail: "災害時高騰。夜業・朝手伝い込みで2円。平常時の参考にはならない" },
      { item: "日雇いの日当", kind: "賃金", amount: "50銭", detail: "夜業込みで1円" },
      { item: "人力車運賃", kind: "価格", amount: "一里あたり10銭〜", detail: "災害時の統制運賃" }
    ]
  },

  // 明治の品目別基準価格：LTES第8巻『物価』第4表（価格指数算出のための基準年の価格。東京中心の価格系列）
  meiji_ltes_prices: [
    { item: "白米", unit: "1石", detail: "白米・中。資料：『東京府統計書』『東京経済雑誌』", base_year: 1879, price_yen: 8.87, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "精麦", unit: "1石", detail: "裸麦。資料：『東京府統計書』", base_year: 1879, price_yen: 3.83, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "魚貝類（鮭・鱈）", unit: "100斤", detail: "卸売価格、鮭・鱈の平均。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 5.3, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "大豆", unit: "1石", detail: "中・卸売価格。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 5.7, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "小豆", unit: "1石", detail: "中・卸売価格。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 4, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "牛乳", unit: "1升", detail: "資料：金融研究会『我国商品相場統計表』", base_year: 1879, price_yen: 0.4, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "鶏卵", unit: "10貫", detail: "中・卸売価格。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 9.81, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "かつお節", unit: "1貫", detail: "土佐大節・卸売価格。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 1.63, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "きざみこんぶ", unit: "10斤", detail: "卸売価格。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 0.29, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "醤油", unit: "1石", detail: "資料：『東京府統計書』", base_year: 1879, price_yen: 12.31, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "塩", unit: "1石", detail: "資料：『東京府統計書』", base_year: 1879, price_yen: 2.51, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "味噌", unit: "10貫", detail: "卸売価格。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 1.45, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "酒", unit: "1石", detail: "資料：『東京府統計書』", base_year: 1879, price_yen: 17.37, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "茶", unit: "1貫", detail: "資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 1.67, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "くり綿", unit: "1貫", detail: "上阪上銘・卸売価格。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 1.33, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "被服費：木綿", unit: "1反", detail: "三河生白木綿（1反幅）・卸売価格。資料：金融研究会『我国商品相場統計表』", base_year: 1879, price_yen: 0.373, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "被服費：かなきん", unit: "1反", detail: "三幅かなきん（幅44cm×長46ヤール）・卸売価格。資料：金融研究会『我国商品相場統計表』", base_year: 1879, price_yen: 3.99, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "被服費：麻", unit: "30貫", detail: "岡地最上・卸売価格。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 70, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "和服仕立て工賃", unit: "1日", detail: "東京市内中等。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 0.45, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "織物職工賃", unit: "1日", detail: "東京市内中等。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 0.163, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "家賃", unit: "1ヵ月", detail: "東京市内下等。資料：簡易保険局『物価及賃銀に関する調査』", base_year: 1879, price_yen: 0.773, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "住宅修繕費：畳表", unit: "10枚", detail: "備後引通し・卸売価格。資料：金融研究会『我国商品相場統計表』", base_year: 1879, price_yen: 2.9, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "住宅修繕費：大工賃金", unit: "1人1日", detail: "東京市内中等。大工・屋根職・畳職・建具職・壁職の平均。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 0.524, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "光熱費：木炭", unit: "10貫", detail: "資料：『東京府統計書』", base_year: 1879, price_yen: 0.832, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "光熱費：薪", unit: "10貫", detail: "資料：『東京府統計書』", base_year: 1879, price_yen: 0.284, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "光熱費：灯油", unit: "1箱（2かん、1かん＝18リットル）", detail: "チャスター・卸売価格。資料：金融研究会『我国商品相場統計表』", base_year: 1879, price_yen: 2.67, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "入浴料", unit: "大人1回", detail: "東京市内。資料：簡易保険局『物価及賃銀に関する調査』", base_year: 1879, price_yen: 0.0105, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "新聞", unit: "1ヵ月", detail: "東京日日新聞。資料：『東京日日新聞70年史』", base_year: 1879, price_yen: 0.7, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "運賃", unit: "―", detail: "価格指数算出のための基準額。1889年以降は旅客運賃、1888年以前は貨物運賃。資料：『鉄道要覧』", base_year: 1879, price_yen: 100, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "半紙", unit: "6貫（12,000枚）", detail: "駿河・卸売価格。資料：『貨幣制度調査会報告』", base_year: 1879, price_yen: 5.65, period: "第I期（1879〜1893年）", source: "S12" },
    { item: "白米", unit: "1石", detail: "混砂搗・中。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 9.475, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "小麦粉", unit: "1貫", detail: "中。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.296, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "いわし", unit: "1貫", detail: "卸売価格。資料：農商務省『農商務省統計表』", base_year: 1892, price_yen: 0.144, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "かつお", unit: "1貫", detail: "卸売価格。資料：農商務省『農商務省統計表』", base_year: 1892, price_yen: 0.194, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "牛肉", unit: "1斤", detail: "牝肉・中。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.22, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "牛乳", unit: "1升", detail: "資料：金融研究会『我国商品相場統計表』", base_year: 1892, price_yen: 0.3, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "鶏卵", unit: "10貫", detail: "上海玉。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 9.571, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "大豆", unit: "1石", detail: "鶴ノ子。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 6.325, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "小豆", unit: "1石", detail: "北海道産・中。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 6.258, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "スルメ", unit: "1斤", detail: "資料：農商務省『農商務省統計表』（1914年以降は1貫）", base_year: 1892, price_yen: 0.131, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "豆腐", unit: "100匁", detail: "資料：全国豆腐油揚協会連合会資料", base_year: 1892, price_yen: 0.01, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "たくあん", unit: "1本", detail: "中。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.018, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "醤油", unit: "1樽（8.5〜9升）", detail: "中。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 1.367, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "砂糖", unit: "1斤", detail: "天光。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.092, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "味噌", unit: "1貫", detail: "麦こうじ。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.222, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "塩", unit: "1俵（2斗8升）", detail: "赤穂（1892〜1907年）。時期により銘柄・単位が変わる。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.341, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "清酒", unit: "4斗", detail: "地回り・卸売価格。資料：金融研究会『我国商品相場統計表』", base_year: 1892, price_yen: 3.65, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "ビール", unit: "1本", detail: "資料：朝日ビール株式会社資料", base_year: 1892, price_yen: 0.14, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "茶", unit: "1貫", detail: "山城近江・中。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 2.083, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "被服費：木綿", unit: "1反", detail: "三河連城。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.365, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "被服費：かなきん", unit: "1反", detail: "赤牡丹。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 2.488, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "被服費：打ち綿", unit: "10反", detail: "40匁掛青梅。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.788, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "被服費：真綿", unit: "100匁", detail: "2等。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 1.394, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "被服費：絹裏地", unit: "100匁", detail: "糸好武州生目。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 5.095, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "被服費：縮緬", unit: "100匁", detail: "小幅生目。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 4.209, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "被服費：綿糸", unit: "100匁", detail: "和紺稀亀。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.259, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "被服費：絹糸", unit: "100匁", detail: "並ぬい糸。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 4.046, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "住宅修繕費：畳表", unit: "1枚", detail: "備中早島。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.218, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "住宅修繕費：大工賃金", unit: "1人1日", detail: "資料：金融研究会『我国商品相場統計表』", base_year: 1892, price_yen: 0.5, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "水道費", unit: "1年間", detail: "定額専用1栓。資料：東京市水道局『給水条例集録』", base_year: 1892, price_yen: 5, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "光熱費：木炭", unit: "1俵", detail: "常州ナラ堅炭。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.243, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "光熱費：薪", unit: "1把", detail: "常州クヌギ6本締め。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 0.187, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "光熱費：電灯", unit: "1ヵ月", detail: "10燭光。資料：東京電力資料", base_year: 1892, price_yen: 0.7, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "光熱費：石油", unit: "1箱", detail: "チャスター。資料：大蔵省『東京小売商品平均相場調』", base_year: 1892, price_yen: 1.757, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "石鹸", unit: "1ダース", detail: "輸出用化粧石けん。資料：『日本貿易精覧』", base_year: 1892, price_yen: 2.47, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "入浴料", unit: "大人1回", detail: "資料：金融研究会『我国商品相場統計表』", base_year: 1892, price_yen: 0.0126, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "理髪代", unit: "大人1回", detail: "大人調髪。資料：日本理容器研究会資料", base_year: 1892, price_yen: 0.1, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "半紙", unit: "1束（20枚）", detail: "資料：商工省『商工省統計表』", base_year: 1892, price_yen: 0.16, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "交通：汽車", unit: "1kmあたり", detail: "80kmまでの旅客運賃。資料：『鉄道要覧』", base_year: 1892, price_yen: 0.0063, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "新聞", unit: "1ヵ月", detail: "毎日新聞。資料：『毎日新聞70年史』", base_year: 1892, price_yen: 0.28, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "タバコ：刻み", unit: "百斤", detail: "1892〜1907年。資料：農商務省『農商務省統計表』", base_year: 1892, price_yen: 21.96, period: "第II期（1892〜1925年）", source: "S12" },
    { item: "被服費：銘仙", unit: "1反", detail: "伊勢崎。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 7, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "被服費：モスリン", unit: "1尺", detail: "色大幅。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 0.16, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "被服費：兵児帯", unit: "―", detail: "中幅ちりめん。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 6.25, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "被服費：博多帯", unit: "―", detail: "女ひとえ重ね。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 6.92, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "被服費：袴地", unit: "1枚", detail: "仙台平。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 14.67, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "被服費：御召", unit: "―", detail: "縞御召。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 13.415, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "下駄", unit: "―", detail: "男物。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 4.8, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "靴", unit: "―", detail: "半ボックス型。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 6.25, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "メリヤス・シャツ", unit: "1着", detail: "綿。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 1.35, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "靴下", unit: "1足", detail: "綿および毛。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 1.25, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "鳥打帽", unit: "―", detail: "資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 1.4, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "半襟", unit: "―", detail: "ちりめん。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 1.6, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "タオル", unit: "―", detail: "資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 1.1, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "毛糸手袋", unit: "―", detail: "資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 0.59, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "蚊帳", unit: "―", detail: "宮村五六。資料：三越百貨店・雑誌『三越』", base_year: 1905, price_yen: 5.8, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "タバコ：朝日", unit: "20本", detail: "口付き。資料：専売公社『煙草専売50年小史』", base_year: 1905, price_yen: 0.06, period: "第II期・1905年基準（1905〜1916年）", source: "S12" },
    { item: "被服費：博多帯", unit: "―", detail: "女ひとえ重ね。資料：三越百貨店・雑誌『三越』", base_year: 1914, price_yen: 7.325, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "被服費：御召", unit: "―", detail: "縞御召。資料：三越百貨店・雑誌『三越』", base_year: 1914, price_yen: 17.25, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "下駄", unit: "―", detail: "男物。資料：三越百貨店・雑誌『三越』", base_year: 1914, price_yen: 3.825, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "メリヤス・シャツ", unit: "1着", detail: "綿。資料：三越百貨店・雑誌『三越』", base_year: 1914, price_yen: 2.65, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "鳥打帽", unit: "―", detail: "資料：三越百貨店・雑誌『三越』", base_year: 1914, price_yen: 1.45, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "タバコ：朝日", unit: "20本", detail: "口付き。資料：専売公社『煙草専売50年小史』", base_year: 1914, price_yen: 0.08, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "サイダー", unit: "4ダース", detail: "三ッ矢。資料：朝日ビール株式会社資料", base_year: 1914, price_yen: 4.8, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "家賃", unit: "1畳・1ヵ月", detail: "労働者向平屋、1畳あたり平均。資料：上田貞次郎編『日本人口問題研究』", base_year: 1914, price_yen: 0.696, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "光熱費：ガス", unit: "1立方メートル", detail: "資料：東京ガス資料", base_year: 1914, price_yen: 0.0604, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "エンピツ", unit: "1ダース", detail: "下（等級）。資料：三越百貨店・雑誌『三越』", base_year: 1914, price_yen: 0.18, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "教科書", unit: "16冊分", detail: "国語・算術（尋常小学校）。資料：上田貞次郎編『日本人口問題研究』", base_year: 1914, price_yen: 1.38, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "交通：市電", unit: "片道1回", detail: "東京市電、普通片道。資料：東京都交通局『電車運輸成績』", base_year: 1914, price_yen: 0.05, period: "第II期・1914年基準（1914〜1925年）", source: "S12" },
    { item: "活動写真", unit: "大人1回", detail: "東京市内2流館以下。資料：上田貞次郎編『日本人口問題研究』", base_year: 1914, price_yen: 0.05, period: "第II期・1914年基準（1914〜1925年）", source: "S12" }
  ],

  // 金銀比価の国際比較（v1.2追加）：金1gと交換できる銀の重さ（g）。「1:15」は銀15g＝金1gを意味する
  gold_silver_ratios: [
    { label: "日本（開港直前）", market: "日本の国内相場（1859年頃）", silver_per_gold: 5, note: "開港直前の日本の金銀交換比率は約1:5だった", source: "S13" },
    { label: "ロンドン市場", market: "ロンドン市場（1859年頃）", silver_per_gold: 15.19, note: "山本有造の検証によるロンドン市場の比価 1:15.19", source: "S14" },
    { label: "安政二朱銀の設計", market: "幕府の設計値（1859年）", silver_per_gold: 17, note: "開港前日に発行された安政二朱銀は比価が約1:17になるよう作られたが、外国側の反対で間もなく通用停止になった", source: "S13" },
    { label: "日本（万延改鋳後）", market: "日本の国内相場（1860年）", silver_per_gold: 15, note: "万延の改鋳で金貨の重さを約3分の1とし、比価が1:15になるよう鋳造された", source: "S13" }
  ],

  // 開港と金流出の解説（v1.2追加）：文章は本サイトのオリジナル
  gold_outflow_notes: [
    { text: "1858年の安政の五カ国条約では、金貨は金貨と、銀貨は銀貨と、同じ種類・同じ重さで交換すること（同種同量の原則）が定められました。ところが当時、金と銀の交換比率（金銀比価）は日本では約1:5、海外では約1:15と大きく開いており、日本の金は海外に比べて割安でした。", source: "S13" },
    { text: "この差を利用し、外国商人は洋銀（メキシコ銀貨）を持ち込んで一分銀に換え、一分銀4枚で小判1枚に換えて海外へ持ち出しました。貨幣博物館の図録は、洋銀4枚がこの交換を経て洋銀12枚に化ける仕組みを図解しています。日本の金貨は大量に流出しました。", source: "S13" },
    { text: "幕府は1859年に比価を約1:17に寄せた安政二朱銀を発行して防ごうとしましたが、外国側の反対で通用停止になりました。1860年の万延の改鋳で小判の重さを約3分の1に切り下げ、国内の比価を約1:15の国際水準に合わせたことで、金貨の流出はようやく収束に向かいました。", source: "S13" }
  ],

  // 外国の金貨（v1.2追加）：小判との純金量比較用。量目・品位は公式出典で確認できたもののみ
  foreign_gold_coins: [
    { name: "1ソブリン金貨", country: "イギリス", years: "1817年〜（近代ソブリン）", weight_g: 7.98, fineness_pct: 91.6, note: "王立造幣局公式ページの表示値（直径22.05mm）", source: "S15" },
    { name: "20フラン金貨", country: "フランス", years: "1803年〜1914年", weight_g: 6.4516, fineness_pct: 90, note: "1803年の貨幣法で定められた法定規格（直径21mm）", source: "S16" },
    { name: "10ドル金貨（イーグル）", country: "アメリカ", years: "1838年〜1907年発行分", weight_g: 16.718, fineness_pct: 90, note: "1837年貨幣法の規格（量目258グレイン＝16.718g）", source: "S17" }
  ],

  // LTES年次価格指数（v1.2追加）：LTES第8巻『物価』第4表の年次指数を公式Excelから機械抽出。基準年の価格=100
  ltes_index_series: {
    p1: {
      base_year: 1879,
      years: [1879, 1880, 1881, 1882, 1883, 1884, 1885, 1886, 1887, 1888, 1889, 1890, 1891, 1892, 1893],
      source: "S12",
      series: [
        { item: "白米", values: [100, 127.74, 129.05, 107.14, 81.11, 72.26, 89.75, 73.37, 66.13, 65.23, 73.87, 114.17, 93.07, 97.59, 99.54] },
        { item: "醤油", values: [100, 108.04, 122.01, 120.47, 108.77, 101.95, 86.19, 79.04, 78.15, 85.62, 87.41, 77.99, 87.08, 81.88, 76.97] },
        { item: "酒", values: [100, 111.46, 116.35, 124.01, 123.49, 122.22, 95.05, 101.38, 105.35, 79.96, 79.16, 91.79, 88.8, 87.85, 91.8] },
        { item: "家賃", values: [100, 107.5, 114.22, 111.25, 126.13, 131.43, 140.36, 145.53, 155.23, 161.96, 175.41, 179.16, 185.11, 188.09, 190.29] },
        { item: "大工賃金", values: [100, 112.04, 112.81, 105.16, 105.16, 107.07, 116.63, 113.96, 102.48, 101.72, 106.31, 105.16, 101.34, 103.63, 104.01] }
      ]
    },
    p2: {
      base_year: 1892,
      years: [1892, 1893, 1894, 1895, 1896, 1897, 1898, 1899, 1900, 1901, 1902, 1903, 1904, 1905, 1906, 1907],
      source: "S12",
      series: [
        { item: "白米", values: [100, 102, 121.1, 122.2, 131, 163.5, 197.7, 132.8, 165.6, 169.7, 174, 198.8, 187.2, 181.2, 209, 228] },
        { item: "醤油", values: [100, 94, 97.2, 102, 116.1, 130, 145.2, 157.6, 182.2, 175.3, 170.4, 175.4, 177.9, 209, 182.6, 200.7] },
        { item: "清酒", values: [100, 104.5, 109, 120.5, 131.5, 146.6, 156.2, 158.9, 182.2, 212.3, 239.7, 260.3, 287.7, 312.3, 297.3, 317.8] },
        { item: "大工賃金", values: [100, 100, 100, 108.4, 120, 133.4, 148.4, 153.8, 162.6, 166.6, 165, 170, 162.6, 175, 195, 200] },
        { item: "菓子", values: [100, 95.9, 99, 94.3, 96.1, 122.2, 129.9, 120.1, 111, 108.3, 128.5, 137, 145.1, 160.8, 152.4, 159.8] }
      ]
    }
,
    p2_1905: {
      base_year: 1905,
      years: [1905, 1906, 1907, 1908, 1909, 1910, 1911, 1912, 1913, 1914, 1915, 1916],
      source: "S12",
      series: [
        { item: "銘仙", values: [100, 99.3, 108.9, 92.9, 92.9, 92.9, 82.1, 92.9, 92.9, 96.4, 71.4, 125.7] },
        { item: "下駄", values: [100, 100, 100, 100, 83.3, 127.1, 114.6, 114.6, 113, 79.7, 70.6, 61.5] },
        { item: "靴", values: [100, 100, 100, 100, 92, 98, 104, 96, 104, 112, 120, 120] },
        { item: "蚊帳", values: [100, 122.4, 134.5, 134.5, 134.5, 133.3, 131.9, 126.7, 126.7, 135.7, 145, 154.3] },
        { item: "朝日", values: [100, 100, 100, 133.3, 133.3, 133.3, 133.3, 133.3, 133.3, 133.3, 133.3, 133.3] }
      ]
    },
    p2_1914: {
      base_year: 1914,
      years: [1914, 1915, 1916, 1917, 1918, 1919, 1920, 1921, 1922, 1923, 1924, 1925],
      source: "S12",
      series: [
        { item: "家賃", values: [100, 100.6, 101.7, 101.7, 101.7, 112.9, 115.8, 149.4, 149.4, 151.3, 151.3, 160.8] },
        { item: "ガス", values: [100, 102.3, 102.3, 102.3, 102.3, 131.6, 131.6, 131.6, 131.6, 131.6, 131.6, 131.6] },
        { item: "教科書", values: [100, 100, 100, 100, 100, 140.6, 164.5, 239.9, 187, 165.2, 154, 154] },
        { item: "市電", values: [100, 100, 110, 120, 120, 120, 140, 160, 160, 160, 160, 160] },
        { item: "活動写真", values: [100, 100, 250, 200, 300, 400, 600, 600, 600, 600, 600, 600] }
      ]
    }
  },

  // 米1俵価格の長期系列（v1.3追加、v1.4で全58点に差し替え）：三条信用金庫「天明後米1俵価格表」に基づく。
  // 転載ページ（新潟市「新潟米」情報センター「米一俵価格」）を Wayback Machine のアーカイブで直接確認し、
  // 全58点を全文転写した（先行して照合済みの7点とも全一致）。転写の正本は rice_full_transcription.md。
  // 年号（gengou）は原表の元号省略表記のまま。原表では1782年を「天明元年」とするが、天明元年は厳密には1781年。
  // 原表に1俵の量目（kg）の記載はない（「1俵＝60kg」はWikipediaの文脈によるもので、原表の記載ではない）。
  rice_hyo_series: {
    unit_label: "円／俵",
    source: "S18",
    points: [
      { year: 1782, gengou: "天明元年", price_yen: 0.17, era: "江戸" },
      { year: 1784, gengou: "3年", price_yen: 0.22, era: "江戸", event: "大飢饉" },
      { year: 1787, gengou: "6年", price_yen: 0.22, era: "江戸", event: "大雨洪水" },
      { year: 1792, gengou: "寛政3年", price_yen: 0.15, era: "江戸" },
      { year: 1797, gengou: "8年", price_yen: 0.17, era: "江戸" },
      { year: 1802, gengou: "享和元年", price_yen: 0.17, era: "江戸" },
      { year: 1807, gengou: "文化3年", price_yen: 0.14, era: "江戸" },
      { year: 1812, gengou: "8年", price_yen: 0.14, era: "江戸" },
      { year: 1817, gengou: "13年", price_yen: 0.2, era: "江戸" },
      { year: 1822, gengou: "文政4年", price_yen: 0.13, era: "江戸" },
      { year: 1827, gengou: "9年", price_yen: 0.16, era: "江戸" },
      { year: 1829, gengou: "11年", price_yen: 0.36, era: "江戸", event: "越後地震" },
      { year: 1830, gengou: "12年", price_yen: 0.39, era: "江戸", event: "江戸大火" },
      { year: 1832, gengou: "天保2年", price_yen: 0.3, era: "江戸" },
      { year: 1833, gengou: "3年", price_yen: 0.38, era: "江戸", event: "全国飢饉始まり" },
      { year: 1837, gengou: "7年", price_yen: 0.6, era: "江戸", event: "諸国飢饉" },
      { year: 1839, gengou: "9年", price_yen: 0.34, era: "江戸", event: "佐渡百姓騒動" },
      { year: 1842, gengou: "12年", price_yen: 0.3, era: "江戸" },
      { year: 1846, gengou: "弘化2年", price_yen: 0.5, era: "江戸", event: "米騒動" },
      { year: 1847, gengou: "3年", price_yen: 0.35, era: "江戸" },
      { year: 1852, gengou: "嘉永4年", price_yen: 0.46, era: "江戸" },
      { year: 1857, gengou: "安政3年", price_yen: 0.32, era: "江戸" },
      { year: 1862, gengou: "文久元年", price_yen: 0.65, era: "江戸" },
      { year: 1867, gengou: "慶応3年", price_yen: 1.46, era: "江戸", event: "江戸幕府滅亡" },
      { year: 1872, gengou: "明治5年", price_yen: 0.8, era: "明治" },
      { year: 1873, gengou: "6年", price_yen: 1.2, era: "明治", event: "地租改正" },
      { year: 1877, gengou: "10年", price_yen: 1.34, era: "明治", event: "西南役" },
      { year: 1882, gengou: "15年", price_yen: 2.8, era: "明治", event: "日本銀行創立" },
      { year: 1885, gengou: "18年", price_yen: 1.73, era: "明治", event: "内閣制度始る" },
      { year: 1887, gengou: "20年", price_yen: 1.46, era: "明治" },
      { year: 1892, gengou: "25年", price_yen: 2.28, era: "明治" },
      { year: 1894, gengou: "27年", price_yen: 3.66, era: "明治", event: "日清戦争" },
      { year: 1897, gengou: "30年", price_yen: 4.16, era: "明治" },
      { year: 1902, gengou: "35年", price_yen: 4.96, era: "明治" },
      { year: 1904, gengou: "37年", price_yen: 4.36, era: "明治", event: "日露戦争" },
      { year: 1907, gengou: "40年", price_yen: 4.72, era: "明治" },
      { year: 1909, gengou: "42年", price_yen: 4, era: "明治", event: "米検査制度" },
      { year: 1912, gengou: "大正元年", price_yen: 8.32, era: "明治" },
      { year: 1917, gengou: "6年", price_yen: 6, era: "大正" },
      { year: 1919, gengou: "8年", price_yen: 10.6, era: "大正", event: "米騒動" },
      { year: 1922, gengou: "11年", price_yen: 10.2, era: "大正" },
      { year: 1927, gengou: "昭和2年", price_yen: 10.85, era: "昭和" },
      { year: 1932, gengou: "7年", price_yen: 8.2, era: "昭和" },
      { year: 1937, gengou: "12年", price_yen: 12.9, era: "昭和" },
      { year: 1941, gengou: "16年", price_yen: 16.5, era: "昭和", event: "大東亜戦争" },
      { year: 1942, gengou: "17年", price_yen: 16.9, era: "昭和" },
      { year: 1945, gengou: "20年", price_yen: 60, era: "昭和", event: "終戦" },
      { year: 1947, gengou: "22年", price_yen: 700, era: "昭和" },
      { year: 1952, gengou: "27年", price_yen: 3000, era: "昭和" },
      { year: 1957, gengou: "32年", price_yen: 3850, era: "昭和" },
      { year: 1959, gengou: "34年", price_yen: 3965, era: "昭和", event: "伊勢湾台風" },
      { year: 1961, gengou: "36年", price_yen: 4289, era: "昭和", event: "農業基本法" },
      { year: 1962, gengou: "37年", price_yen: 4882, era: "昭和" },
      { year: 1964, gengou: "39年", price_yen: 5775, era: "昭和", event: "新潟地震" },
      { year: 1967, gengou: "42年", price_yen: 7677, era: "昭和" },
      { year: 1970, gengou: "45年", price_yen: 8218, era: "昭和", event: "米生産調整" },
      { year: 1972, gengou: "47年", price_yen: 9030, era: "昭和" },
      { year: 1977, gengou: "52年", price_yen: 17294, era: "昭和" }
    ]
  },

  // 中世の米価（v1.5追加）：京都・合成系列の20年平均（文／升）。出典S19 Table 2
  // ty=東寺・矢野家文書系列、rh=歴博DB系列、yy=山城・大和系列、composite=合成した京都米価系列（掲載の本体）
  // 1240〜1359年の合成値はRHをTY/RH比1.34で上方調整、1360〜1559年はTYを基礎にRHで欠測補完、1560〜1600年はYY系列で延長
  medieval_rice_price_20yr: {
    source: "S19",
    unit: "文／升",
    intervals: [
      { period: "1240〜59年", start: 1240, end: 1260, ty: null, rh: 6.1, ratio: null, yy: null, composite: 8.2 },
      { period: "1260〜79年", start: 1260, end: 1280, ty: null, rh: 9.2, ratio: null, yy: null, composite: 12.4 },
      { period: "1280〜99年", start: 1280, end: 1300, ty: null, rh: 10.3, ratio: null, yy: null, composite: 13.8 },
      { period: "1300〜19年", start: 1300, end: 1320, ty: null, rh: 8.9, ratio: null, yy: null, composite: 12.0 },
      { period: "1320〜39年", start: 1320, end: 1340, ty: null, rh: 7.4, ratio: null, yy: null, composite: 10.0 },
      { period: "1340〜59年", start: 1340, end: 1360, ty: null, rh: 8.4, ratio: null, yy: null, composite: 11.2 },
      { period: "1360〜79年", start: 1360, end: 1380, ty: 9.5, rh: 6.9, ratio: 1.34, yy: null, composite: 9.4 },
      { period: "1380〜99年", start: 1380, end: 1400, ty: 7.8, rh: 7.2, ratio: 1.03, yy: null, composite: 7.7 },
      { period: "1400〜19年", start: 1400, end: 1420, ty: 10.5, rh: 8.8, ratio: 1.11, yy: null, composite: 10.4 },
      { period: "1420〜39年", start: 1420, end: 1440, ty: 11.6, rh: 10.4, ratio: 1.06, yy: null, composite: 11.4 },
      { period: "1440〜59年", start: 1440, end: 1460, ty: 10.5, rh: 9.2, ratio: 1.12, yy: null, composite: 10.3 },
      { period: "1460〜79年", start: 1460, end: 1480, ty: 7.7, rh: 8.4, ratio: 0.88, yy: 10.2, composite: 7.4 },
      { period: "1480〜99年", start: 1480, end: 1500, ty: 7.4, rh: 8.8, ratio: 0.98, yy: 9.7, composite: 7.5 },
      { period: "1500〜19年", start: 1500, end: 1520, ty: 6.1, rh: 6.2, ratio: 1.01, yy: 7.8, composite: 6.2 },
      { period: "1520〜39年", start: 1520, end: 1540, ty: 5.5, rh: 5.7, ratio: 0.93, yy: 14.6, composite: 5.3 },
      { period: "1540〜59年", start: 1540, end: 1560, ty: 5.4, rh: 4.8, ratio: 1.05, yy: 12.7, composite: 5.3 },
      { period: "1560〜79年", start: 1560, end: 1580, ty: null, rh: 6.8, ratio: null, yy: 7.8, composite: 6.2 },
      { period: "1580〜99年", start: 1580, end: 1600, ty: null, rh: null, ratio: null, yy: 9.9, composite: 10.0 }
    ]
  },

  // 中世の大工の日当（v1.5追加）：個別記録27件。出典S19 Table 3（典拠はEndo 1956、Tanaka 2007）
  medieval_carpenter_wages: {
    source: "S19",
    records: [
      { year: 1232, wage: "6升", payment: "米", temple: "春日社", area: "奈良" },
      { year: 1309, wage: "100文", payment: "銅銭", temple: "海龍王寺", area: "奈良" },
      { year: 1419, wage: "100文", payment: "銅銭", temple: "香取社", area: "千葉" },
      { year: 1422, wage: "100文", payment: "銅銭", temple: "高野山", area: "和歌山" },
      { year: 1443, wage: "111文", payment: "銅銭", temple: "高野山", area: "和歌山" },
      { year: 1445, wage: "100文", payment: "銅銭", temple: "高野山", area: "和歌山" },
      { year: 1458, wage: "100文", payment: "銅銭", temple: "高野山", area: "和歌山" },
      { year: 1459, wage: "100文", payment: "銅銭", temple: "賀茂社", area: "京都" },
      { year: 1459, wage: "110文", payment: "銅銭", temple: "祇園社", area: "京都" },
      { year: 1464, wage: "100文", payment: "銅銭", temple: "高野山", area: "和歌山" },
      { year: 1496, wage: "100文", payment: "銅銭", temple: "麟祥院", area: "京都" },
      { year: 1497, wage: "110文", payment: "銅銭", temple: "祇園社", area: "京都" },
      { year: 1498, wage: "100〜105文", payment: "銅銭", temple: "麟祥院", area: "京都" },
      { year: 1498, wage: "100文", payment: "銅銭", temple: "大徳寺", area: "京都" },
      { year: 1506, wage: "100〜105文", payment: "銅銭", temple: "麟祥院", area: "京都" },
      { year: 1517, wage: "105文", payment: "銅銭", temple: "麟祥院", area: "京都" },
      { year: 1521, wage: "110文", payment: "銅銭", temple: "麟祥院", area: "京都" },
      { year: 1525, wage: "115文", payment: "銅銭", temple: "大徳寺", area: "京都" },
      { year: 1526, wage: "115文", payment: "銅銭", temple: "大徳寺", area: "京都" },
      { year: 1545, wage: "80文＋1.3升", payment: "銅銭＋米", temple: "大徳寺", area: "京都" },
      { year: 1548, wage: "110文", payment: "銅銭", temple: "麟祥院", area: "京都" },
      { year: 1566, wage: "80文＋1.2升", payment: "銅銭＋米", temple: "大徳寺", area: "京都" },
      { year: 1568, wage: "80〜81文＋1.5升", payment: "銅銭＋米", temple: "大徳寺", area: "京都" },
      { year: 1587, wage: "10升", payment: "米", temple: "大徳寺", area: "京都" },
      { year: 1592, wage: "111文", payment: "銅銭", temple: "大徳寺", area: "京都" },
      { year: 1594, wage: "8.5升＋賄い", payment: "米＋賄い", temple: "大徳寺", area: "京都" },
      { year: 1600, wage: "8分", payment: "銀（重さ）", temple: "大徳寺", area: "京都" }
    ]
  },

  // 中世の米で見た日当（v1.5追加）：20年平均、kg／日。出典S19 Table 4
  // 標準名目賃金（大工100〜110文、半熟練50文、非熟練10文）を合成米価系列で割って換算したもの（1升＝0.9405kgで換算）
  // 論文Table 4は1380〜99年の行を "1380-1299" と印字しているが、前後の区間から誤植と判断できるため1380〜99年として収録
  medieval_rice_wages_20yr: {
    source: "S19",
    intervals: [
      { period: "1260〜79年", start: 1260, end: 1280, carpenter: 7.6, semi: 4.1, unskilled: 0.9, avg_su: 2.7, premium: 3.2 },
      { period: "1280〜99年", start: 1280, end: 1300, carpenter: 6.8, semi: 3.6, unskilled: 0.8, avg_su: 2.4, premium: 3.1 },
      { period: "1300〜19年", start: 1300, end: 1320, carpenter: 7.8, semi: 4.2, unskilled: 0.9, avg_su: 2.8, premium: 3.2 },
      { period: "1320〜39年", start: 1320, end: 1340, carpenter: 9.4, semi: 4.8, unskilled: 1.0, avg_su: 3.1, premium: 3.3 },
      { period: "1340〜59年", start: 1340, end: 1360, carpenter: 8.4, semi: 4.2, unskilled: 0.9, avg_su: 2.8, premium: 3.2 },
      { period: "1360〜79年", start: 1360, end: 1380, carpenter: 10.0, semi: 5.2, unskilled: 1.1, avg_su: 3.4, premium: 3.3 },
      { period: "1380〜99年", start: 1380, end: 1400, carpenter: 12.3, semi: 6.3, unskilled: 1.3, avg_su: 3.9, premium: 3.4 },
      { period: "1400〜19年", start: 1400, end: 1420, carpenter: 9.4, semi: 4.7, unskilled: 1.0, avg_su: 3.1, premium: 3.4 },
      { period: "1420〜39年", start: 1420, end: 1440, carpenter: 8.6, semi: 4.5, unskilled: 0.9, avg_su: 2.8, premium: 3.4 },
      { period: "1440〜59年", start: 1440, end: 1460, carpenter: 9.6, semi: 5.0, unskilled: 1.0, avg_su: 3.0, premium: 3.4 },
      { period: "1460〜79年", start: 1460, end: 1480, carpenter: 13.3, semi: 6.6, unskilled: 1.4, avg_su: 4.1, premium: 3.5 },
      { period: "1480〜99年", start: 1480, end: 1500, carpenter: 13.1, semi: 6.5, unskilled: 1.4, avg_su: 4.1, premium: 3.5 },
      { period: "1500〜19年", start: 1500, end: 1520, carpenter: 15.8, semi: 7.8, unskilled: 1.6, avg_su: 4.8, premium: 3.6 },
      { period: "1520〜39年", start: 1520, end: 1540, carpenter: 18.5, semi: 9.0, unskilled: 1.9, avg_su: 5.5, premium: 3.6 },
      { period: "1540〜59年", start: 1540, end: 1560, carpenter: 17.8, semi: 9.1, unskilled: 1.9, avg_su: 5.6, premium: 3.5 },
      { period: "1560〜79年", start: 1560, end: 1580, carpenter: 15.1, semi: 8.0, unskilled: 1.7, avg_su: 4.9, premium: 3.4 },
      { period: "1580〜99年", start: 1580, end: 1600, carpenter: 10.4, semi: 5.3, unskilled: 1.1, avg_su: 3.4, premium: 3.6 }
    ]
  },

  // 中世の職種別・技能別の賃金水準（v1.5追加）：歴博DBの支払記録の集計値。出典S19 第V〜VI節
  medieval_wage_clusters: {
    source: "S19",
    items: [
      { job: "大工（熟練）", wage: "100文（1499年まで）／105文（1500〜1539年）／100文（1540〜1579年）／110文（以降）", basis: "個別記録27件＋歴博DB 304件（うち110文が95件、100文が49件）", period_area: "1232〜1600年、京都・畿内中心" },
      { job: "他の職人（鍛冶・染物・漆・桶・仕立など熟練）", wage: "100文が最頻", basis: "歴博DB 140件中、100文が26件、110文が9件", period_area: "主に15世紀、畿内" },
      { job: "半熟練（職人の補助など）", wage: "50文", basis: "歴博DB 140件中、50文が50件", period_area: "主に15世紀、畿内" },
      { job: "非熟練・徒弟", wage: "10文", basis: "大工の記録で10文が19件。他の職人でも同水準のクラスター", period_area: "1300〜1540年、畿内" },
      { job: "表具師（紙を貼る職人）", wage: "130文", basis: "歴博DBで5件", period_area: "畿内" },
      { job: "船大工", wage: "150文", basis: "歴博DBで8件", period_area: "畿内" },
      { job: "運搬人（馬子・車引き）", wage: "150文／1回の輸送（日当ではない）", basis: "歴博DB 325件（150文が64件、300文が93件、450文が12件、600文が16件）。播磨から京都へ馬1頭・米2俵分を運び往復8日。日当換算では馬の経費を差し引いて純粋な労働報酬は10文／日未満と論文は推定", period_area: "主に14世紀後半〜15世紀前半、播磨→京都" },
      { job: "都市雑役（サービス労働者）", wage: "10〜11文が最頻（クラスター：5〜6文／10〜11文／30〜35文／50文／100文／110文）。米払いでは1日0.5〜4升", basis: "歴博DB 397件", period_area: "14世紀末〜16世紀半ば、山城・大和・播磨" }
    ]
  },

  // 中世の単発の出来高払い記録（v1.5追加）：系列ではなく1回きりの記録。出典S19 第V節
  medieval_episodes: {
    source: "S19",
    items: [
      { year: 1238, text: "仏師が仏像1体を彫った報酬として、土地0.425反（約400m²、おそらく京都市内の土地）を受け取った。" },
      { year: 1496, text: "仏師が仏像1体を彫った報酬として、米200石を受け取った（中世の1石＝約94kgとすると約19トンで、約100人分の1年間の食料に相当すると論文は注記している）。" },
      { year: 1498, text: "梵字を彫る仏師が、1文字あたり銅銭20文を受け取った（当時の価値で米約3kg分）。" }
    ]
  },

// ---- 江戸の時期別価格（v1.6追加） ----
  // 大坂・堂島と江戸の米価の年次系列：岩橋勝（1981）付表1。GPIH公開のデジタル転記から機械抽出した原典の年次値そのもの
  edo_rice_series: {
    osaka: { label: "大坂・堂島（肥後米）", unit: "銀匁／石", kind: "市場価格", source: "S21", points: [[1701, 83.2], [1702, 105.0], [1703, 88.9], [1704, 45.7], [1705, 39.4], [1706, 47.5], [1707, 101.0], [1708, 72.1], [1709, 62.5], [1710, 74.5], [1711, 68.1], [1712, 80.6], [1713, 149.0], [1714, 149.2], [1715, 111.0], [1716, 125.0], [1717, 138.9], [1718, 127.9], [1719, 40.6], [1720, 65.6], [1721, 72.1], [1722, 42.8], [1723, 39.9], [1724, 44.8], [1725, 52.4], [1726, 47.1], [1727, 38.3], [1728, 38.3], [1729, 38.0], [1730, 31.0], [1731, 44.3], [1732, 79.2], [1733, 46.9], [1734, 35.2], [1735, 43.2], [1736, 47.4], [1737, 51.9], [1738, 89.9], [1739, 68.8], [1740, 81.4], [1741, 68.8], [1742, 62.5], [1743, 70.7], [1744, 57.1], [1745, 74.5], [1746, 70.3], [1747, 68.8], [1748, 64.9], [1749, 62.5], [1750, 60.1], [1751, 55.0], [1752, 44.9], [1753, 42.0], [1754, 55.3], [1755, 89.9], [1756, 72.3], [1757, 62.2], [1758, 65.9], [1759, 53.4], [1760, 50.0], [1761, 51.4], [1762, 68.9], [1763, 60.7], [1764, 57.5], [1765, 62.4], [1766, 59.4], [1767, 68.6], [1768, 73.3], [1769, 68.8], [1770, 66.3], [1771, 62.7], [1772, 54.0], [1773, 49.4], [1774, 50.4], [1775, 53.1], [1776, 61.7], [1777, 54.3], [1778, 55.3], [1779, 46.0], [1780, 44.6], [1781, 52.9], [1782, 72.2], [1783, 94.2], [1784, 68.3], [1785, 58.7], [1786, 97.6], [1787, 76.9], [1788, 63.5], [1789, 54.3], [1790, 52.4], [1791, 73.6], [1792, 84.1], [1793, 60.6], [1794, 59.1], [1795, 73.6], [1796, 70.7], [1797, 60.1], [1798, 56.7], [1799, 65.4], [1800, 71.6], [1801, 65.9], [1802, 62.3], [1803, 54.3], [1804, 56.7], [1805, 53.3], [1806, 56.7], [1807, 68.3], [1808, 75.5], [1809, 59.8], [1810, 56.3], [1811, 59.1], [1812, 59.7], [1813, 71.3], [1814, 68.4], [1815, 57.6], [1816, 68.4], [1817, 58.6], [1818, 52.4], [1819, 48.7], [1820, 60.3], [1821, 57.2], [1822, 58.3], [1823, 63.3], [1824, 59.7], [1825, 72.8], [1826, 57.0], [1827, 55.1], [1828, 84.0], [1829, 69.8], [1830, 84.9], [1831, 71.8], [1832, 73.9], [1833, 114.2], [1834, 70.8], [1835, 84.2], [1836, 147.0], [1837, 93.4], [1838, 116.3], [1839, 63.0], [1840, 60.6], [1841, 77.9], [1842, 72.5], [1843, 75.5], [1844, 77.5], [1845, 91.4], [1846, 83.6], [1847, 82.3], [1848, 87.1], [1849, 100.0], [1850, 138.5], [1851, 77.6], [1852, 86.0], [1853, 107.5], [1854, 80.9], [1855, 74.8], [1856, 77.1], [1857, 102.8], [1858, 126.0], [1859, 113.3], [1860, 135.4], [1861, 136.3], [1862, 177.8], [1863, 165.0], [1864, 223.8], [1865, 422.3], [1866, 1326.9], [1867, 638.1]] },
    edo: { label: "江戸", unit: "両／石", kind: "幕府の公定換算価格", source: "S21", points: [[1652, 0.63], [1653, 0.68], [1654, 0.66], [1655, 0.69], [1656, 0.69], [1657, 0.7], [1658, 0.84], [1659, 0.84], [1660, 1.4], [1661, 0.71], [1662, 0.66], [1663, 0.93], [1664, 0.93], [1665, 0.99], [1666, 1.06], [1667, 1.17], [1668, 1.17], [1669, 1.21], [1670, 1.01], [1671, 0.89], [1672, 0.96], [1673, 1.01], [1674, 1.17], [1675, 1.09], [1676, 0.91], [1677, 0.79], [1678, 0.76], [1679, 0.96], [1680, 1.34], [1681, 1.41], [1682, 0.84], [1683, 0.7], [1684, 0.71], [1685, 0.73], [1686, 0.86], [1687, 0.86], [1688, 0.79], [1689, 0.81], [1690, 0.76], [1691, 0.67], [1692, 0.81], [1693, 0.74], [1694, 0.83], [1695, 0.93], [1696, 1.11], [1697, 1.04], [1698, 1.2], [1699, 1.39], [1700, 1.24], [1701, 1.37], [1702, 1.29], [1703, 1.19], [1704, 1.13], [1705, 1.01], [1706, 1.1], [1707, 1.14], [1708, 1.06], [1709, 1.01], [1710, 0.94], [1711, 1.14], [1712, 1.51], [1713, 1.57], [1714, 2.24], [1715, 1.74], [1716, 2.09], [1717, 2.15], [1718, 1.81], [1719, 0.91], [1720, 1.15], [1721, 1.41], [1722, 0.86], [1723, 0.73], [1724, 0.73], [1725, 0.87], [1726, 0.8], [1727, 0.73], [1728, 0.71], [1729, 0.65], [1730, 0.61], [1731, 0.82], [1732, 1.04], [1733, 0.81], [1734, 0.69], [1735, 0.73], [1736, 0.84], [1737, 1.01], [1738, 1.56], [1739, 1.19], [1740, 1.34], [1741, 1.16], [1742, 1.21], [1743, 0.95], [1744, 0.87], [1745, 1.08], [1746, 1.19], [1747, 1.16], [1748, 1.18], [1749, 1.21], [1750, 1.04], [1751, 0.99], [1752, 0.73], [1753, 0.74], [1754, 1.03], [1755, 1.31], [1756, 1.21], [1757, 1.23], [1758, 1.16], [1759, 0.89], [1760, 0.84], [1761, 0.99], [1762, 1.11], [1763, 1.11], [1764, 1.0], [1765, 1.14], [1766, 1.25], [1767, 1.14], [1768, 1.14], [1769, 1.05], [1770, 1.11], [1771, 1.09], [1772, 1.05], [1773, 0.83], [1774, 0.91], [1775, 1.07], [1776, 1.12], [1777, 1.08], [1778, 1.02], [1779, 0.93], [1780, 0.91], [1781, 1.01], [1782, 1.14], [1783, 1.35], [1784, 1.09], [1785, 1.12], [1786, 1.43], [1787, 1.23], [1788, 1.08], [1789, 0.96], [1790, 0.97], [1791, 1.28], [1792, 1.21], [1793, 1.15], [1794, 1.0], [1795, 1.11], [1796, 1.04], [1797, 1.05], [1798, 1.01], [1799, 1.09], [1800, 1.23], [1801, 1.11], [1802, 1.08], [1803, 0.91], [1804, 0.86], [1805, 0.89], [1806, 0.93], [1807, 1.02], [1808, 1.23], [1809, 0.98], [1810, 0.88], [1811, 0.86], [1812, 0.87], [1813, 0.93], [1814, 0.98], [1815, 0.96], [1816, 1.09], [1817, 1.04], [1818, 0.89], [1819, 0.86], [1820, 0.89], [1821, 1.09], [1822, 1.02], [1823, 0.97], [1824, 1.01], [1825, 1.12], [1826, 1.0], [1827, 0.88], [1828, 1.16], [1829, 1.15], [1830, 1.17], [1831, 1.14], [1832, 1.11], [1833, 1.56], [1834, 1.43], [1835, 1.53], [1836, 3.03], [1837, 2.0], [1838, 2.03], [1839, 1.2], [1840, 1.17], [1841, 1.17], [1842, 1.11], [1843, 1.11], [1844, 1.49], [1845, 1.43], [1846, 1.77], [1847, 1.26], [1848, 1.17], [1849, 1.6], [1850, 1.66], [1851, 1.26], [1852, 1.49], [1853, 1.86], [1854, 2.06], [1855, 1.86], [1856, 1.91], [1857, 1.69], [1858, 1.89], [1859, 1.77], [1860, 1.4], [1861, 2.11], [1862, 2.09], [1863, 2.23]] },
    osaka_early: { label: "大坂（17世紀前半）", unit: "銀匁／石", kind: "市場価格", source: "S23", points: [[1600, 9.41], [1601, 12.46], [1602, 24.78], [1603, 19.5], [1605, 15.15], [1607, 22.73], [1608, 18.34], [1609, 20.0], [1610, 14.89], [1611, 18.18], [1612, 15.6], [1613, 18.33], [1614, 16.29], [1615, 28.78], [1616, 25.9], [1617, 17.55], [1618, 18.34], [1619, 22.35], [1620, 27.93], [1621, 35.46], [1622, 30.54], [1623, 27.92], [1624, 25.92], [1625, 20.63], [1626, 26.26], [1627, 33.18], [1628, 27.43], [1629, 24.41], [1630, 24.43], [1631, 24.57], [1632, 29.8], [1633, 29.35], [1634, 34.68], [1635, 40.35], [1636, 47.87], [1637, 59.4], [1638, 50.41], [1639, 33.5], [1640, 33.0], [1641, 48.5], [1642, 57.0], [1643, 37.5], [1644, 31.0], [1645, 30.0], [1646, 27.0], [1647, 24.5], [1648, 28.0], [1649, 29.3], [1650, 39.0]] }
  },

  // 各地の米価の時期別平均（v1.6追加）：岩橋（1981）付表1の年次値を本サイトで期間平均した算出値。n=平均に使った年数
  edo_rice_regional: {
    periods: ["〜1700年", "1701〜1750年", "1751〜1800年", "1801〜1850年", "1851〜1867年"],
    source: "S21",
    rows: [
      { name: "大坂（堂島市場）", kind: "市場価格", unit: "monme", cells: [null, { mean: 69.4, n: 50 }, { mean: 62.5, n: 50 }, { mean: 73.1, n: 50 }, { mean: 239.5, n: 17 }] },
      { name: "近江・大津", kind: "市場価格", unit: "monme", cells: [null, { mean: 62.5, n: 12 }, { mean: 59.0, n: 50 }, { mean: 71.8, n: 50 }, { mean: 221.8, n: 17 }] },
      { name: "播州農村", kind: "市場価格", unit: "monme", cells: [null, { mean: 68.5, n: 50 }, { mean: 62.5, n: 50 }, { mean: 76.3, n: 50 }, { mean: 209.6, n: 17 }] },
      { name: "福知山", kind: "藩の公定換算価格", unit: "monme", cells: [{ mean: 59.8, n: 5 }, { mean: 61.3, n: 50 }, { mean: 59.2, n: 50 }, { mean: 70.2, n: 50 }, { mean: 249.1, n: 17 }] },
      { name: "広島", kind: "商人の帳簿価格", unit: "monme", cells: [{ mean: 39.1, n: 81 }, { mean: 69.8, n: 50 }, { mean: 64.8, n: 50 }, { mean: 76.0, n: 50 }, { mean: 97.8, n: 8 }] },
      { name: "防長", kind: "藩の公定換算価格", unit: "monme", cells: [null, { mean: 65.6, n: 47 }, { mean: 58.2, n: 50 }, { mean: 70.1, n: 50 }, { mean: 149.2, n: 17 }] },
      { name: "佐賀", kind: "藩の公定換算価格", unit: "monme", cells: [null, { mean: 60.5, n: 49 }, { mean: 54.6, n: 50 }, { mean: 68.1, n: 50 }, { mean: 111.2, n: 11 }] },
      { name: "熊本", kind: "藩の公定換算価格", unit: "monme", cells: [{ mean: 47.3, n: 13 }, { mean: 65.5, n: 50 }, { mean: 58.4, n: 50 }, { mean: 70.9, n: 50 }, { mean: 199.7, n: 17 }] },
      { name: "江戸", kind: "幕府の公定換算価格", unit: "ryo", cells: [{ mean: 0.92, n: 49 }, { mean: 1.13, n: 50 }, { mean: 1.07, n: 50 }, { mean: 1.2, n: 50 }, { mean: 1.82, n: 13 }] },
      { name: "名古屋", kind: "藩の公定換算価格", unit: "ryo", cells: [{ mean: 0.89, n: 56 }, { mean: 1.26, n: 50 }, { mean: 1.2, n: 50 }, { mean: 1.31, n: 50 }, { mean: 2.74, n: 17 }] },
      { name: "信州・伊那", kind: "藩の公定換算価格", unit: "ryo", cells: [{ mean: 0.85, n: 10 }, { mean: 0.83, n: 50 }, { mean: 0.67, n: 50 }, { mean: 0.81, n: 50 }, { mean: 1.24, n: 13 }] },
      { name: "会津", kind: "藩の公定換算価格", unit: "ryo", cells: [{ mean: 0.47, n: 58 }, { mean: 0.83, n: 50 }, { mean: 0.81, n: 50 }, { mean: 0.83, n: 50 }, { mean: 1.07, n: 11 }] },
      { name: "出羽・庄内", kind: "藩の公定換算価格", unit: "ryo", cells: [null, { mean: 0.74, n: 50 }, { mean: 0.68, n: 50 }, { mean: 0.83, n: 50 }, { mean: 1.1, n: 12 }] },
    ]
  },

  // 三井文庫の小売価格・日雇賃の時期別平均（v1.6追加）：三井文庫（1989）第6〜8表の春・秋平均から年平均を出し、期間で平均した本サイトの算出値
  mitsui_period_prices: {
    source: "S22",
    kyoto: { label: "京都", periods: ["1713", "1741–1762", "1791–1817", "1818–1841", "1842–1871"], items: [
      { item: "白米", unit: "1石", cells: [{ mean: 151.51, n: 1 }, { mean: 73.9, n: 22 }, { mean: 77.3, n: 27 }, { mean: 90.3, n: 24 }, { mean: 239.2, n: 30 }] },
      { item: "塩", unit: "1石", cells: [{ mean: 29.33, n: 1 }, { mean: 18.1, n: 22 }, { mean: 6.4, n: 27 }, { mean: 6.7, n: 24 }, { mean: 15.0, n: 30 }] },
      { item: "味噌", unit: "10貫匁", cells: [{ mean: 31.74, n: 1 }, { mean: 15.9, n: 22 }, { mean: 17.5, n: 27 }, { mean: 22.3, n: 24 }, { mean: 58.5, n: 30 }] },
      { item: "醤油", unit: "1石", cells: [{ mean: 123.1, n: 1 }, { mean: 89.3, n: 22 }, { mean: 71.5, n: 27 }, { mean: 75.2, n: 24 }, { mean: 169.7, n: 30 }] },
      { item: "酢", unit: "1石", cells: [{ mean: 93.96, n: 1 }, { mean: 37.2, n: 22 }, { mean: 48.0, n: 27 }, { mean: 42.2, n: 24 }, { mean: 203.1, n: 30 }] },
      { item: "酒", unit: "1石", cells: [{ mean: 221.2, n: 1 }, { mean: 117.5, n: 22 }, { mean: 122.7, n: 27 }, { mean: 138.1, n: 24 }, { mean: 282.2, n: 30 }] },
      { item: "煎茶", unit: "1斤", cells: [{ mean: 1.28, n: 1 }, { mean: 1.0, n: 22 }, { mean: 1.2, n: 27 }, { mean: 0.9, n: 14 }, null] },
      { item: "煙草", unit: "1斤", cells: [{ mean: 2.17, n: 1 }, { mean: 1.8, n: 22 }, { mean: 1.9, n: 27 }, { mean: 1.8, n: 24 }, { mean: 3.6, n: 30 }] },
      { item: "薪", unit: "10貫匁", cells: [{ mean: 3.82, n: 1 }, { mean: 2.7, n: 22 }, { mean: 2.8, n: 27 }, { mean: 2.8, n: 24 }, { mean: 5.7, n: 30 }] },
      { item: "水油", unit: "1石", cells: [{ mean: 877.93, n: 1 }, { mean: 341.9, n: 22 }, { mean: 284.4, n: 27 }, { mean: 316.5, n: 24 }, { mean: 731.3, n: 30 }] },
      { item: "日雇賃", unit: "1人1日", cells: [{ mean: 1.19, n: 1 }, { mean: 0.9, n: 22 }, { mean: 0.9, n: 27 }, { mean: 1.0, n: 24 }, { mean: 1.2, n: 30 }] },
      { item: "蝋燭", unit: "100匁", cells: [null, { mean: 3.8, n: 22 }, { mean: 1.6, n: 27 }, { mean: 1.7, n: 24 }, { mean: 3.7, n: 30 }] },
      { item: "餅米", unit: "1石", cells: [null, { mean: 87.7, n: 22 }, { mean: 91.0, n: 27 }, { mean: 103.3, n: 22 }, { mean: 307.0, n: 30 }] },
      { item: "麦", unit: "1石", cells: [null, null, { mean: 99.1, n: 5 }, { mean: 101.6, n: 9 }, { mean: 221.6, n: 20 }] },
    ] },
    edo: { label: "江戸", periods: ["1710–1716", "1818–1841", "1842–1871"], items: [
      { item: "白米", unit: "1石", cells: [{ mean: 115.8, n: 4 }, { mean: 94.3, n: 24 }, { mean: 202.2, n: 30 }] },
      { item: "餅米", unit: "1石", cells: [{ mean: 112.8, n: 3 }, { mean: 104.8, n: 24 }, { mean: 234.8, n: 30 }] },
      { item: "塩", unit: "1石", cells: [{ mean: 43.5, n: 4 }, { mean: 19.2, n: 24 }, { mean: 58.7, n: 30 }] },
      { item: "味噌", unit: "10貫匁", cells: [{ mean: 17.5, n: 4 }, { mean: 15.2, n: 24 }, { mean: 34.9, n: 30 }] },
      { item: "醤油", unit: "1石", cells: [{ mean: 154.8, n: 4 }, { mean: 77.1, n: 24 }, { mean: 172.8, n: 30 }] },
      { item: "酢", unit: "1石", cells: [{ mean: 100.2, n: 4 }, { mean: 69.8, n: 24 }, { mean: 214.3, n: 30 }] },
      { item: "酒", unit: "1石", cells: [{ mean: 180.9, n: 4 }, { mean: 162.0, n: 24 }, { mean: 403.0, n: 30 }] },
      { item: "煎茶", unit: "1斤", cells: [{ mean: 0.9, n: 4 }, { mean: 0.8, n: 24 }, { mean: 1.3, n: 30 }] },
      { item: "煙草", unit: "1斤", cells: [{ mean: 2.6, n: 4 }, { mean: 1.2, n: 24 }, { mean: 2.0, n: 30 }] },
      { item: "炭", unit: "10貫匁", cells: [{ mean: 10.8, n: 4 }, { mean: 5.7, n: 24 }, { mean: 11.5, n: 30 }] },
      { item: "薪", unit: "10貫匁", cells: [{ mean: 3.6, n: 4 }, { mean: 2.0, n: 24 }, { mean: 2.8, n: 30 }] },
      { item: "水油", unit: "1石", cells: [{ mean: 467.7, n: 4 }, { mean: 347.4, n: 24 }, { mean: 707.7, n: 30 }] },
      { item: "蝋燭", unit: "100匁", cells: [{ mean: 3.0, n: 4 }, { mean: 1.7, n: 24 }, { mean: 3.3, n: 30 }] },
      { item: "日雇賃", unit: "1人1日", cells: [{ mean: 1.9, n: 4 }, { mean: 0.9, n: 24 }, { mean: 1.1, n: 30 }] },
      { item: "麦", unit: "1石", cells: [null, { mean: 132.3, n: 3 }, { mean: 200.4, n: 12 }] },
    ] },
    osaka: { label: "大坂", periods: ["1713", "1818–1841", "1842–1871"], items: [
      { item: "白米", unit: "1石", cells: [{ mean: 135.9, n: 1 }, { mean: 91.6, n: 24 }, { mean: 286.7, n: 30 }] },
      { item: "醤油", unit: "1石", cells: [{ mean: 120.0, n: 1 }, { mean: 88.1, n: 24 }, { mean: 204.4, n: 30 }] },
      { item: "酢", unit: "1石", cells: [{ mean: 90.0, n: 1 }, { mean: 59.8, n: 24 }, { mean: 137.3, n: 30 }] },
      { item: "酒", unit: "1石", cells: [{ mean: 201.87, n: 1 }, { mean: 149.5, n: 24 }, { mean: 284.7, n: 30 }] },
      { item: "炭", unit: "10貫匁", cells: [{ mean: 4.84, n: 1 }, { mean: 3.8, n: 24 }, { mean: 8.0, n: 30 }] },
      { item: "薪", unit: "10貫匁", cells: [{ mean: 5.43, n: 1 }, { mean: 3.9, n: 24 }, { mean: 8.6, n: 30 }] },
      { item: "水油", unit: "1石", cells: [{ mean: 772.92, n: 1 }, { mean: 341.9, n: 24 }, { mean: 864.2, n: 30 }] },
      { item: "餅米", unit: "1石", cells: [null, { mean: 106.2, n: 24 }, { mean: 297.2, n: 30 }] },
      { item: "塩", unit: "1石", cells: [null, { mean: 25.4, n: 24 }, { mean: 71.1, n: 30 }] },
      { item: "味噌", unit: "10貫匁", cells: [null, { mean: 17.8, n: 24 }, { mean: 40.6, n: 30 }] },
      { item: "煎茶", unit: "1斤", cells: [null, { mean: 1.1, n: 24 }, { mean: 1.6, n: 30 }] },
      { item: "煙草", unit: "1斤", cells: [null, { mean: 1.8, n: 24 }, { mean: 3.2, n: 30 }] },
      { item: "蝋燭", unit: "100匁", cells: [null, { mean: 1.6, n: 24 }, { mean: 3.1, n: 30 }] },
      { item: "麦", unit: "1石", cells: [null, { mean: 136.0, n: 4 }, { mean: 83.9, n: 10 }] },
    ] },
  },

  // 現代の基準価格（計算機の初期値）。公的統計に基づくものと、仮置き（provisional）を区別する
  modern_refs: {
    rice_5kg: { value: 4768, unit_label: "円（米5kg）", label: "総務省「小売物価統計調査」2025年平均・東京都区部", source: "S8", provisional: false },
    carpenter_day: { value: 30400, unit_label: "円（大工1日）", label: "国土交通省「公共工事設計労務単価」東京都・令和7年3月適用", source: "S7", provisional: false },
    soba: { value: 600, unit_label: "円（そば1杯）", label: "仮置きの値（公的統計がないため。店によって大きく異なります）", source: null, provisional: true },
    gold_g: { value: 12000, unit_label: "円（金1g）", label: "仮置きの値（日本銀行金融研究所貨幣博物館の資料が計算例に使った水準。実際の金価格は日々変動します）", source: "S1", provisional: true }
  }
};
