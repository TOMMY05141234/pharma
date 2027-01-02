/* 計測設定。IDが空の項目は、読み込まれず、何も送信されません。
   clarityId は、Clarityのプロジェクトを作成したら入れてください。 */
(function () {
  var CONFIG = {
    awId: "AW-18146496318",   // Google広告の「Googleタグ」のID
    ga4Id: "G-5M4MMZRL4E",    // GA4の測定ID
    clarityId: "zdlhiwjbzj",   // Microsoft ClarityのプロジェクトID
    // 広告主ごとのコンバージョンラベル（AW-ID/ラベル の「ラベル」部分）
    labels: {
      pharmastaff: "w88kCPjQtbgdEL6e9sxD", // ファルマスタッフ_click_比較LP（ID 7902947448）
      mediwell: "0XrLCOKYtbgdEL6e9sxD",    // メディウェル薬剤師_click_比較LP（ID 7902940258）
      oshigoto: "CMWOCN_StbgdEL6e9sxD",    // お仕事ラボ_click_比較LP（ID 7902947679）
      mc: "khZMCIDTtbgdEL6e9sxD",          // MC-ファーマネット_click_比較LP（ID 7902947712）
      pharmacareer: ""                     // ファーマキャリア（アクセストレード）。Google広告でコンバージョンを作ったらラベルを入れる
    },
    // 広告用LP（/lp/<slug>/）ごとのコンバージョンラベル。<body data-lp="slug"> のページでは、
    // 広告主ラベルの代わりにこちらを送る（どのLP経由のクリックかをGoogle広告上で分けるため）
    lpLabels: {
      kyujitsu: "tUe9CMjV8NQdEL6e9sxD",      // LP_休み条件_ファルマ_click
      mayoi: "3exjCImP99QdEL6e9sxD",         // LP_迷い相談_ファルマ_click
      shindan: "JkPwCMvV8NQdEL6e9sxD",       // LP_診断比較_click
      hatarakikata: "8CFfCIyP99QdEL6e9sxD"   // LP_働き方比較_click
    }
  };
  var GENRE = "薬剤師";   // GA4の「ジャンル」
  // ページの種類。top / list（記事一覧）/ article（記事）/ lp（それ以外）
  function pageType() {
    var p = location.pathname.replace(/index\.html$/, "").replace(/^\/en\//, "/");
    if (p === "/") return "top";
    if (/^\/(articles|guides)\/?$/.test(p)) return "list";
    return /^\/(articles|guides)\/./.test(p) ? "article" : "lp";
  }
  var LP = (document.body && document.body.getAttribute("data-lp")) || "";

  // A8リンクの a8mat の先頭部分（アクセストレードは rk）で、広告主を判別する
  var ADVERTISERS = [
    { key: "pharmastaff", match: "a8mat=4BAFPF+711DIA" },
    { key: "mediwell",    match: "a8mat=4BAGHG+9Q3142" },
    { key: "oshigoto",    match: "a8mat=4BAGHG+9RVBXE" },
    { key: "mc",          match: "a8mat=4BAGHG+9U92CI" },
    { key: "pharmacareer", match: "rk=0100q2hy00p5l3" }
  ];

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var baseId = CONFIG.ga4Id || CONFIG.awId;
  if (baseId) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(baseId);
    document.head.appendChild(s);
    gtag("js", new Date());
    if (CONFIG.ga4Id) gtag("config", CONFIG.ga4Id, { genre: GENRE, page_type: pageType() });
    if (CONFIG.awId) gtag("config", CONFIG.awId);
  }

  if (CONFIG.clarityId) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CONFIG.clarityId);
  }

  function advertiserOf(href) {
    for (var i = 0; i < ADVERTISERS.length; i++) {
      if (href.indexOf(ADVERTISERS[i].match) !== -1) return ADVERTISERS[i].key;
    }
    return null;
  }

  function onClick(e) {
    if (e.type === "auxclick" && e.button !== 1) return;   // 右クリックは数えない（中クリックだけ）
    var a = e.target.closest ? e.target.closest('a[href*="px.a8.net"],a[href*="h.accesstrade.net"],a[rel~="sponsored"],a.btn[target="_blank"],a.tb[target="_blank"],td a[target="_blank"]') : null;
    if (!a) return;
    var key = advertiserOf(a.href);
    if (!key) {
      // 広告ではない公式サイトへのリンク。成果とは分けて記録する
      if (!/a8\.net|accesstrade\.net/.test(a.href)) gtag("event", "official_click", { genre: GENRE, page_type: pageType(), advertiser: a.hostname, cta_position: a.getAttribute("data-cta") || "button" });
      return;
    }
    var place = a.getAttribute("data-cta") || (a.closest(".yk-rank__banner") ? "banner" : (a.closest(".closing") ? "closing" : "card"));
    if (window.clarity) { window.clarity("set", "affiliate_click", key); window.clarity("event", "click_" + key); }
    var lp = LP || (document.body && document.body.getAttribute("data-lp")) || "";
    var label = lp ? CONFIG.lpLabels[lp] : CONFIG.labels[key];
    if (CONFIG.awId && label) {
      gtag("event", "conversion", { send_to: CONFIG.awId + "/" + label, event_callback: function () {} });
    }
    if (window.clarity && lp) window.clarity("set", "lp", lp);
    if (CONFIG.ga4Id) gtag("event", "affiliate_click", { genre: GENRE, page_type: pageType(), advertiser: key, cta_position: place, link_url: a.href, lp_name: lp || location.pathname });
    window.dataLayer.push({ event: "affiliate_click", advertiser: key, placement: place, lp: lp });
  }

  document.addEventListener("click", onClick, true);
  document.addEventListener("auxclick", onClick, true);
})();
