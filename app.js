// 両・文・匁 ― 日本史購買力データベース 共通ロジック・描画スクリプト
// すべての歴史数値・基準値は data.js の MONEY_DATA から取得する。

(function (global) {
  "use strict";

  const GRAMS_PER_KG = 1000;
  const PERCENT_DIVISOR = 100;
  const RICE_PACK_KG = 5; // modern_refs.rice_5kg の基準量（5kg）
  const RYO_PRESETS = [1, 10, 100, 1000];
  const SENRYO_TARGET_RYO = 1000;
  const TEASER_ITEMS = ["そば", "団子", "豆腐", "卵", "傘", "酒"];

  const NAV_ITEMS = [
    { id: "index", href: "index.html", label: "購買力計算機" },
    { id: "coins", href: "coins.html", label: "貨幣の仕様と重さ" },
    { id: "prices", href: "prices.html", label: "物価・賃金・相場" },
    { id: "medieval", href: "medieval.html", label: "中世の物価と賃金" },
    { id: "sources", href: "sources.html", label: "出典と解説" }
  ];

  // 数値フォーマット用ヘルパー
  function formatNumber(value, maxDecimals = 0, minDecimals = 0) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat("ja-JP", {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals
    }).format(value);
  }

  function formatYen(value) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat("ja-JP", {
      maximumFractionDigits: 0
    }).format(Math.round(value));
  }

  // 米1俵価格の表示（100円未満は小数2桁まで、以上は整数・桁区切り）
  function formatHyoPrice(value) {
    if (!Number.isFinite(value)) return "—";
    return value < 100 ? formatNumber(value, 2, 2) : formatNumber(value);
  }

  function sanitizeNonNegative(val, fallback = 0) {
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0) return fallback;
    return num;
  }

  // 純粋計算ロジック（Node からの単体検証にも対応）
  function getLateEdoRate(data) {
    return data.rates.reduce((latest, current) =>
      current.from_year > latest.from_year ? current : latest
    );
  }

  function getWagePersonDaysEntry(data) {
    return data.wages.find((w) => typeof w.person_days_per_ryo === "number");
  }

  function getSobaPriceEntry(data) {
    return data.prices.find((p) => p.calculator_key === "soba");
  }

  function calcPurchasingPower(data, params) {
    const ryo = sanitizeNonNegative(params.ryo, 0);
    const riceEntry =
      data.rice_kg_per_ryo.find((r) => r.period === params.ricePeriod) ||
      data.rice_kg_per_ryo[0];
    const rateEntry =
      data.rates.find((r) => String(r.from_year) === String(params.rateYear)) ||
      getLateEdoRate(data);
    const wageEntry = getWagePersonDaysEntry(data);
    const sobaEntry = getSobaPriceEntry(data);

    const rice5kgPrice = sanitizeNonNegative(
      params.rice5kgPrice,
      data.modern_refs.rice_5kg.value
    );
    const carpenterDayPrice = sanitizeNonNegative(
      params.carpenterDayPrice,
      data.modern_refs.carpenter_day.value
    );
    const sobaPrice = sanitizeNonNegative(
      params.sobaPrice,
      data.modern_refs.soba.value
    );

    const riceKg = ryo * riceEntry.kg;
    const riceYen = (riceKg / RICE_PACK_KG) * rice5kgPrice;

    const personDays = ryo * wageEntry.person_days_per_ryo;
    const wageYen = personDays * carpenterDayPrice;

    const mon = ryo * rateEntry.ryo_to_mon;
    const sobaCups = mon / sobaEntry.price_mon;
    const sobaYen = sobaCups * sobaPrice;

    return {
      ryo,
      riceEntry,
      rateEntry,
      wageEntry,
      sobaEntry,
      rice5kgPrice,
      carpenterDayPrice,
      sobaPrice,
      rice: {
        kg: riceKg,
        yen: riceYen
      },
      wage: {
        personDays,
        yen: wageYen
      },
      goods: {
        mon,
        cups: sobaCups,
        yen: sobaYen
      }
    };
  }

  function calcCoinMetalG(coin) {
    if (coin.fineness_pct === null || coin.fineness_pct === undefined) {
      return null;
    }
    return (coin.weight_g * coin.fineness_pct) / PERCENT_DIVISOR;
  }

  function calcCoinBatch(coin, rawCount) {
    const count = sanitizeNonNegative(rawCount, 0);
    const totalWeightG = coin.weight_g * count;
    const totalWeightKg = totalWeightG / GRAMS_PER_KG;
    const metalPerCoinG = calcCoinMetalG(coin);
    const totalMetalG = metalPerCoinG === null ? null : metalPerCoinG * count;
    const totalMetalKg = totalMetalG === null ? null : totalMetalG / GRAMS_PER_KG;
    return {
      count,
      totalWeightG,
      totalWeightKg,
      metalPerCoinG,
      totalMetalG,
      totalMetalKg
    };
  }

  // 1両あたりの枚数を額面文字列から導出（両建て・分建て貨幣のみ）
  function getCoinsPerRyo(coin) {
    const ryoMatch = coin.denom.match(/^(\d+)両$/);
    if (ryoMatch) {
      return 1 / Number(ryoMatch[1]);
    }
    const buMatch = coin.denom.match(/(\d+)枚で1両/);
    if (buMatch) {
      return Number(buMatch[1]);
    }
    return null;
  }

  function calcOneRyoBuys(priceMon, rateMon) {
    if (!Number.isFinite(priceMon) || priceMon <= 0) return 0;
    return Math.floor(rateMon / priceMon);
  }

  function uniqueSources(ids) {
    const seen = new Set();
    const result = [];
    ids.forEach((id) => {
      if (id && !seen.has(id)) {
        seen.add(id);
        result.push(id);
      }
    });
    return result;
  }

  // DOM 構築ユーティリティ
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, val] of Object.entries(attrs)) {
      if (val === null || val === undefined) continue;
      if (key === "className") {
        node.className = val;
      } else if (key === "textContent") {
        node.textContent = val;
      } else if (key === "dataset" && typeof val === "object") {
        for (const [dk, dv] of Object.entries(val)) {
          node.dataset[dk] = dv;
        }
      } else if (key.startsWith("on") && typeof val === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), val);
      } else {
        node.setAttribute(key, String(val));
      }
    }
    const list = Array.isArray(children) ? children : [children];
    list.forEach((child) => {
      if (child === null || child === undefined) return;
      if (typeof child === "string" || typeof child === "number") {
        node.appendChild(document.createTextNode(String(child)));
      } else {
        node.appendChild(child);
      }
    });
    return node;
  }

  function makeSourceLink(sourceId) {
    return el("a", {
      className: "source-link",
      href: `sources.html#${sourceId}`,
      textContent: sourceId,
      title: `出典 ${sourceId} の詳細を見る`
    });
  }

  function makeSourceLinksInline(sourceIds, prefix = "出典：") {
    const ids = uniqueSources(sourceIds);
    const wrap = el("span", { className: "source-list-inline" });
    wrap.appendChild(document.createTextNode(prefix));
    if (ids.length === 0) {
      wrap.appendChild(document.createTextNode("なし"));
      return wrap;
    }
    ids.forEach((id) => wrap.appendChild(makeSourceLink(id)));
    return wrap;
  }

  // 共通ヘッダー・フッター描画
  function renderLayout(data, activePage) {
    const header = document.getElementById("site-header");
    if (header) {
      header.innerHTML = "";
      const brand = el("a", { className: "site-brand", href: "index.html" }, [
        el("span", { className: "brand-title", textContent: data.meta.title }),
        el("span", {
          className: "brand-subtitle",
          textContent: data.meta.coverage
        })
      ]);

      const nav = el(
        "nav",
        { className: "site-nav", "aria-label": "メインナビゲーション" },
        NAV_ITEMS.map((item) =>
          el("a", {
            className: `nav-link${item.id === activePage ? " is-active" : ""}`,
            href: item.href,
            textContent: item.label,
            "aria-current": item.id === activePage ? "page" : null
          })
        )
      );

      header.appendChild(
        el("div", { className: "container header-inner" }, [brand, nav])
      );
    }

    const footer = document.getElementById("site-footer");
    if (footer) {
      footer.innerHTML = "";
      footer.appendChild(
        el("div", { className: "container footer-inner" }, [
          el("p", {
            style: "margin:0;",
            textContent:
              "出典は「出典と解説」ページにまとめています。各数値は参考用の推計値です。"
          }),
          el("a", { href: "sources.html", textContent: "出典と解説へ" })
        ])
      );
    }
  }

  // =========================================================
  // グラフ描画ヘルパー（v1.2追加：inline SVG、依存ライブラリなし）
  // =========================================================
  const SVG_NS = "http://www.w3.org/2000/svg";
  const SERIES_COLORS = ["#b83227", "#9a7022", "#2e6f8e", "#3d7a44", "#56636e", "#6b4fa0"];

  function svgEl(tag, attrs = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [key, val] of Object.entries(attrs)) {
      if (val === null || val === undefined) continue;
      if (key === "textContent") {
        node.textContent = val;
      } else {
        node.setAttribute(key, String(val));
      }
    }
    const list = Array.isArray(children) ? children : [children];
    list.forEach((child) => {
      if (child === null || child === undefined) return;
      node.appendChild(
        typeof child === "string" || typeof child === "number"
          ? document.createTextNode(String(child))
          : child
      );
    });
    return node;
  }

  // 折れ線グラフ。series: [{label, color, points: [{x, y, pointLabel?}]}]
  // opts: {xMin, xMax, yMin, yMax, yTicks, xTicks: [{v, lines: [..]}], endLabels, yUnit, ariaLabel}
  function buildLineChart(opts) {
    const W = 720;
    const H = 330;
    const m = { top: opts.yUnit ? 26 : 14, right: opts.endLabels ? 104 : 18, bottom: 40, left: 46 };
    const iw = W - m.left - m.right;
    const ih = H - m.top - m.bottom;
    const X = (v) => m.left + ((v - opts.xMin) / (opts.xMax - opts.xMin)) * iw;
    const Y = (v) => m.top + ih - ((v - opts.yMin) / (opts.yMax - opts.yMin)) * ih;

    const svg = svgEl("svg", {
      class: "svg-chart",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": opts.ariaLabel || ""
    });

    if (opts.yUnit) {
      svg.appendChild(svgEl("text", { x: m.left, y: 14, class: "chart-unit", textContent: opts.yUnit }));
    }

    opts.yTicks.forEach((t) => {
      svg.appendChild(svgEl("line", {
        x1: m.left, x2: m.left + iw, y1: Y(t), y2: Y(t),
        class: t === opts.yMin ? "chart-axis" : "chart-grid"
      }));
      svg.appendChild(svgEl("text", {
        x: m.left - 7, y: Y(t) + 4, "text-anchor": "end", class: "chart-tick",
        textContent: formatNumber(t)
      }));
    });

    opts.xTicks.forEach((t) => {
      const lines = t.lines || [t.label];
      const text = svgEl("text", { x: X(t.v), y: m.top + ih + 16, "text-anchor": "middle", class: "chart-tick" });
      lines.forEach((line, i) => {
        text.appendChild(svgEl("tspan", {
          x: X(t.v), dy: i === 0 ? "0" : "1.25em",
          class: i === 0 ? "" : "chart-tick-sub",
          textContent: line
        }));
      });
      svg.appendChild(text);
    });

    const endLabelQueue = [];
    opts.series.forEach((s) => {
      const pts = s.points.map((p) => `${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(" ");
      svg.appendChild(svgEl("polyline", {
        points: pts, fill: "none", stroke: s.color, "stroke-width": 2,
        "stroke-linejoin": "round", "stroke-linecap": "round"
      }));
      const pointRadius = opts.pointRadius === undefined ? 3.2 : opts.pointRadius;
      s.points.forEach((p) => {
        if (pointRadius > 0) {
          svg.appendChild(svgEl("circle", { cx: X(p.x), cy: Y(p.y), r: pointRadius, fill: s.color }));
        }
        if (p.pointLabel) {
          svg.appendChild(svgEl("text", {
            x: X(p.x), y: Y(p.y) - 9, "text-anchor": "middle", class: "chart-point-label",
            textContent: p.pointLabel
          }));
        }
      });
      if (opts.endLabels && s.points.length > 0 && !s.noEndLabel) {
        const last = s.points[s.points.length - 1];
        endLabelQueue.push({ x: X(last.x) + 8, y: Y(last.y), color: s.color, text: `${s.label} ${formatNumber(last.y, 1)}` });
      }
    });

    // 終端ラベルの重なり回避（近い値どうしは縦にずらす）
    if (endLabelQueue.length > 0) {
      const sorted = endLabelQueue.slice().sort((a, b) => a.y - b.y);
      const minGap = 13;
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].y < sorted[i - 1].y + minGap) {
          sorted[i].y = sorted[i - 1].y + minGap;
        }
      }
      const maxY = m.top + ih;
      if (sorted[sorted.length - 1].y > maxY) {
        let overflow = sorted[sorted.length - 1].y - maxY;
        for (let i = sorted.length - 1; i >= 0 && overflow > 0; i--) {
          const shift = Math.min(overflow, i === 0 ? overflow : Math.max(0, sorted[i].y - minGap - (i > 0 ? sorted[i - 1].y : m.top)));
          sorted[i].y -= shift;
          overflow -= shift;
        }
      }
      sorted.forEach((l) => {
        svg.appendChild(svgEl("text", {
          x: l.x, y: l.y + 4, class: "chart-end-label",
          fill: l.color,
          textContent: l.text
        }));
      });
    }

    return svg;
  }

  // 横棒グラフ。items: [{label, sub, value, display, color}]
  function buildHBarChart(items, opts = {}) {
    const W = 720;
    const labelW = opts.labelW || 205;
    const valueW = 118;
    const rowH = 42;
    const barArea = W - labelW - valueW;
    const max = Math.max(...items.map((i) => i.value));
    const H = items.length * rowH + 6;
    const svg = svgEl("svg", {
      class: "svg-chart",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": opts.ariaLabel || ""
    });
    items.forEach((item, idx) => {
      const cy = idx * rowH + rowH / 2 + 3;
      const labelText = svgEl("text", { x: labelW - 10, y: cy - 2, "text-anchor": "end", class: "chart-bar-label" });
      labelText.appendChild(svgEl("tspan", { x: labelW - 10, textContent: item.label }));
      if (item.sub) {
        labelText.appendChild(svgEl("tspan", { x: labelW - 10, dy: "1.3em", class: "chart-tick-sub", textContent: item.sub }));
      }
      svg.appendChild(labelText);
      const w = max > 0 ? (item.value / max) * barArea : 0;
      svg.appendChild(svgEl("rect", {
        x: labelW, y: cy - 10, width: Math.max(w, 1.5), height: 20,
        fill: item.color || "#b88a32", rx: 2
      }));
      svg.appendChild(svgEl("text", {
        x: labelW + w + 8, y: cy + 5, class: "chart-bar-value",
        textContent: item.display
      }));
    });
    return svg;
  }

  // 対数スケールの折れ線グラフ（v1.3追加）。価格のように桁が大きく変わる長期系列用。
  // opts: {xMin, xMax, logMin, logMax, yTicks: [{v, label}], eras: [{from, to, label}],
  //        points: [{x, y, pointLabel?, labelBelow?, labelAnchor?}], color, yUnit, ariaLabel}
  function buildLogLineChart(opts) {
    const W = 720;
    const H = 360;
    const m = { top: opts.yUnit ? 26 : 14, right: 18, bottom: 40, left: 54 };
    const iw = W - m.left - m.right;
    const ih = H - m.top - m.bottom;
    const X = (v) => m.left + ((v - opts.xMin) / (opts.xMax - opts.xMin)) * iw;
    const Y = (v) =>
      m.top + ih - ((Math.log10(v) - opts.logMin) / (opts.logMax - opts.logMin)) * ih;

    const svg = svgEl("svg", {
      class: "svg-chart",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": opts.ariaLabel || ""
    });

    if (opts.yUnit) {
      svg.appendChild(svgEl("text", { x: m.left, y: 14, class: "chart-unit", textContent: opts.yUnit }));
    }

    // 時代区分の帯（1つおきに薄く塗る）と区切り線・時代名
    if (opts.eras) {
      opts.eras.forEach((era, i) => {
        if (i % 2 === 1) {
          svg.appendChild(svgEl("rect", {
            x: X(era.from), y: m.top,
            width: Math.max(X(era.to) - X(era.from), 0), height: ih,
            fill: "rgba(184, 138, 50, 0.08)"
          }));
        }
        if (i > 0) {
          svg.appendChild(svgEl("line", {
            x1: X(era.from), x2: X(era.from), y1: m.top, y2: m.top + ih,
            class: "chart-grid"
          }));
        }
        svg.appendChild(svgEl("text", {
          x: (X(era.from) + X(era.to)) / 2, y: m.top + 15,
          "text-anchor": "middle", class: "chart-tick",
          textContent: era.label
        }));
      });
    }

    opts.yTicks.forEach((t) => {
      svg.appendChild(svgEl("line", {
        x1: m.left, x2: m.left + iw, y1: Y(t.v), y2: Y(t.v),
        class: t.v === 1 ? "chart-axis" : "chart-grid"
      }));
      svg.appendChild(svgEl("text", {
        x: m.left - 7, y: Y(t.v) + 4, "text-anchor": "end", class: "chart-tick",
        textContent: t.label
      }));
    });

    // 横軸：各データ点の年を目盛りにする（xTickYears 指定時はその年の点のみ）
    opts.points.forEach((p) => {
      if (opts.xTickYears && !opts.xTickYears.includes(p.x)) return;
      svg.appendChild(svgEl("text", {
        x: X(p.x), y: m.top + ih + 16, "text-anchor": "middle", class: "chart-tick",
        textContent: `${p.x}`
      }));
    });

    const pts = opts.points
      .map((p) => `${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`)
      .join(" ");
    svg.appendChild(svgEl("polyline", {
      points: pts, fill: "none", stroke: opts.color, "stroke-width": 2,
      "stroke-linejoin": "round", "stroke-linecap": "round"
    }));
    opts.points.forEach((p) => {
      svg.appendChild(svgEl("circle", { cx: X(p.x), cy: Y(p.y), r: 3.4, fill: opts.color }));
      if (p.pointLabel) {
        svg.appendChild(svgEl("text", {
          x: X(p.x), y: p.labelBelow ? Y(p.y) + 18 : Y(p.y) - 9,
          "text-anchor": p.labelAnchor || "middle", class: "chart-point-label",
          textContent: p.pointLabel
        }));
      }
    });

    return svg;
  }

  // 階段グラフ（v1.5追加）。20年平均のような「区間」データを、年々の値と誤読されないよう
  // 区間ごとに水平な線分で描き、区間の境目で段が変わる形にする。
  // series: [{label, color, intervals: [{start, end, y, label?}]}]
  // opts: {xMin, xMax, yMin, yMax, yTicks, xTicks: [{v, label}], yUnit, endLabels, ariaLabel}
  function buildStepChart(opts) {
    const W = 720;
    const H = 330;
    const m = { top: opts.yUnit ? 26 : 14, right: opts.endLabels ? 110 : 18, bottom: 40, left: 46 };
    const iw = W - m.left - m.right;
    const ih = H - m.top - m.bottom;
    const X = (v) => m.left + ((v - opts.xMin) / (opts.xMax - opts.xMin)) * iw;
    const Y = (v) => m.top + ih - ((v - opts.yMin) / (opts.yMax - opts.yMin)) * ih;

    const svg = svgEl("svg", {
      class: "svg-chart",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": opts.ariaLabel || ""
    });

    if (opts.yUnit) {
      svg.appendChild(svgEl("text", { x: m.left, y: 14, class: "chart-unit", textContent: opts.yUnit }));
    }

    opts.yTicks.forEach((t) => {
      svg.appendChild(svgEl("line", {
        x1: m.left, x2: m.left + iw, y1: Y(t), y2: Y(t),
        class: t === opts.yMin ? "chart-axis" : "chart-grid"
      }));
      svg.appendChild(svgEl("text", {
        x: m.left - 7, y: Y(t) + 4, "text-anchor": "end", class: "chart-tick",
        textContent: formatNumber(t)
      }));
    });

    opts.xTicks.forEach((t) => {
      svg.appendChild(svgEl("text", {
        x: X(t.v), y: m.top + ih + 16, "text-anchor": "middle", class: "chart-tick",
        textContent: t.label
      }));
    });

    const endLabelQueue = [];
    opts.series.forEach((s) => {
      let d = "";
      s.intervals.forEach((iv, i) => {
        if (i === 0) {
          d = `M ${X(iv.start).toFixed(1)} ${Y(iv.y).toFixed(1)}`;
        } else {
          // 区間の境目で縦に段を変える（start は前区間の end と一致する前提）
          d += ` L ${X(iv.start).toFixed(1)} ${Y(iv.y).toFixed(1)}`;
        }
        d += ` L ${X(iv.end).toFixed(1)} ${Y(iv.y).toFixed(1)}`;
      });
      svg.appendChild(svgEl("path", {
        d, fill: "none", stroke: s.color, "stroke-width": 2,
        "stroke-linejoin": "round", "stroke-linecap": "round"
      }));
      s.intervals.forEach((iv) => {
        const midX = (X(iv.start) + X(iv.end)) / 2;
        svg.appendChild(svgEl("circle", { cx: midX, cy: Y(iv.y), r: 2.4, fill: s.color }));
        if (iv.label) {
          svg.appendChild(svgEl("text", {
            x: midX, y: Y(iv.y) - 8, "text-anchor": "middle", class: "chart-point-label",
            textContent: iv.label
          }));
        }
      });
      if (opts.endLabels && s.intervals.length > 0) {
        const last = s.intervals[s.intervals.length - 1];
        endLabelQueue.push({ x: X(last.end) + 8, y: Y(last.y), color: s.color, text: `${s.label} ${formatNumber(last.y, 1)}` });
      }
    });

    // 終端ラベルの重なり回避（buildLineChartと同じ処理）
    if (endLabelQueue.length > 0) {
      const sorted = endLabelQueue.slice().sort((a, b) => a.y - b.y);
      const minGap = 13;
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].y < sorted[i - 1].y + minGap) {
          sorted[i].y = sorted[i - 1].y + minGap;
        }
      }
      const maxY = m.top + ih;
      if (sorted[sorted.length - 1].y > maxY) {
        let overflow = sorted[sorted.length - 1].y - maxY;
        for (let i = sorted.length - 1; i >= 0 && overflow > 0; i--) {
          const shift = Math.min(overflow, i === 0 ? overflow : Math.max(0, sorted[i].y - minGap - (i > 0 ? sorted[i - 1].y : m.top)));
          sorted[i].y -= shift;
          overflow -= shift;
        }
      }
      sorted.forEach((l) => {
        svg.appendChild(svgEl("text", {
          x: l.x, y: l.y + 4, class: "chart-end-label",
          fill: l.color,
          textContent: l.text
        }));
      });
    }

    return svg;
  }

  // =========================================================
  // 1. トップページ（index.html）: 購買力計算機
  // =========================================================
  function initIndexPage(data) {
    document.title = `${data.meta.title} | 江戸の1両は今のいくら？`;

    const coverageEl = document.getElementById("meta-coverage");
    if (coverageEl) {
      coverageEl.textContent = `対象範囲：${data.meta.coverage}`;
    }

    const metaNoteEl = document.getElementById("meta-note-text");
    if (metaNoteEl) {
      metaNoteEl.textContent = data.meta.note;
    }

    const ryoInput = document.getElementById("input-ryo");
    const presetContainer = document.getElementById("ryo-presets");
    const riceSelect = document.getElementById("select-rice-period");
    const rateSelect = document.getElementById("select-rate-era");
    const modernRefsGrid = document.getElementById("modern-refs-grid");
    const resetBtn = document.getElementById("btn-reset-modern");
    const cardsGrid = document.getElementById("standards-grid");

    // プリセットボタン生成
    presetContainer.innerHTML = "";
    const presetButtons = RYO_PRESETS.map((amount) => {
      const btn = el("button", {
        type: "button",
        className: "btn btn-preset",
        textContent: `${formatNumber(amount)}両`,
        dataset: { ryo: String(amount) },
        onClick: () => {
          ryoInput.value = String(amount);
          updateCalculator();
        }
      });
      presetContainer.appendChild(btn);
      return btn;
    });

    // 米基準の時期セレクト
    riceSelect.innerHTML = "";
    data.rice_kg_per_ryo.forEach((entry) => {
      riceSelect.appendChild(
        el("option", {
          value: entry.period,
          textContent: `${entry.label}（${entry.kg_note}）`
        })
      );
    });
    const defaultRice =
      data.rice_kg_per_ryo.find((r) => r.period === "edo_midlate") ||
      data.rice_kg_per_ryo[0];
    riceSelect.value = defaultRice.period;

    // 銭相場の時代セレクト
    rateSelect.innerHTML = "";
    data.rates.forEach((rate) => {
      rateSelect.appendChild(
        el("option", {
          value: String(rate.from_year),
          textContent: `${rate.label}：1両＝${formatNumber(rate.ryo_to_mon)}文`
        })
      );
    });
    const lateRate = getLateEdoRate(data);
    rateSelect.value = String(lateRate.from_year);

    // 現代の基準価格入力欄（rice_5kg, carpenter_day, soba）
    const refOrder = [
      { key: "rice_5kg", title: "現代の米価格" },
      { key: "carpenter_day", title: "現代の大工日当" },
      { key: "soba", title: "現代のそば価格" }
    ];
    const modernInputs = {};
    modernRefsGrid.innerHTML = "";

    refOrder.forEach(({ key, title }) => {
      const ref = data.modern_refs[key];
      const inputId = `input-modern-${key}`;
      const input = el("input", {
        type: "number",
        id: inputId,
        min: "0",
        step: "1",
        value: String(ref.value)
      });
      modernInputs[key] = input;

      const statusBadge = el("span", {
        className: `badge ${ref.provisional ? "badge-provisional" : "badge-official"}`,
        textContent: ref.provisional ? "仮置き・推定値" : "公的統計"
      });

      const descParts = [el("span", { textContent: ref.label })];
      if (ref.source) {
        descParts.push(document.createTextNode(" "));
        descParts.push(makeSourceLink(ref.source));
      }

      const box = el("div", { className: "modern-ref-item" }, [
        el("div", { className: "modern-ref-top" }, [
          el("label", {
            className: "control-label",
            for: inputId,
            textContent: title
          }),
          statusBadge
        ]),
        el("div", { className: "modern-ref-input-row" }, [
          input,
          el("span", { className: "modern-ref-unit", textContent: ref.unit_label })
        ]),
        el("p", { className: "modern-ref-desc" }, descParts)
      ]);
      modernRefsGrid.appendChild(box);
    });

    function syncPresetHighlight() {
      const currentVal = Number(ryoInput.value);
      presetButtons.forEach((btn) => {
        const match =
          ryoInput.value.trim() !== "" && Number(btn.dataset.ryo) === currentVal;
        btn.classList.toggle("is-selected", match);
      });
    }

    function updateCalculator() {
      syncPresetHighlight();
      const res = calcPurchasingPower(data, {
        ryo: ryoInput.value,
        ricePeriod: riceSelect.value,
        rateYear: rateSelect.value,
        rice5kgPrice: modernInputs.rice_5kg.value,
        carpenterDayPrice: modernInputs.carpenter_day.value,
        sobaPrice: modernInputs.soba.value
      });

      const riceRef = data.modern_refs.rice_5kg;
      const carpenterRef = data.modern_refs.carpenter_day;
      const sobaRef = data.modern_refs.soba;

      cardsGrid.innerHTML = "";

      // Card 1: 米基準
      const riceCard = el("article", { className: "standard-card is-rice" }, [
        el("div", {}, [
          el("div", { className: "card-tag-row" }, [
            el("span", { className: "card-tag", textContent: "基準 1" }),
            el("span", {
              className: "badge badge-official",
              textContent: res.riceEntry.label
            })
          ]),
          el("h3", { textContent: "米基準（主食の購買力）" }),
          el("p", { className: "card-value" }, [
            el("span", { textContent: formatYen(res.rice.yen) }),
            el("span", { className: "card-value-unit", textContent: "円" })
          ]),
          el("div", { className: "card-intermediate" }, [
            document.createTextNode("買えた米の量："),
            el("strong", {
              textContent: `${formatNumber(res.rice.kg, 1)} kg`
            }),
            el("span", {
              style: "display:block;font-size:0.8rem;color:var(--ink-muted);",
              textContent: `基準：1両＝${res.riceEntry.kg_note}`
            })
          ])
        ]),
        el("div", {}, [
          el("p", {
            className: "card-formula",
            textContent: `計算式：両数(${formatNumber(res.ryo, 4)}) × 1両あたり米量(${res.riceEntry.kg}kg) ÷ ${RICE_PACK_KG}kg × 現代の米${RICE_PACK_KG}kg価格(${formatYen(res.rice5kgPrice)}円)`
          }),
          el("div", { className: "card-footer" }, [
            makeSourceLinksInline([res.riceEntry.source, riceRef.source])
          ])
        ])
      ]);

      // Card 2: 賃金基準
      const wageCard = el("article", { className: "standard-card is-wage" }, [
        el("div", {}, [
          el("div", { className: "card-tag-row" }, [
            el("span", { className: "card-tag", textContent: "基準 2" }),
            el("span", {
              className: "badge badge-official",
              textContent: "大工の手間賃"
            })
          ]),
          el("h3", { textContent: "賃金基準（労働の対価）" }),
          el("p", { className: "card-value" }, [
            el("span", { textContent: formatYen(res.wage.yen) }),
            el("span", { className: "card-value-unit", textContent: "円" })
          ]),
          el("div", { className: "card-intermediate" }, [
            document.createTextNode("雇えた大工の延べ日数："),
            el("strong", {
              textContent: `${formatNumber(res.wage.personDays, 1)} 人日`
            }),
            el("span", {
              style: "display:block;font-size:0.8rem;color:var(--ink-muted);",
              textContent: res.wageEntry.amount
            })
          ])
        ]),
        el("div", {}, [
          el("p", {
            className: "card-formula",
            textContent: `計算式：両数(${formatNumber(res.ryo, 4)}) × 1両あたり大工手間(${res.wageEntry.person_days_per_ryo}人日) × 現代の大工日当(${formatYen(res.carpenterDayPrice)}円)`
          }),
          el("div", { className: "card-footer" }, [
            makeSourceLinksInline([res.wageEntry.source, carpenterRef.source])
          ])
        ])
      ]);

      // Card 3: 物品基準（そば）
      const goodsCard = el("article", { className: "standard-card is-goods" }, [
        el("div", {}, [
          el("div", { className: "card-tag-row" }, [
            el("span", { className: "card-tag", textContent: "基準 3" }),
            sobaRef.provisional
              ? el("span", {
                  className: "badge badge-provisional",
                  textContent: "現代価格：仮置き"
                })
              : null
          ]),
          el("h3", {
            textContent: `物品基準（${res.sobaEntry.item}の購買力）`
          }),
          el("p", { className: "card-value" }, [
            el("span", { textContent: formatYen(res.goods.yen) }),
            el("span", { className: "card-value-unit", textContent: "円" })
          ]),
          el("div", { className: "card-intermediate" }, [
            document.createTextNode("銭換算・購入可能数："),
            el("strong", {
              textContent: `${formatNumber(res.goods.mon, 1)} 文`
            }),
            document.createTextNode(" ／ "),
            el("strong", {
              textContent: `${formatNumber(res.goods.cups, 2)} 杯`
            }),
            el("span", {
              style: "display:block;font-size:0.8rem;color:var(--ink-muted);",
              textContent: `${res.rateEntry.label}（1両＝${formatNumber(res.rateEntry.ryo_to_mon)}文）、${res.sobaEntry.item}${res.sobaEntry.unit}＝${res.sobaEntry.price_mon}文`
            })
          ])
        ]),
        el("div", {}, [
          el("p", {
            className: "card-formula",
            textContent: `計算式：両数(${formatNumber(res.ryo, 4)}) × 銭相場(${formatNumber(res.rateEntry.ryo_to_mon)}文) ÷ 当時の${res.sobaEntry.item}(${res.sobaEntry.price_mon}文) × 現代の${res.sobaEntry.item}価格(${formatYen(res.sobaPrice)}円)`
          }),
          el("div", { className: "card-footer" }, [
            makeSourceLinksInline([
              res.rateEntry.source,
              res.sobaEntry.source,
              sobaRef.source
            ])
          ])
        ])
      ]);

      cardsGrid.appendChild(riceCard);
      cardsGrid.appendChild(wageCard);
      cardsGrid.appendChild(goodsCard);
    }

    ryoInput.addEventListener("input", updateCalculator);
    riceSelect.addEventListener("change", updateCalculator);
    rateSelect.addEventListener("change", updateCalculator);
    Object.values(modernInputs).forEach((inp) =>
      inp.addEventListener("input", updateCalculator)
    );
    resetBtn.addEventListener("click", () => {
      modernInputs.rice_5kg.value = String(data.modern_refs.rice_5kg.value);
      modernInputs.carpenter_day.value = String(
        data.modern_refs.carpenter_day.value
      );
      modernInputs.soba.value = String(data.modern_refs.soba.value);
      updateCalculator();
    });

    updateCalculator();

    // 明治への橋渡し（meiji_bridge）
    const meijiWrap = document.getElementById("meiji-bridge-content");
    if (meijiWrap) {
      meijiWrap.innerHTML = "";
      data.meiji_bridge.forEach((item) => {
        meijiWrap.appendChild(
          el("p", { style: "margin:0 0 0.4rem;" }, [
            document.createTextNode(item.text + " "),
            makeSourceLink(item.source)
          ])
        );
      });
    }

    // 1両で買えたもの ティーザー
    const teaserGrid = document.getElementById("teaser-grid");
    const teaserSub = document.getElementById("teaser-sub");
    if (teaserSub) {
      teaserSub.textContent = `${lateRate.label}（1両＝${formatNumber(lateRate.ryo_to_mon)}文）での目安`;
    }
    if (teaserGrid) {
      teaserGrid.innerHTML = "";
      const selectedItems = TEASER_ITEMS.map((name) =>
        data.prices.find((p) => p.item === name)
      ).filter(Boolean);

      selectedItems.forEach((p) => {
        const qty = calcOneRyoBuys(p.price_mon, lateRate.ryo_to_mon);
        teaserGrid.appendChild(
          el("div", { className: "teaser-card" }, [
            el("div", { className: "teaser-item", textContent: p.item }),
            el("div", {
              className: "teaser-qty",
              textContent: `約 ${formatNumber(qty)}（${p.unit}あたり${p.price_mon}文）`
            }),
            el("div", { className: "teaser-meta" }, [
              document.createTextNode(`${p.period}・${p.region} `),
              makeSourceLink(p.source)
            ])
          ])
        );
      });
    }
  }

  // =========================================================
  // 2. 貨幣ページ（coins.html）
  // =========================================================
  function initCoinsPage(data) {
    document.title = `貨幣の仕様と重さ | ${data.meta.title}`;

    // 丁銀の秤量注記をデータから動的に表示
    const choginSample = data.coins.find((c) => c.denom.includes("秤量"));
    const choginNoteEl = document.getElementById("chogin-callout");
    if (choginNoteEl && choginSample) {
      choginNoteEl.innerHTML = "";
      choginNoteEl.appendChild(
        el("strong", { textContent: "丁銀（秤量銀貨）の重さについての注意：" })
      );
      choginNoteEl.appendChild(
        document.createTextNode(
          ` 丁銀は枚数ではなく重さで価値を測る秤量貨幣です。表および計算機の「${choginSample.weight_g}g」は${choginSample.denom}に基づく目安であり、実際の個体にはばらつきがあります。 `
        )
      );
      choginNoteEl.appendChild(makeSourceLink(choginSample.source));
    }

    // 2-1. 貨幣スペック一覧表（金貨 / 銀貨 / 銭貨でグループ化）
    const tbody = document.getElementById("coins-tbody");
    const kindGroups = [
      { kind: "金貨", heading: "金貨（小判・大判）", badge: "badge-gold" },
      { kind: "銀貨", heading: "銀貨（丁銀・一分銀）", badge: "badge-silver" },
      { kind: "銭貨", heading: "銭貨（寛永通宝・天保通宝）", badge: "badge-copper" }
    ];

    tbody.innerHTML = "";
    kindGroups.forEach((group) => {
      const groupCoins = data.coins.filter((c) => c.kind === group.kind);
      if (groupCoins.length === 0) return;

      tbody.appendChild(
        el("tr", { className: "group-row" }, [
          el("th", { colspan: "8", scope: "colgroup" }, [
            el("span", {
              className: `badge ${group.badge}`,
              textContent: group.kind
            }),
            document.createTextNode(` ${group.heading}（${groupCoins.length}種）`)
          ])
        ])
      );

      groupCoins.forEach((coin) => {
        const metalG = calcCoinMetalG(coin);
        const isChogin = coin.denom.includes("秤量");
        const weightCell = el("td", { className: "num" }, [
          document.createTextNode(
            isChogin
              ? `約 ${formatNumber(coin.weight_g, 2)} g`
              : `${formatNumber(coin.weight_g, 2)} g`
          )
        ]);
        const finenessText =
          coin.fineness_pct === null
            ? "—"
            : `${formatNumber(coin.fineness_pct, 1)}%`;
        const metalText =
          metalG === null ? "—" : `${formatNumber(metalG, 2, 2)} g`;

        const noteChildren = [];
        if (coin.note) {
          noteChildren.push(document.createTextNode(coin.note));
        } else if (isChogin) {
          noteChildren.push(
            document.createTextNode("重さは目安（秤量貨幣）")
          );
        } else {
          noteChildren.push(document.createTextNode("—"));
        }

        const row = el("tr", {}, [
          el("td", { className: "nowrap" }, [
            el("strong", { textContent: coin.name })
          ]),
          el("td", { className: "nowrap" }, [
            document.createTextNode(coin.denom),
            isChogin
              ? el("span", { className: "approx-flag", textContent: "目安" })
              : null
          ]),
          el("td", {
            className: "num",
            textContent: `${coin.start_year}年`
          }),
          weightCell,
          el("td", { className: "num", textContent: finenessText }),
          el("td", { className: "num" }, [
            el("strong", { textContent: metalText }),
            metalG !== null
              ? el("span", {
                  style: "display:block;font-size:0.75rem;color:var(--ink-faint);",
                  textContent: coin.main_metal
                })
              : null
          ]),
          el("td", { className: "note-cell" }, noteChildren),
          el("td", { className: "nowrap" }, [makeSourceLink(coin.source)])
        ]);
        tbody.appendChild(row);
      });
    });

    // 2-2. 小判の純金含有量推移（v1.2：SVG折れ線グラフ・小判のみ・初鋳年順）
    const chartContainer = document.getElementById("koban-chart");
    const kobanList = data.coins
      .filter((c) => c.kind === "金貨" && c.name.includes("小判"))
      .slice()
      .sort((a, b) => a.start_year - b.start_year);

    if (chartContainer) {
      chartContainer.innerHTML = "";
      chartContainer.appendChild(
        buildLineChart({
          xMin: 0,
          xMax: kobanList.length - 1,
          yMin: 0,
          yMax: 16,
          yTicks: [0, 4, 8, 12, 16],
          yUnit: "純金量（g／枚）",
          ariaLabel: "小判の純金含有量の推移グラフ",
          xTicks: kobanList.map((c, i) => ({
            v: i,
            lines: [c.name.replace("小判", ""), `${c.start_year}年`]
          })),
          series: [
            {
              label: "純金量",
              color: "#9a7022",
              points: kobanList.map((c, i) => ({
                x: i,
                y: calcCoinMetalG(c),
                pointLabel: `${formatNumber(calcCoinMetalG(c), 2, 2)}`
              }))
            }
          ]
        })
      );
      const kobanSrc = document.getElementById("koban-chart-source");
      if (kobanSrc) {
        kobanSrc.appendChild(
          document.createTextNode(
            "横軸は初鋳年の順（間隔は年数に比例しません）。純金量は量目×品位で算出。"
          )
        );
        kobanSrc.appendChild(
          makeSourceLinksInline(uniqueSources(kobanList.map((c) => c.source)))
        );
      }
    }

    // 2-2b. 金銀比価の国際比較と外国の金貨（v1.2追加）
    const ratioContainer = document.getElementById("ratio-chart");
    if (ratioContainer && data.gold_silver_ratios) {
      ratioContainer.innerHTML = "";
      ratioContainer.appendChild(
        buildHBarChart(
          data.gold_silver_ratios.map((r) => ({
            label: r.label,
            sub: r.market,
            value: r.silver_per_gold,
            display: `1 : ${formatNumber(r.silver_per_gold, 2)}`,
            color: "#56636e"
          })),
          { ariaLabel: "金銀比価の国際比較グラフ" }
        )
      );
      const ratioSrc = document.getElementById("ratio-chart-source");
      if (ratioSrc) {
        ratioSrc.appendChild(
          document.createTextNode(
            "棒の長さは、金1gと交換できた銀の重さ（g）です。日本では金の価値が海外の約3分の1しかなく、この差が金貨流出を招きました。"
          )
        );
        ratioSrc.appendChild(
          makeSourceLinksInline(data.gold_silver_ratios.map((r) => r.source))
        );
      }
    }

    const notesContainer = document.getElementById("gold-outflow-notes");
    if (notesContainer && data.gold_outflow_notes) {
      notesContainer.innerHTML = "";
      data.gold_outflow_notes.forEach((n) => {
        const p = el("p", { className: "prose-note" }, [
          document.createTextNode(n.text + " ")
        ]);
        p.appendChild(makeSourceLink(n.source));
        notesContainer.appendChild(p);
      });
    }

    const foreignContainer = document.getElementById("foreign-gold-chart");
    if (foreignContainer && data.foreign_gold_coins) {
      const kobanPickNames = ["慶長小判", "天保小判", "万延小判"];
      const compareItems = [];
      kobanPickNames.forEach((name) => {
        const c = data.coins.find((coin) => coin.name === name);
        if (c) {
          compareItems.push({
            label: c.name,
            sub: `日本・${c.start_year}年`,
            value: calcCoinMetalG(c),
            display: `${formatNumber(calcCoinMetalG(c), 2, 2)} g`,
            color: "#b88a32"
          });
        }
      });
      data.foreign_gold_coins.forEach((c) => {
        const pure = calcCoinMetalG(c);
        compareItems.push({
          label: c.name,
          sub: `${c.country}・${c.years}`,
          value: pure,
          display: `${formatNumber(pure, 2, 2)} g`,
          color: "#2e6f8e"
        });
      });
      compareItems.sort((a, b) => b.value - a.value);
      foreignContainer.innerHTML = "";
      foreignContainer.appendChild(
        buildHBarChart(compareItems, { ariaLabel: "小判と外国金貨の純金量比較グラフ" })
      );
      const foreignSrc = document.getElementById("foreign-gold-source");
      if (foreignSrc) {
        foreignSrc.appendChild(
          document.createTextNode(
            "純金量は量目×品位で算出。金色の棒が日本の小判、青色の棒が外国の金貨です。"
          )
        );
        foreignSrc.appendChild(
          makeSourceLinksInline([
            ...kobanPickNames.map((name) => {
              const c = data.coins.find((coin) => coin.name === name);
              return c ? c.source : null;
            }),
            ...data.foreign_gold_coins.map((c) => c.source)
          ])
        );
      }

      const ftbody = document.getElementById("foreign-coins-tbody");
      if (ftbody) {
        ftbody.innerHTML = "";
        data.foreign_gold_coins.forEach((c) => {
          const pure = calcCoinMetalG(c);
          ftbody.appendChild(
            el("tr", {}, [
              el("td", { className: "nowrap" }, [
                el("strong", { textContent: c.name })
              ]),
              el("td", { className: "nowrap", textContent: c.country }),
              el("td", { className: "nowrap", textContent: c.years }),
              el("td", {
                className: "num",
                textContent: `${formatNumber(c.weight_g, 4)} g`
              }),
              el("td", {
                className: "num",
                textContent: `${formatNumber(c.fineness_pct, 1)}%`
              }),
              el("td", { className: "num" }, [
                el("strong", {
                  textContent: `${formatNumber(pure, 2, 2)} g`
                })
              ]),
              el("td", { textContent: c.note }),
              el("td", { className: "nowrap" }, [makeSourceLink(c.source)])
            ])
          );
        });
      }
    }

    // 2-3. 重量・含有金属計算機
    const coinSelect = document.getElementById("coin-select");
    const countInput = document.getElementById("coin-count");
    const senryoBtn = document.getElementById("btn-senryo");
    const senryoHint = document.getElementById("senryo-hint");
    const calcChoginWarn = document.getElementById("coin-calc-chogin-warn");
    const outWeightKg = document.getElementById("coin-out-weight-kg");
    const outWeightG = document.getElementById("coin-out-weight-g");
    const outMetalLabel = document.getElementById("coin-out-metal-label");
    const outMetalVal = document.getElementById("coin-out-metal-val");
    const outMetalSub = document.getElementById("coin-out-metal-sub");

    coinSelect.innerHTML = "";
    kindGroups.forEach((group) => {
      const groupCoins = data.coins.filter((c) => c.kind === group.kind);
      if (groupCoins.length === 0) return;
      const optgroup = el("optgroup", { label: group.heading });
      groupCoins.forEach((coin) => {
        optgroup.appendChild(
          el("option", {
            value: coin.name,
            textContent: `${coin.name}（${coin.denom}・${coin.start_year}年）`
          })
        );
      });
      coinSelect.appendChild(optgroup);
    });

    const defaultCoin =
      data.coins.find((c) => c.name === "天保小判") || data.coins[0];
    coinSelect.value = defaultCoin.name;

    function getSelectedCoin() {
      return (
        data.coins.find((c) => c.name === coinSelect.value) || data.coins[0]
      );
    }

    function updateCoinCalculator() {
      const coin = getSelectedCoin();
      const coinsPerRyo = getCoinsPerRyo(coin);
      const batch = calcCoinBatch(coin, countInput.value);

      // 千両箱プリセットボタンの挙動制御
      if (coinsPerRyo !== null) {
        const targetCount = SENRYO_TARGET_RYO * coinsPerRyo;
        senryoBtn.disabled = false;
        senryoBtn.textContent = `${formatNumber(SENRYO_TARGET_RYO)}両分（${formatNumber(targetCount)}枚）をセット`;
        senryoHint.textContent = `※貨幣のみの重さです（千両箱の木箱自体の重さは含みません）。`;
      } else {
        senryoBtn.disabled = true;
        senryoBtn.textContent = `${formatNumber(SENRYO_TARGET_RYO)}両分（両建て貨幣のみ対応）`;
        senryoHint.textContent =
          "※丁銀（秤量貨幣）や銭貨は時代・相場で換算枚数が変わるため、枚数を直接入力してください。";
      }

      // 丁銀注意表示
      if (coin.denom.includes("秤量")) {
        calcChoginWarn.hidden = false;
        calcChoginWarn.textContent = `注意：${coin.name}は秤量貨幣のため、1枚あたりの量目（${coin.denom}＝約${coin.weight_g}g）は目安値です。実際の重さとは前後します。`;
      } else {
        calcChoginWarn.hidden = true;
      }

      // 総重量出力
      const isChogin = coin.denom.includes("秤量");
      const prefix = isChogin ? "約 " : "";
      const kgText =
        batch.totalWeightKg >= 0.1 || batch.totalWeightKg === 0
          ? `${prefix}${formatNumber(batch.totalWeightKg, 1)} kg`
          : `${prefix}${formatNumber(batch.totalWeightKg, 3)} kg`;
      outWeightKg.textContent = kgText;
      outWeightG.textContent = `${prefix}${formatNumber(batch.totalWeightG, 2)} g（${formatNumber(batch.count)}枚 × ${formatNumber(coin.weight_g, 2)}g）`;

      // 主金属含有量出力
      outMetalLabel.textContent = `総${coin.main_metal}含有量`;
      if (batch.totalMetalG === null) {
        outMetalVal.textContent = "算出対象外";
        outMetalSub.textContent = `${coin.name}には品位（％）データが設定されていません（銅貨）。`;
      } else {
        outMetalVal.textContent =
          batch.totalMetalG >= GRAMS_PER_KG
            ? `${prefix}${formatNumber(batch.totalMetalKg, 1)} kg`
            : `${prefix}${formatNumber(batch.totalMetalG, 2, 2)} g`;
        outMetalSub.textContent = `${prefix}${formatNumber(batch.totalMetalG, 2, 2)} g（1枚あたり ${formatNumber(batch.metalPerCoinG, 2, 2)} g・品位 ${formatNumber(coin.fineness_pct, 1)}%）`;
      }
    }

    coinSelect.addEventListener("change", updateCoinCalculator);
    countInput.addEventListener("input", updateCoinCalculator);
    senryoBtn.addEventListener("click", () => {
      const coin = getSelectedCoin();
      const coinsPerRyo = getCoinsPerRyo(coin);
      if (coinsPerRyo !== null) {
        countInput.value = String(SENRYO_TARGET_RYO * coinsPerRyo);
        updateCoinCalculator();
      }
    });

    document.querySelectorAll("[data-coin-count]").forEach((btn) => {
      btn.addEventListener("click", () => {
        countInput.value = btn.dataset.coinCount;
        updateCoinCalculator();
      });
    });

    updateCoinCalculator();
  }

  // =========================================================
  // 3. 物価・賃金・相場ページ（prices.html）
  // =========================================================
  function initPricesPage(data) {
    document.title = `物価・賃金・相場 | ${data.meta.title}`;

    const metaNoteEl = document.getElementById("prices-meta-note");
    if (metaNoteEl) {
      metaNoteEl.textContent = data.meta.note;
    }

    const lateRate = getLateEdoRate(data);
    const captionEl = document.getElementById("prices-caption");
    if (captionEl) {
      captionEl.textContent = `「1両で買える目安」は${lateRate.label}の公定相場（1両＝${formatNumber(lateRate.ryo_to_mon)}文）を基準に、端数切り捨て（整数）で算出しています。`;
    }

    const colRyoHeader = document.getElementById("th-one-ryo-buys");
    if (colRyoHeader) {
      colRyoHeader.textContent = `1両で買える目安（${formatNumber(lateRate.ryo_to_mon)}文・記載単位あたり）`;
    }

    const filterInput = document.getElementById("prices-filter");
    const filterCount = document.getElementById("prices-count");
    const pricesTbody = document.getElementById("prices-tbody");
    const sortPriceBtn = document.getElementById("sort-price-btn");
    const sortIndicator = document.getElementById("sort-price-indicator");
    const thPrice = document.getElementById("th-price-mon");

    // sortMode: "default" | "asc" | "desc"
    let sortMode = "default";

    function renderPricesTable() {
      const query = filterInput.value.trim().toLowerCase();
      let rows = data.prices.filter((item) => {
        if (!query) return true;
        return [item.item, item.unit, item.period, item.region, item.source_doc]
          .join(" ")
          .toLowerCase()
          .includes(query);
      });

      if (sortMode === "asc") {
        rows = rows.slice().sort((a, b) => a.price_mon - b.price_mon);
      } else if (sortMode === "desc") {
        rows = rows.slice().sort((a, b) => b.price_mon - a.price_mon);
      }

      filterCount.textContent = `${data.prices.length}件中 ${rows.length}件表示`;
      pricesTbody.innerHTML = "";

      if (rows.length === 0) {
        pricesTbody.appendChild(
          el("tr", {}, [
            el("td", {
              colspan: "8",
              textContent: "条件に一致する品目が見つかりませんでした。"
            })
          ])
        );
        return;
      }

      rows.forEach((item) => {
        const qty = calcOneRyoBuys(item.price_mon, lateRate.ryo_to_mon);
        pricesTbody.appendChild(
          el("tr", {}, [
            el("td", { className: "nowrap" }, [
              el("strong", { textContent: item.item })
            ]),
            el("td", { className: "nowrap", textContent: item.unit }),
            el("td", {
              className: "num",
              textContent: `${formatNumber(item.price_mon)} 文`
            }),
            el("td", { className: "num" }, [
              el("strong", { textContent: formatNumber(qty) })
            ]),
            el("td", { className: "nowrap", textContent: item.period }),
            el("td", { className: "nowrap", textContent: item.region }),
            el("td", { textContent: item.source_doc }),
            el("td", { className: "nowrap" }, [makeSourceLink(item.source)])
          ])
        );
      });
    }

    sortPriceBtn.addEventListener("click", () => {
      if (sortMode === "default") {
        sortMode = "asc";
        sortIndicator.textContent = "▲";
        thPrice.setAttribute("aria-sort", "ascending");
      } else if (sortMode === "asc") {
        sortMode = "desc";
        sortIndicator.textContent = "▼";
        thPrice.setAttribute("aria-sort", "descending");
      } else {
        sortMode = "default";
        sortIndicator.textContent = "↕";
        thPrice.setAttribute("aria-sort", "none");
      }
      renderPricesTable();
    });

    filterInput.addEventListener("input", renderPricesTable);
    renderPricesTable();

    // 賃金テーブル
    const wagesTbody = document.getElementById("wages-tbody");
    wagesTbody.innerHTML = "";
    data.wages.forEach((w) => {
      wagesTbody.appendChild(
        el("tr", {}, [
          el("td", { className: "nowrap" }, [
            el("strong", { textContent: w.item })
          ]),
          el("td", { className: "nowrap", textContent: w.amount }),
          el("td", { textContent: w.detail }),
          el("td", { className: "nowrap" }, [makeSourceLink(w.source)])
        ])
      );
    });

    // 公定相場テーブル
    const ratesTbody = document.getElementById("rates-tbody");
    ratesTbody.innerHTML = "";
    data.rates.forEach((r) => {
      ratesTbody.appendChild(
        el("tr", {}, [
          el("td", { className: "nowrap" }, [
            el("strong", { textContent: r.label })
          ]),
          el("td", { className: "num", textContent: `${r.from_year}年〜` }),
          el("td", {
            className: "num",
            textContent: `${formatNumber(r.ryo_to_silver_momme)} 匁`
          }),
          el("td", {
            className: "num",
            textContent: `${formatNumber(r.ryo_to_mon)} 文`
          }),
          el("td", { className: "nowrap" }, [makeSourceLink(r.source)])
        ])
      );
    });

    // 米の購買力テーブル
    const riceTbody = document.getElementById("rice-tbody");
    riceTbody.innerHTML = "";
    data.rice_kg_per_ryo.forEach((r) => {
      riceTbody.appendChild(
        el("tr", {}, [
          el("td", { className: "nowrap" }, [
            el("strong", { textContent: r.label })
          ]),
          el("td", {
            className: "num",
            textContent: `${formatNumber(r.kg, 1)} kg`
          }),
          el("td", { textContent: r.kg_note }),
          el("td", { className: "nowrap" }, [makeSourceLink(r.source)])
        ])
      );
    });

    // ---- 明治の価格・賃金（v1.1追加） ----
    function formatYenExact(v) {
      return `${String(v)} 円`;
    }

    // 1878年・柏原村の賃金（中村家勘定帳）
    const mw = data.meiji_wages_1878;
    if (mw) {
      const h = document.getElementById("meiji-wages-1878-heading");
      if (h) h.textContent = mw.heading;
      const c = document.getElementById("meiji-wages-1878-caveat");
      if (c) c.textContent = mw.caveat;
      const tb = document.getElementById("meiji-wages-1878-tbody");
      if (tb) {
        tb.innerHTML = "";
        mw.entries.forEach((e) => {
          tb.appendChild(
            el("tr", {}, [
              el("td", { className: "nowrap" }, [
                el("strong", { textContent: e.item })
              ]),
              el("td", { className: "nowrap", textContent: e.amount }),
              el("td", { textContent: e.detail }),
              el("td", { className: "nowrap" }, [makeSourceLink(mw.source)])
            ])
          );
        });
      }
    }

    // 1891年・濃尾地震直後の名古屋（災害時価格）
    const mn = data.meiji_nagoya_1891;
    if (mn) {
      const h = document.getElementById("meiji-nagoya-1891-heading");
      if (h) h.textContent = mn.heading;
      const c = document.getElementById("meiji-nagoya-1891-caveat");
      if (c) c.textContent = mn.caveat;
      const tb = document.getElementById("meiji-nagoya-1891-tbody");
      if (tb) {
        tb.innerHTML = "";
        mn.entries.forEach((e) => {
          tb.appendChild(
            el("tr", {}, [
              el("td", { className: "nowrap" }, [
                el("strong", { textContent: e.item })
              ]),
              el("td", { className: "nowrap", textContent: e.kind }),
              el("td", { className: "nowrap", textContent: e.amount }),
              el("td", { textContent: e.detail }),
              el("td", { className: "nowrap" }, [makeSourceLink(mn.source)])
            ])
          );
        });
      }
    }

    // LTES品目別基準価格（第I期=1879年基準／第II期=1892年基準）
    function renderLtesTable(tbodyId, baseYear) {
      const tb = document.getElementById(tbodyId);
      if (!tb || !data.meiji_ltes_prices) return;
      tb.innerHTML = "";
      data.meiji_ltes_prices
        .filter((e) => e.base_year === baseYear)
        .forEach((e) => {
          tb.appendChild(
            el("tr", {}, [
              el("td", { className: "nowrap" }, [
                el("strong", { textContent: e.item })
              ]),
              el("td", { className: "nowrap", textContent: e.unit }),
              el("td", { textContent: e.detail }),
              el("td", {
                className: "num",
                textContent: formatYenExact(e.price_yen)
              }),
              el("td", { className: "nowrap" }, [makeSourceLink(e.source)])
            ])
          );
        });
    }
    renderLtesTable("ltes-p1-tbody", 1879);
    renderLtesTable("ltes-p2-tbody", 1892);
    renderLtesTable("ltes-p2-1905-tbody", 1905);
    renderLtesTable("ltes-p2-1914-tbody", 1914);

    // ---- グラフ（v1.2追加） ----
    // 時期別・1両で買えた米の量（点データのため棒グラフ。線では結ばない）
    const riceChart = document.getElementById("rice-chart");
    if (riceChart) {
      riceChart.innerHTML = "";
      riceChart.appendChild(
        buildHBarChart(
          data.rice_kg_per_ryo.map((r) => ({
            label: r.label,
            sub: r.kg_note,
            value: r.kg,
            display: `${formatNumber(r.kg, 1)} kg`,
            color: "#3d7a44"
          })),
          { ariaLabel: "時期別・1両で買えた米の量の棒グラフ", labelW: 150 }
        )
      );
      const riceSrc = document.getElementById("rice-chart-source");
      if (riceSrc) {
        riceSrc.appendChild(
          document.createTextNode(
            "幕末の値は目安の幅（約15〜30kg）の中央値22.5kgで計算しています。時期ごとの事例値のため、棒グラフで示し線では結んでいません。"
          )
        );
        riceSrc.appendChild(
          makeSourceLinksInline(data.rice_kg_per_ryo.map((r) => r.source))
        );
      }
    }

    // LTES年次価格指数の折れ線グラフ
    function renderLtesIndexChart(containerId, sourceId, block, yMax, yTicks) {
      const container = document.getElementById(containerId);
      if (!container || !block) return;
      container.innerHTML = "";
      container.appendChild(
        buildLineChart({
          xMin: block.years[0],
          xMax: block.years[block.years.length - 1],
          yMin: 0,
          yMax,
          yTicks,
          yUnit: `価格指数（${block.base_year}年＝100）`,
          endLabels: true,
          ariaLabel: `LTES品目別価格指数の推移（${block.base_year}年基準）`,
          xTicks: block.years
            .filter((y, i) => i % 3 === 0 || i === block.years.length - 1)
            .map((y) => ({ v: y, lines: [`${y}`] })),
          series: block.series.map((s, i) => ({
            label: s.item,
            color: SERIES_COLORS[i % SERIES_COLORS.length],
            points: s.values.map((v, j) => ({ x: block.years[j], y: v }))
          }))
        })
      );
      const srcEl = document.getElementById(sourceId);
      if (srcEl) {
        srcEl.appendChild(
          document.createTextNode(
            "LTES第8巻『物価』第4表の年次価格指数を、公式Excelファイルから機械抽出しました。"
          )
        );
        srcEl.appendChild(makeSourceLinksInline([block.source]));
      }
    }
    if (data.ltes_index_series) {
      renderLtesIndexChart(
        "ltes-index-p1-chart",
        "ltes-index-p1-source",
        data.ltes_index_series.p1,
        200,
        [0, 50, 100, 150, 200]
      );
      renderLtesIndexChart(
        "ltes-index-p2-chart",
        "ltes-index-p2-source",
        data.ltes_index_series.p2,
        350,
        [0, 100, 200, 300]
      );
      renderLtesIndexChart(
        "ltes-index-p2-1905-chart",
        "ltes-index-p2-1905-source",
        data.ltes_index_series.p2_1905,
        200,
        [0, 50, 100, 150, 200]
      );
      renderLtesIndexChart(
        "ltes-index-p2-1914-chart",
        "ltes-index-p2-1914-source",
        data.ltes_index_series.p2_1914,
        600,
        [0, 100, 200, 300, 400, 500, 600]
      );
    }

    // ---- 江戸の米価の年次系列と各地の時期別平均（v1.6追加） ----
    const edoRice = data.edo_rice_series;
    if (edoRice) {
      const chartEl = document.getElementById("edo-rice-chart");
      if (chartEl) {
        chartEl.innerHTML = "";
        chartEl.appendChild(
          buildLineChart({
            xMin: 1600,
            xMax: 1870,
            yMin: 0,
            yMax: 1400,
            yTicks: [0, 200, 400, 600, 800, 1000, 1200, 1400],
            yUnit: "米1石の価格（銀匁）",
            endLabels: true,
            pointRadius: 0,
            ariaLabel: "大坂・堂島と江戸の米価の推移（1600〜1867年）の折れ線グラフ",
            xTicks: [1600, 1650, 1700, 1750, 1800, 1850].map((y) => ({ v: y, lines: [`${y}`] })),
            series: [
              {
                label: "大坂（17世紀前半）",
                color: "#8aa87e",
                noEndLabel: true,
                points: edoRice.osaka_early.points.map(([x, y]) => ({ x, y }))
              },
              {
                label: "大坂・堂島",
                color: "#3d7a44",
                points: edoRice.osaka.points.map(([x, y]) => ({
                  x,
                  y,
                  pointLabel: x === 1866 ? "1866年 1,327匁" : undefined
                }))
              },
              {
                label: "江戸",
                color: "#b83227",
                points: edoRice.edo.points.map(([x, y]) => ({ x, y: Math.round(y * 600) / 10 }))
              }
            ]
          })
        );
      }
      const srcEl = document.getElementById("edo-rice-chart-source");
      if (srcEl) {
        srcEl.appendChild(
          document.createTextNode(
            "緑＝大坂・堂島、赤＝江戸、薄緑＝大坂（17世紀前半）。大坂・堂島（1701〜1867年）と江戸（1652〜1863年）は岩橋勝（1981）付表1の年次値、17世紀前半の大坂はKimura（1987）の年次値です。江戸は両建ての系列を公定相場1両＝銀60匁で換算して銀匁に揃えています（江戸の系列自体は幕府の公定換算価格です）。1651〜1700年の大坂は年次値がなく、線はつないでいません。"
          )
        );
        srcEl.appendChild(makeSourceLinksInline(["S21", "S23"]));
      }
    }

    const edoRegional = data.edo_rice_regional;
    if (edoRegional) {
      const tbody = document.getElementById("edo-rice-regional-tbody");
      if (tbody) {
        tbody.innerHTML = "";
        edoRegional.rows.forEach((r) => {
          tbody.appendChild(
            el("tr", {}, [
              el("td", { className: "nowrap", textContent: r.name }),
              el("td", { textContent: r.kind }),
              el("td", { className: "nowrap", textContent: r.unit === "ryo" ? "両／石" : "銀匁／石" }),
              ...r.cells.map((c) =>
                el("td", {
                  className: "num",
                  textContent: c ? formatNumber(c.mean, r.unit === "ryo" ? 2 : 1) : "―"
                })
              ),
              el("td", { className: "nowrap" }, [makeSourceLink(edoRegional.source)])
            ])
          );
        });
      }
    }

    // ---- 三井文庫の時期別価格表（v1.6追加） ----
    const mitsui = data.mitsui_period_prices;
    if (mitsui) {
      [
        ["kyoto", "mitsui-kyoto-wrap"],
        ["edo", "mitsui-edo-wrap"],
        ["osaka", "mitsui-osaka-wrap"]
      ].forEach(([city, wrapId]) => {
        const wrap = document.getElementById(wrapId);
        const block = mitsui[city];
        if (!wrap || !block) return;
        wrap.innerHTML = "";
        const periodLabel = (p) => (p.includes("–") ? p.replace("–", "〜") : `${p}年`);
        const thead = el("thead", {}, [
          el("tr", {}, [
            el("th", { scope: "col", textContent: "品目" }),
            el("th", { scope: "col", textContent: "単位" }),
            ...block.periods.map((p) =>
              el("th", { scope: "col", className: "num", textContent: periodLabel(p) })
            ),
            el("th", { scope: "col", textContent: "出典" })
          ])
        ]);
        const tbody = el("tbody", {});
        block.items.forEach((it) => {
          tbody.appendChild(
            el("tr", {}, [
              el("td", { className: "nowrap", textContent: it.item }),
              el("td", { className: "nowrap", textContent: it.unit }),
              ...it.cells.map((c) =>
                el("td", { className: "num", textContent: c ? formatNumber(c.mean, 1) : "―" })
              ),
              el("td", { className: "nowrap" }, [makeSourceLink(mitsui.source)])
            ])
          );
        });
        wrap.appendChild(el("table", { className: "data-table" }, [thead, tbody]));
      });
    }

    // ---- 米1俵価格の長期推移（v1.3追加、v1.4で全58点に差し替え） ----
    // グラフの値ラベルは主な点のみ（全点の値は下の表に掲載）。横軸の目盛りも間引く。
    const HYO_LABEL_YEARS = [1782, 1837, 1867, 1882, 1912, 1945, 1947, 1952, 1977];
    const HYO_TICK_YEARS = [1782, 1822, 1862, 1902, 1927, 1952, 1977];
    const hyo = data.rice_hyo_series;
    if (hyo) {
      const hyoTbody = document.getElementById("rice-hyo-tbody");
      if (hyoTbody) {
        hyoTbody.innerHTML = "";
        hyo.points.forEach((p) => {
          hyoTbody.appendChild(
            el("tr", {}, [
              el("td", { className: "num", textContent: `${p.year}年` }),
              el("td", { className: "nowrap", textContent: p.gengou || "" }),
              el("td", { className: "nowrap", textContent: p.era }),
              el("td", { className: "num" }, [
                el("strong", { textContent: `${formatHyoPrice(p.price_yen)} 円` })
              ]),
              el("td", { textContent: p.event || "" }),
              el("td", { className: "nowrap" }, [makeSourceLink(hyo.source)])
            ])
          );
        });
      }

      const hyoChart = document.getElementById("rice-hyo-chart");
      if (hyoChart) {
        hyoChart.innerHTML = "";
        hyoChart.appendChild(
          buildLogLineChart({
            xMin: 1782,
            xMax: 1977,
            logMin: -1,
            logMax: 5,
            yTicks: [
              { v: 0.1, label: "0.1" },
              { v: 1, label: "1" },
              { v: 10, label: "10" },
              { v: 100, label: "100" },
              { v: 1000, label: "1,000" },
              { v: 10000, label: "10,000" },
              { v: 100000, label: "100,000" }
            ],
            yUnit: "米1俵の価格（円）― 縦軸は対数目盛（1目盛で10倍）",
            ariaLabel: "米1俵価格の長期推移（1782〜1977年）の折れ線グラフ",
            eras: [
              { from: 1782, to: 1868, label: "江戸" },
              { from: 1868, to: 1912, label: "明治" },
              { from: 1912, to: 1926, label: "大正" },
              { from: 1926, to: 1977, label: "昭和" }
            ],
            color: "#3d7a44",
            xTickYears: HYO_TICK_YEARS,
            points: hyo.points.map((p) => ({
              x: p.year,
              y: p.price_yen,
              pointLabel: HYO_LABEL_YEARS.includes(p.year)
                ? formatHyoPrice(p.price_yen)
                : undefined,
              labelBelow: p.year === 1945 || p.year === 1947,
              labelAnchor:
                p.year === 1782 ? "start" : p.year === 1977 ? "end" : "middle"
            }))
          })
        );
        const hyoSrc = document.getElementById("rice-hyo-chart-source");
        if (hyoSrc) {
          hyoSrc.appendChild(
            document.createTextNode(
              "横軸は西暦年に比例しています。原表の全58点を結んでいます（点と点の間は直線でつないでおり、その間の実際の値動きを示すものではありません）。点が密なため、グラフの値ラベルと横軸の目盛りは主な点のみに間引いて表示しています（全点の値は下の表をご覧ください）。時代区分は年単位の目安です。"
            )
          );
          hyoSrc.appendChild(makeSourceLinksInline([hyo.source]));
        }
      }
    }
  }

  // =========================================================
  // 4. 中世ページ（medieval.html）: 京都・畿内の米価と賃金（v1.5追加）
  // このページでは円換算をしない。購買力は「日当で米が何kg買えたか」で示す。
  // =========================================================
  function initMedievalPage(data) {
    document.title = `中世の物価と賃金 | ${data.meta.title}`;

    const fmt1 = (v) => (v === null || v === undefined ? "―" : formatNumber(v, 1));

    // ---- 米価の長期推移（20年平均・区間データのため階段グラフ） ----
    const rp = data.medieval_rice_price_20yr;
    if (rp) {
      const chartEl = document.getElementById("medieval-rice-price-chart");
      if (chartEl) {
        chartEl.innerHTML = "";
        const LABEL_PERIODS = ["1240〜59年", "1280〜99年", "1520〜39年", "1580〜99年"];
        chartEl.appendChild(
          buildStepChart({
            xMin: 1240,
            xMax: 1600,
            yMin: 0,
            yMax: 15,
            yTicks: [0, 5, 10, 15],
            yUnit: "米価（文／升）― 20年平均",
            ariaLabel: "中世・京都の米価の長期推移（1240〜1599年、20年平均）の階段グラフ",
            xTicks: [1240, 1300, 1360, 1420, 1480, 1540, 1600].map((y) => ({ v: y, label: `${y}` })),
            series: [
              {
                label: "合成・京都米価",
                color: "#3d7a44",
                intervals: rp.intervals.map((iv) => ({
                  start: iv.start,
                  end: iv.end,
                  y: iv.composite,
                  label: LABEL_PERIODS.includes(iv.period) ? formatNumber(iv.composite, 1) : undefined
                }))
              }
            ]
          })
        );
        const srcEl = document.getElementById("medieval-rice-price-source");
        if (srcEl) {
          srcEl.appendChild(
            document.createTextNode(
              "各区間は20年間の平均値です。年々の値ではないため、区間ごとに水平な線分で描き、境目で段が変わる階段グラフにしています（主な区間にだけ値を表示しています。全区間の値は下の表をご覧ください）。合成系列は、東寺・矢野家文書、歴博データベース、山城・大和の3系統の系列を論文が合成したものです。"
            )
          );
          srcEl.appendChild(makeSourceLinksInline([rp.source]));
        }
      }

      const rpTbody = document.getElementById("medieval-rice-price-tbody");
      if (rpTbody) {
        rpTbody.innerHTML = "";
        rp.intervals.forEach((iv) => {
          rpTbody.appendChild(
            el("tr", {}, [
              el("td", { className: "nowrap" }, [
                el("strong", { textContent: iv.period })
              ]),
              el("td", { className: "num" }, [
                el("strong", { textContent: `${fmt1(iv.composite)} 文／升` })
              ]),
              el("td", { className: "num", textContent: fmt1(iv.ty) }),
              el("td", { className: "num", textContent: fmt1(iv.rh) }),
              el("td", { className: "num", textContent: fmt1(iv.yy) }),
              el("td", { className: "nowrap" }, [makeSourceLink(rp.source)])
            ])
          );
        });
      }
    }

    // ---- 大工の日当（個別記録27件） ----
    const cw = data.medieval_carpenter_wages;
    if (cw) {
      const cwTbody = document.getElementById("medieval-carpenter-tbody");
      if (cwTbody) {
        cwTbody.innerHTML = "";
        cw.records.forEach((r) => {
          cwTbody.appendChild(
            el("tr", {}, [
              el("td", { className: "num", textContent: `${r.year}年` }),
              el("td", { className: "nowrap" }, [
                el("strong", { textContent: r.wage })
              ]),
              el("td", { className: "nowrap", textContent: r.payment }),
              el("td", { className: "nowrap", textContent: r.temple }),
              el("td", { className: "nowrap", textContent: r.area }),
              el("td", { className: "nowrap" }, [makeSourceLink(cw.source)])
            ])
          );
        });
      }
    }

    // ---- 職種別・技能別の賃金水準 ----
    const wc = data.medieval_wage_clusters;
    if (wc) {
      const wcTbody = document.getElementById("medieval-clusters-tbody");
      if (wcTbody) {
        wcTbody.innerHTML = "";
        wc.items.forEach((it) => {
          wcTbody.appendChild(
            el("tr", {}, [
              el("td", { className: "nowrap" }, [
                el("strong", { textContent: it.job })
              ]),
              el("td", { textContent: it.wage }),
              el("td", { textContent: it.basis }),
              el("td", { className: "nowrap", textContent: it.period_area }),
              el("td", { className: "nowrap" }, [makeSourceLink(wc.source)])
            ])
          );
        });
      }
    }

    // ---- 日当で米が何kg買えたか（20年平均・階段グラフ） ----
    const rw = data.medieval_rice_wages_20yr;
    if (rw) {
      const chartEl = document.getElementById("medieval-rice-wages-chart");
      if (chartEl) {
        chartEl.innerHTML = "";
        const toIntervals = (key) =>
          rw.intervals.map((iv) => ({ start: iv.start, end: iv.end, y: iv[key] }));
        chartEl.appendChild(
          buildStepChart({
            xMin: 1260,
            xMax: 1600,
            yMin: 0,
            yMax: 20,
            yTicks: [0, 5, 10, 15, 20],
            yUnit: "日当で買えた米（kg／日）― 20年平均",
            endLabels: true,
            ariaLabel: "中世の日当で買えた米の量（1260〜1599年、20年平均）の階段グラフ",
            xTicks: [1260, 1320, 1380, 1440, 1500, 1560, 1600].map((y) => ({ v: y, label: `${y}` })),
            series: [
              { label: "大工", color: SERIES_COLORS[0], intervals: toIntervals("carpenter") },
              { label: "半熟練", color: SERIES_COLORS[1], intervals: toIntervals("semi") },
              { label: "非熟練", color: SERIES_COLORS[2], intervals: toIntervals("unskilled") }
            ]
          })
        );
        const srcEl = document.getElementById("medieval-rice-wages-source");
        if (srcEl) {
          srcEl.appendChild(
            document.createTextNode(
              "標準の名目賃金（大工100〜110文、半熟練50文、非熟練10文）を合成米価系列で割って米に換算した、論文の推計値です（1升＝約0.9405kgで換算）。各区間は20年間の平均値のため階段グラフで示しています。論文の表は1380〜99年の行を「1380-1299」と印字していますが、前後の区間から誤植と判断できるため、ここでは1380〜99年として掲載しています。"
            )
          );
          srcEl.appendChild(makeSourceLinksInline([rw.source]));
        }
      }

      const rwTbody = document.getElementById("medieval-rice-wages-tbody");
      if (rwTbody) {
        rwTbody.innerHTML = "";
        rw.intervals.forEach((iv) => {
          rwTbody.appendChild(
            el("tr", {}, [
              el("td", { className: "nowrap" }, [
                el("strong", { textContent: iv.period })
              ]),
              el("td", { className: "num", textContent: `${fmt1(iv.carpenter)} kg` }),
              el("td", { className: "num", textContent: `${fmt1(iv.semi)} kg` }),
              el("td", { className: "num", textContent: `${fmt1(iv.unskilled)} kg` }),
              el("td", { className: "num", textContent: `${fmt1(iv.avg_su)} kg` }),
              el("td", { className: "num", textContent: `${fmt1(iv.premium)} 倍` }),
              el("td", { className: "nowrap" }, [makeSourceLink(rw.source)])
            ])
          );
        });
      }
    }

    // ---- 記録の断片（エピソード） ----
    const ep = data.medieval_episodes;
    if (ep) {
      const epList = document.getElementById("medieval-episodes-list");
      if (epList) {
        epList.innerHTML = "";
        ep.items.forEach((it) => {
          epList.appendChild(
            el("li", {}, [
              el("strong", { textContent: `${it.year}年：` }),
              document.createTextNode(it.text)
            ])
          );
        });
        const epSrc = document.getElementById("medieval-episodes-source");
        if (epSrc) {
          epSrc.appendChild(makeSourceLinksInline([ep.source]));
        }
      }
    }
  }

  // =========================================================
  // 5. 出典と解説ページ（sources.html）
  // =========================================================
  function initSourcesPage(data) {
    document.title = `出典と解説 | ${data.meta.title}`;

    // データ由来の動的解説数値・補足を差し込む
    const coverageEl = document.getElementById("sources-coverage");
    if (coverageEl) {
      coverageEl.textContent = data.meta.coverage;
    }
    const noteEl = document.getElementById("sources-meta-note");
    if (noteEl) {
      noteEl.textContent = data.meta.note;
    }

    const wageRef = getWagePersonDaysEntry(data);
    const sobaRef = getSobaPriceEntry(data);
    const lateRate = getLateEdoRate(data);

    const stdDescEl = document.getElementById("sources-standards-detail");
    if (stdDescEl && wageRef && sobaRef) {
      stdDescEl.textContent = `たとえば「米基準」は時期別の米購入量（${data.rice_kg_per_ryo.map((r) => `${r.label}＝${r.kg_note}`).join("／")}）を現代の米価格に置き換え、「賃金基準」は${wageRef.amount}という記録をもとに大工日当で換算し、「物品基準」は${sobaRef.item}${sobaRef.unit}＝${sobaRef.price_mon}文と銭相場（例：${lateRate.label}は1両＝${formatNumber(lateRate.ryo_to_mon)}文）から現代の${sobaRef.item}価格へ換算しています。`;
    }

    const modernDescEl = document.getElementById("sources-modern-detail");
    if (modernDescEl) {
      const calcRefKeys = ["rice_5kg", "carpenter_day", "soba"];
      const items = calcRefKeys
        .map((key) => data.modern_refs[key])
        .filter(Boolean)
        .map((ref) => {
          const tag = ref.provisional ? "【仮置き】" : "【公的統計】";
          return `${tag} ${ref.unit_label}（初期値 ${formatYen(ref.value)}円）：${ref.label}`;
        });
      modernDescEl.innerHTML = "";
      items.forEach((line) => {
        modernDescEl.appendChild(el("li", { textContent: line }));
      });
    }

    // 出典一覧（id="S1" 等のアンカー付与）
    const listEl = document.getElementById("sources-list");
    listEl.innerHTML = "";
    data.sources.forEach((src) => {
      listEl.appendChild(
        el("li", { id: src.id, className: "source-item" }, [
          el("span", { className: "source-id-badge", textContent: src.id }),
          el("div", { className: "source-body" }, [
            el("div", { className: "source-title", textContent: src.label }),
            el("div", { className: "source-url" }, [
              el("a", {
                href: src.url,
                target: "_blank",
                rel: "noopener noreferrer",
                textContent: src.url
              })
            ])
          ])
        ])
      );
    });
  }

  // エントリポイント
  function bootstrap() {
    if (typeof MONEY_DATA === "undefined") {
      return;
    }
    const page = document.body.dataset.page || "index";
    renderLayout(MONEY_DATA, page);

    if (page === "index") {
      initIndexPage(MONEY_DATA);
    } else if (page === "coins") {
      initCoinsPage(MONEY_DATA);
    } else if (page === "prices") {
      initPricesPage(MONEY_DATA);
    } else if (page === "medieval") {
      initMedievalPage(MONEY_DATA);
    } else if (page === "sources") {
      initSourcesPage(MONEY_DATA);
    }
  }

  // Node 検証用に計算関数を公開
  global.MoneydbCalc = {
    calcPurchasingPower,
    calcCoinMetalG,
    calcCoinBatch,
    calcOneRyoBuys,
    getCoinsPerRyo,
    getLateEdoRate,
    formatYen,
    formatNumber
  };

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  }
})(typeof window !== "undefined" ? window : globalThis);
