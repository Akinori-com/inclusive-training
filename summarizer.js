(function (global) {
  "use strict";

  var SAMPLE_PLAN = [
    "先生、ありがとうございます！",
    "第1時（出会い・目的共有・実験）と第4時（図鑑完成・合同発表会）を合同で行い、第2・3時は各校で探求する構成ですね！",
    "それでは、これまでのヒアリング内容と「インクルシートA」の実態をもとに、指導計画を作成いたしました。",
    "",
    "# 単元名：かたち探偵団！ヒミツの「かたち図鑑」をつくろう",
    "教科・学年：小学校1年算数「かたちあそび」／特別支援学校小学部1年算数「いろいろな かたち」",
    "",
    "## 1. 単元の目標",
    "| 観点 | 単元の目標 |",
    "| :--- | :--- |",
    "| 知識及び技能 | 身近な箱や筒などの立体図形を観察・構成し、形の特徴（ころがる、つめる、平らな面、丸い面など）や機能に気付く。 |",
    "| 思考力、判断力、表現力等 | ものの形の特徴をとらえて分類・整理し、具体物や図、言葉を用いて分かりやすく表現する。 |",
    "| 学びに向かう力、人間性等 | 友達と協力して形のヒミツを調べ、互いのよさや気付きを認め合いながら協働して図鑑を作り上げようとする。 |",
    "",
    "## 2. 単元の概要",
    "小学校1年生と特別支援学校小学部1年生の児童が4人1組の「かたち探偵チーム」を結成し、身近な空き箱や筒などを「転がす」「積む」「写し取る」実験を通して観察・分類する単元である。",
    "",
    "## 3. 単元計画（全4時間）",
    "| 時間 | 主な学習活動 | 教材・教具 | 配慮・支援の手立て |",
    "| :--- | :--- | :--- | :--- |",
    "| 第1時（合同） | 4人組でチームを結成し、空き箱や筒を転がす・積む実験をして形の特徴に気付く。 | 身近な空き箱、筒、2枠トレイ、実験手順表 | ・写真とイラスト入りの「実験手順表」を掲示し、見通しを持たせる。<br>・役割カードや絵カードを用意し、指差しで自分の役割や気付きを伝えやすくする。 |",
    "| 第2・3時（各校） | 箱の面を紙に写し取り、分類しながら図鑑用のイラスト（図解）やパーツを作成する。 | 2枠トレイ、実験手順表、色画用紙、クレヨン | ・特支小では前回と同じ2枠トレイ・手順表を使用し、見通しをもって反復できるようにする。<br>・合同ポスターに友達のパーツを貼るスペースを空けておく。 |",
    "| 第4時（合同） | 4人で集まり、各校で作ったイラスト・ラベル・実物見本を立体ポスターに貼り合わせて発表する。 | 立体ポスター、実物見本、ラベル、のり | ・言葉での発表が難しい児童は、お気に入りの作品や実物見本を指差しやシールで示して参加できるようにする。 |",
    "",
    "いかがでしょうか。児童の実態に合わせてさらに調整が必要な箇所があればお知らせください。"
  ].join("\n");

  // 教師とのやり取り・相槌・メタ説明の除外パターン
  var CONVERSATIONAL_RE = /(ありがとうござい|承知いたし|承知しまし|かしこまりまし|ご提示いただ|ヒアリング内容|作成いたしまし|提案いたしま|提案しま|いかがでしょう|ご希望があれ|お知らせください|お申し付けください|構成ですね[！!]?$|単元デザインです|ガイド』の視点|理にかなった|調整が必要な箇所)/;

  // 観点・指導要領系の除外パターン
  var GOAL_ASPECT_RE = /^(?:観点|知識及び技能|知識・技能|思考力|思考・判断・表現|学びに向かう力|主体的に学習に取り組む態度|単元の目標|本時の目標|評価の観点)\s*[：:・]?/;

  // 理念・総論の除外パターン（具体的な活動や配慮と区別する）
  var OVERVIEW_RATIONALE_RE = /(?:という単元である|単元である|を実現する|協働的な学び|共に深める|見方・考え方を|単なる触れ合いに留まらず|経験を豊かにし)[。．]?$/;

  // 教材抽出用：単独でも成立する具体的教具・支援グッズ
  var STANDALONE_MATERIAL_RE = /[一-龥ァ-ヶーA-Za-z0-9]{0,8}(?:実験手順表|探偵役割カード|絵カード|イラストカード|写真カード|役割カード|選択ボード|手順ボード|手順表|チェックリスト|ワークシート|ワークブック|タイムタイマー|大型モニター|プロジェクター|実物投影機|ホワイトボード|立体ポスター|実物見本|2枠トレイ|両面テープ|スティックのり|パーテーション|イヤーマフ|タンバリン|カスタネット|マラカス|フラフープ|タブレット|iPad|クレヨン|色鉛筆|色画用紙|画用紙|折り紙|模造紙|段ボール|空き箱|粘土|はさみ|ハサミ|シール|スタンプ|ゼッケン|ビブス|木琴|鉄琴|太鼓|すず|スロープ)/g;

  // 教材抽出用：必ず修飾語を伴う複合名詞（例：〇〇カード、〇〇トレイ）
  var COMPOUND_MATERIAL_RE = /[一-龥ァ-ヶーA-Za-z0-9]{1,8}(?:カード|ボード|シート|プリント|マーク|模型|見本|ポスター|トレイ|タイマー|モニター|スクリーン|テレビ|スピーカー|マイク|カメラ|ふせん|付箋|マジック|色紙|テープ|ボンド|のり|定規|カゴ|ケース|ファイル|クッション|楽器|ボール|マット|コーン|名札|ライト|ラベル|図鑑|箱|筒|道具|用具)/g;

  var MATERIAL_STOPWORDS = [
    "時間", "流れ", "方法", "様子", "気持ち", "言葉", "確認", "説明", "配慮",
    "支援", "手立て", "工夫", "活動", "内容", "児童", "生徒", "子ども", "友だち", "友達",
    "先生", "教員", "教師", "グループ", "ペア", "チーム", "全員", "みんな",
    "今日", "順番", "ルール", "自分", "相手", "役割", "場面", "目標",
    "ねらい", "めあて", "評価", "連携", "交流", "参加", "達成感", "見通し",
    "安心", "環境", "位置", "姿勢", "動き", "声かけ", "合図", "発表", "振り返り",
    "準備物", "教材", "教具", "準備するもの", "使用する教材", "使用教材",
    "インクルシート", "インクルシートA", "インクルシートB", "指導計画", "単元計画", "学習指導要領",
    "具体物", "身の回り", "特徴", "機能", "観点", "知識", "技能", "表現", "分類"
  ];

  // 具体的な支援・配慮の手立てを示すシグナル
  var SUPPORT_CONCRETE_RE = /(掲示|提示|用意|準備|選択|選べる|選べ|空けておく|反復|見通し|視覚|構造化|絵カード|イラスト|写真|役割カード|手順表|トレイ|指差し|ジェスチャー|苦手|安心|負担|感覚|過敏|イヤーマフ|パーテーション|クールダウン|スモールステップ|モデル|代替|分かりやすく|わかりやすく|言葉での発表が難しい|補助|配慮|支援|手立て)/;

  var PHASE_PREFIX_RE = /^((?:第[0-9０-９・〜～\-－]+時|導入|展開[0-9０-９①-⑩]?|主活動|まとめ|振り返り|ふりかえり|終末)(?:\s*[（(][^）)]{1,14}[）)])?)/;

  function normalizeHtmlBreaks(text) {
    return String(text || "")
      .replace(/\r\n?/g, "\n")
      .replace(/<br\s*\/?>/gi, "\n");
  }

  function cleanInlineMarkdown(text) {
    return String(text || "")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/__(.+?)__/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/^[\s\-*•・◦▪▫]+/, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function splitSentences(text) {
    return normalizeHtmlBreaks(text)
      .replace(/([。！？\n])/g, "$1\u0000")
      .split("\u0000")
      .map(function (s) { return cleanInlineMarkdown(s); })
      .filter(Boolean);
  }

  function compressSentence(text, maxLen) {
    var s = cleanInlineMarkdown(text)
      .replace(/^(まず、|次に、|続いて、|最後に、|また、|さらに、|なお、|そして、|ここでは、)/, "")
      .replace(/^(?:児童は|子どもたちは|生徒は|4人で集まり、)/, "")
      .replace(/することができるようにする([。．]?)$/, "できるようにする$1")
      .replace(/できるように配慮する([。．]?)$/, "できるようにする$1")
      .replace(/取り組みます([。．]?)$/, "取り組む$1")
      .replace(/行います([。．]?)$/, "行う$1")
      .replace(/確認します([。．]?)$/, "確認する$1")
      .replace(/発表します([。．]?)$/, "発表する$1")
      .replace(/伝えます([。．]?)$/, "伝える$1")
      .replace(/配慮します([。．]?)$/, "配慮する$1")
      .replace(/支援します([。．]?)$/, "支援する$1")
      .replace(/工夫します([。．]?)$/, "工夫する$1")
      .replace(/用意します([。．]?)$/, "用意する$1")
      .replace(/使用します([。．]?)$/, "使用する$1")
      .replace(/活用します([。．]?)$/, "活用する$1")
      .replace(/[。．]+$/, "")
      .trim();

    if (!maxLen || s.length <= maxLen) {
      return s;
    }

    // 括弧内の長い補足（例：〜など）を削って短くできるか試す
    var withoutParens = s.replace(/[（(][^）)]{10,}[）)]/g, "").replace(/\s+/g, " ").trim();
    if (withoutParens.length >= 12 && withoutParens.length <= maxLen) {
      return withoutParens;
    }
    if (withoutParens.length >= 12 && withoutParens.length < s.length) {
      s = withoutParens;
    }

    var cut = s.slice(0, maxLen);
    var breakPos = Math.max(cut.lastIndexOf("。"), cut.lastIndexOf("、"));
    if (breakPos >= maxLen * 0.55) {
      return cut.slice(0, breakPos).replace(/[、,\s]+$/, "");
    }
    return cut.replace(/[、,\s]+$/, "") + "…";
  }

  function isFluffOrMeta(line) {
    var s = cleanInlineMarkdown(line);
    if (!s) return true;
    if (CONVERSATIONAL_RE.test(s)) return true;
    if (GOAL_ASPECT_RE.test(s)) return true;
    return false;
  }

  function classifySectionLabel(rawLabel) {
    var label = cleanInlineMarkdown(rawLabel)
      .replace(/^[0-9０-９]+[\.．\)\s]+/, "")
      .replace(/^[①-⑩]\s*/, "");

    if (/(単元名|題材名|活動名|授業名|タイトル|テーマ)/.test(label) || /^(授業案|活動案)$/.test(label)) {
      return "activityName";
    }
    if (/^(?:教科|学年|教科・学年|対象学年|領域|教科等)$/.test(label)) {
      return "subjectGrade";
    }
    if (/(単元の目標|本時の目標|目標|ねらい|めあて|評価|単元の概要|単元観|設定の理由|背景|指導観)/.test(label)) {
      return "goalOrOverview";
    }
    if (/(児童の実態|生徒の実態|対象児童|実態|児童観)/.test(label)) {
      return "students";
    }
    if (/(教材|教具|準備物|必要なもの|用意するもの|使用教材|支援グッズ|ICT|道具|持ち物)/.test(label)) {
      return "materials";
    }
    if (/(合理的配慮|配慮事項|配慮|支援の手立て|手立て|支援の工夫|支援|留意点|ユニバーサル|UDL|\bUD\b|環境調整|視覚支援|連携)/.test(label)) {
      return "support";
    }
    if (/(授業の流れ|単元計画|指導計画|学習計画|本時の展開|本時の活動|展開|学習活動|活動内容|活動の流れ|活動計画|タイムテーブル|導入|主活動|まとめ|振り返り)/.test(label)) {
      return "activities";
    }
    return "other";
  }

  function classifyLinePrefix(lineText) {
    var cleaned = cleanInlineMarkdown(lineText);
    var m = cleaned.match(/^([^：:]{2,20})\s*[:：]\s*(.+)$/);
    if (!m) return null;
    var key = m[1].trim();
    var val = m[2].trim();

    if (/^(単元名?|題材名?|活動名|授業名|タイトル|テーマ|授業タイトル)$/.test(key)) {
      return { category: "activityName", value: val };
    }
    if (/^(教科|学年|教科・学年|対象学年)$/.test(key)) {
      return { category: "subjectGrade", value: val };
    }
    if (GOAL_ASPECT_RE.test(key) || /^(ねらい|目標|めあて|観点)$/.test(key)) {
      return { category: "goalOrOverview", value: val };
    }
    if (/(教材|教具|準備物|使用教材|用意|道具|ICT|支援グッズ)/.test(key)) {
      return { category: "materials", value: val };
    }
    if (/(配慮|支援|手立て|留意|工夫|環境|UD)/.test(key)) {
      return { category: "support", value: val };
    }
    if (/(活動内容|学習活動|主な活動|活動)$/.test(key)) {
      return { category: "activities", value: val };
    }
    if (/(児童の実態|対象児童|実態)/.test(key)) {
      return { category: "students", value: val };
    }
    return null;
  }

  function normalizeMaterialItem(item) {
    var s = cleanInlineMarkdown(item)
      .replace(/^[「『（(]+/, "")
      .replace(/[」』）)]+$/, "")
      .replace(/^(?:の|と|や|に|で|を|が|は|も|から|まで|へ)+/, "")
      .replace(/(?:など|等)$/, "")
      .replace(/^(?:身近な|自分の|各自の|専用の|複数の|いろいろな|さまざまな|視覚的な|大きな|柔らかな音の|お気に入りの|事前準備した|事前に切り抜いた|写真とイラスト入りの|合同の|1枚の大きな)/, "")
      .trim();

    if (!s || s.length < 2 || s.length > 18) return "";
    if (/[、。！？\s]/.test(s)) return "";
    // 動詞や接続句の断片を弾く
    if (/(?:たり|ので|ため|ながら|ように|なぜ|どの|いて|考え|調べ|分け|結び|動く|でき|ある|する|なる)$/.test(s)) return "";
    if (/(?:を|が|に|へ|から|より|まで)/.test(s) && s.length > 6) return "";
    if (/^[0-9０-９]+(?:分|つ|枚|個|本|冊|名|人|時間|時|組|段階)$/.test(s)) return "";
    for (var i = 0; i < MATERIAL_STOPWORDS.length; i++) {
      if (s === MATERIAL_STOPWORDS[i]) return "";
    }
    return s;
  }

  function splitMaterialList(rawText) {
    return normalizeHtmlBreaks(rawText)
      .split(/[、・,，\/／\n]+/)
      .map(normalizeMaterialItem)
      .filter(Boolean);
  }

  function extractMaterialsFromSentence(sentence) {
    var found = [];
    var text = cleanInlineMarkdown(sentence);
    if (!text) return found;

    function pushUnique(rawCandidate) {
      var norm = normalizeMaterialItem(rawCandidate);
      if (!norm) return;
      var dup = found.some(function (f) {
        return f === norm || f.indexOf(norm) !== -1;
      });
      if (!dup) {
        found = found.filter(function (f) { return norm.indexOf(f) === -1; });
        found.push(norm);
      }
    }

    var standaloneMatches = text.match(STANDALONE_MATERIAL_RE);
    if (standaloneMatches) {
      for (var i = 0; i < standaloneMatches.length; i++) {
        pushUnique(standaloneMatches[i]);
      }
    }
    var compoundMatches = text.match(COMPOUND_MATERIAL_RE);
    if (compoundMatches) {
      for (var k = 0; k < compoundMatches.length; k++) {
        pushUnique(compoundMatches[k]);
      }
    }

    // 句読点や助詞をまたがない短い名詞だけ補完抽出（例：「粘土や色紙を用意」）
    var verbRe = /([一-龥ァ-ヶーA-Za-z0-9・]{2,12})(?:を用意|を準備|を使用|を活用|を配布|を使って|を用いて)/g;
    var m;
    while ((m = verbRe.exec(text)) !== null) {
      var subParts = m[1].split(/[・]/);
      for (var j = 0; j < subParts.length; j++) {
        pushUnique(subParts[j]);
      }
    }

    return found;
  }

  function parseTableLines(tableLines, delimiter) {
    var sep = delimiter || "|";
    var rows = [];
    for (var i = 0; i < tableLines.length; i++) {
      var line = tableLines[i].trim();
      if (sep === "|" && /^\|?[\s:\-]+\|[\s:\-\|]*$/.test(line)) {
        continue;
      }
      var cells = (sep === "|" ? line.replace(/^\|/, "").replace(/\|$/, "") : line)
        .split(sep)
        .map(function (c) { return c.trim(); });

      if (cells.some(function (c) { return c.length > 0; })) {
        rows.push(cells);
      }
    }

    if (rows.length === 0) return { kind: "empty", rows: [] };

    var headersText = rows[0].map(cleanInlineMarkdown).join(" ");
    // 単元目標・評価観点テーブルを検出してスキップ対象にする
    if (/(観点|単元の目標|本時の目標|評価基準|知識及び技能|思考力)/.test(headersText) &&
        !/(活動|展開|流れ|時間|導入|まとめ)/.test(headersText)) {
      return { kind: "goalTable", rows: [] };
    }

    // 2列の基本情報テーブル（項目｜内容、単元名｜〇〇 など）
    if (rows[0].length === 2 &&
        /(項目|単元名|題材名|活動名|教科|学年|対象|ねらい|目標)/.test(cleanInlineMarkdown(rows[0][0])) &&
        !/(時間|時数|段階|展開|導入|まとめ|第.*時)/.test(cleanInlineMarkdown(rows[0][0]))) {
      var kvStart = /^(項目|要素)$/.test(cleanInlineMarkdown(rows[0][0])) ? 1 : 0;
      return { kind: "kvTable", pairs: rows.slice(kvStart) };
    }

    var headers = rows[0].map(cleanInlineMarkdown);
    var colRoles = headers.map(function (h) {
      if (/(時間|時数|段階|場面|過程|第.*時)/.test(h)) return "phase";
      if (/(教材|教具|準備|道具|ICT)/.test(h)) return "materials";
      if (/(配慮|支援|手立て|留意|工夫)/.test(h)) return "support";
      if (/(活動|内容|学習|児童|展開|流れ)/.test(h)) return "activities";
      return "unknown";
    });

    var hasHeader = colRoles.some(function (r) { return r !== "unknown"; });
    var startIdx = hasHeader ? 1 : 0;

    if (!hasHeader) {
      colRoles = headers.length >= 4
        ? ["phase", "activities", "materials", "support"]
        : headers.length === 3
          ? ["phase", "activities", "support"]
          : headers.length === 2
            ? ["phase", "activities"]
            : ["activities"];
    }

    var parsedRows = [];
    for (var r = startIdx; r < rows.length; r++) {
      var row = rows[r];
      var rowJoined = row.map(cleanInlineMarkdown).join(" ");
      if (GOAL_ASPECT_RE.test(rowJoined)) {
        continue;
      }

      var phase = "";
      var actRawCells = [];
      var matRawCells = [];
      var supRawCells = [];

      for (var c = 0; c < row.length; c++) {
        var cell = (row[c] || "").trim();
        var cellClean = cleanInlineMarkdown(cell);
        if (!cellClean || cellClean === "-" || cellClean === "―" || cellClean === "なし") continue;
        var role = colRoles[c] || "unknown";
        if (role === "phase") {
          phase = cellClean;
        } else if (role === "materials") {
          matRawCells.push(cell);
        } else if (role === "support") {
          supRawCells.push(cell);
        } else {
          actRawCells.push(cell);
        }
      }

      parsedRows.push({
        phase: phase,
        activityCell: actRawCells.join("\n"),
        materialCell: matRawCells.join("\n"),
        supportCell: supRawCells.join("\n")
      });
    }

    return { kind: "lessonTable", rows: parsedRows };
  }

  function detectHeading(rawLine) {
    var trimmed = rawLine.trim();
    if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) {
      return { type: "blank" };
    }

    var mdMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (mdMatch) {
      var level = mdMatch[1].length;
      var hText = cleanInlineMarkdown(mdMatch[2]);
      var inlineInMd = hText.match(/^(授業案|活動案|授業タイトル|本時の活動|単元名|題材名|題材|単元|活動名|タイトル|テーマ)\s*[:：]\s*(.+)$/);
      if (inlineInMd) {
        return { type: "heading_with_value", label: inlineInMd[1], value: inlineInMd[2], level: level };
      }
      return { type: "heading", label: hText, level: level };
    }

    var bracketMatch = trimmed.match(/^[【\[]([^】\]]{2,30})[】\]]\s*[:：]?\s*(.*)$/);
    if (bracketMatch) {
      if (bracketMatch[2]) {
        return { type: "heading_with_value", label: bracketMatch[1], value: cleanInlineMarkdown(bracketMatch[2]), level: 2 };
      }
      return { type: "heading", label: bracketMatch[1], level: 2 };
    }

    var symbolMatch = trimmed.match(/^[■◆●▶▷★☆]\s*(.+)$/);
    if (symbolMatch && symbolMatch[1].length <= 36) {
      var symInline = cleanInlineMarkdown(symbolMatch[1]).match(/^([^：:]{2,18})\s*[:：]\s*(.+)$/);
      if (symInline) {
        return { type: "heading_with_value", label: symInline[1], value: symInline[2], level: 2 };
      }
      return { type: "heading", label: cleanInlineMarkdown(symbolMatch[1]), level: 2 };
    }

    var boldOnly = trimmed.match(/^\*\*(.+?)\*\*\s*[:：]?\s*$/);
    if (boldOnly && boldOnly[1].length <= 36) {
      return { type: "heading", label: cleanInlineMarkdown(boldOnly[1]), level: 2 };
    }

    var numHeading = trimmed.match(/^(?:[0-9０-９]+[\.．\)]|[①-⑩])\s*(.{2,34})$/);
    if (numHeading && trimmed.indexOf("。") === -1) {
      var numLabel = cleanInlineMarkdown(numHeading[1]);
      var numCat = classifySectionLabel(numLabel);
      if (numCat !== "other" || PHASE_PREFIX_RE.test(numLabel)) {
        return { type: "heading", label: numLabel, level: 3 };
      }
    }

    var cleanLine = cleanInlineMarkdown(trimmed);
    if (PHASE_PREFIX_RE.test(cleanLine) && cleanLine.length <= 22 && cleanLine.indexOf("。") === -1) {
      return { type: "heading", label: cleanLine, level: 3 };
    }

    return { type: "text", text: trimmed };
  }

  function dedupeList(items) {
    var seen = [];
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var item = String(items[i] || "").trim();
      if (!item) continue;
      var norm = item.replace(/[\s・、。：:「」『』（）()]/g, "");
      if (!norm) continue;
      var isDup = seen.some(function (prev) {
        return prev === norm || (norm.length >= 10 && prev.indexOf(norm) !== -1);
      });
      if (!isDup) {
        seen.push(norm);
        out.push(item);
      }
    }
    return out;
  }

  function simplifySubjectGrade(raw) {
    var s = cleanInlineMarkdown(raw);
    if (!s || s.length > 75 || GOAL_ASPECT_RE.test(s)) return "";
    // 「小学校1年算数「〜」／特別支援学校小学部1年算数「〜」」を短く整える
    if (s.length > 26) {
      var subjects = [];
      var subjMatches = s.match(/(?:国語|算数|数学|理科|社会|生活|音楽|図画工作|図工|家庭|体育|保健体育|外国語|英語|道徳|総合|自立活動|生活単元学習)/g);
      if (subjMatches) {
        subjMatches.forEach(function (m) {
          if (subjects.indexOf(m) === -1) subjects.push(m);
        });
      }
      var grades = [];
      var gradeMatches = s.match(/(?:[1-6１-６]年生?)/g);
      if (gradeMatches) {
        gradeMatches.forEach(function (g) {
          var normG = g.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
          if (grades.indexOf(normG) === -1) grades.push(normG);
        });
      }
      var parts = [];
      if (s.indexOf("特別支援") !== -1 && s.indexOf("小学校") !== -1) {
        parts.push("小・特支交流");
      }
      if (grades.length > 0) parts.push(grades.slice(0, 2).join("・"));
      if (subjects.length > 0) parts.push(subjects.slice(0, 2).join("・"));
      if (parts.length > 0) return parts.join(" ");
    }
    return compressSentence(s, 26);
  }

  function extractStructuredData(rawText) {
    var normalizedText = normalizeHtmlBreaks(rawText);
    var lines = normalizedText.split("\n");

    var data = {
      activityNames: [],
      subjectGrades: [],
      activities: [],
      materials: [],
      supports: [],
      seenPhases: {}
    };

    var currentSection = "preamble"; // 最初の見出しが出るまでは前置き扱い
    var currentPhase = "";

    function addActivity(text, phase, limitPerPhase) {
      var clean = compressSentence(text, 0);
      if (!clean || isFluffOrMeta(clean) || OVERVIEW_RATIONALE_RE.test(clean)) return;

      var phaseKey = phase ? phase.replace(/[（(].*[）)]/, "") : "";
      if (limitPerPhase && phaseKey) {
        var count = data.seenPhases[phaseKey] || 0;
        if (count >= 1) return; // テーブル行や段階ごとに要点を1つに絞る
        data.seenPhases[phaseKey] = count + 1;
      }

      if (phase && !PHASE_PREFIX_RE.test(clean)) {
        data.activities.push(phase + "：" + clean);
      } else {
        data.activities.push(clean);
      }
    }

    function addMaterials(text, isExplicitList) {
      var list = isExplicitList ? splitMaterialList(text) : extractMaterialsFromSentence(text);
      for (var i = 0; i < list.length; i++) {
        data.materials.push(list[i]);
      }
    }

    function addSupport(text) {
      var clean = compressSentence(text, 0);
      if (!clean || isFluffOrMeta(clean) || OVERVIEW_RATIONALE_RE.test(clean)) return;
      if (SUPPORT_CONCRETE_RE.test(clean) || currentSection === "support") {
        data.supports.push(clean);
      }
    }

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];

      // Markdownテーブル（|）またはブラウザ直接コピー表（タブ区切り）処理
      var isPipeTable = line.trim().indexOf("|") !== -1 && (line.trim().match(/\|/g) || []).length >= 2;
      var isTabTable = !isPipeTable && line.indexOf("\t") !== -1;
      if (isPipeTable || isTabTable) {
        var delim = isPipeTable ? "|" : "\t";
        var tableLines = [];
        while (i < lines.length && (isPipeTable ? lines[i].trim().indexOf("|") !== -1 : lines[i].indexOf("\t") !== -1)) {
          tableLines.push(lines[i]);
          i++;
        }
        i--;
        var tableRes = parseTableLines(tableLines, delim);
        if (tableRes.kind === "goalTable") {
          continue;
        }
        if (tableRes.kind === "kvTable") {
          for (var kv = 0; kv < tableRes.pairs.length; kv++) {
            var k = cleanInlineMarkdown(tableRes.pairs[kv][0]);
            var v = cleanInlineMarkdown(tableRes.pairs[kv][1]);
            var kvHit = classifyLinePrefix(k + "：" + v);
            if (kvHit) {
              if (kvHit.category === "activityName") data.activityNames.push(kvHit.value);
              else if (kvHit.category === "subjectGrade") {
                var kvSg = simplifySubjectGrade(kvHit.value);
                if (kvSg) data.subjectGrades.push(kvSg);
              } else if (kvHit.category === "materials") addMaterials(kvHit.value, true);
              else if (kvHit.category === "support") addSupport(kvHit.value);
              else if (kvHit.category === "activities") addActivity(kvHit.value, "", false);
            }
          }
          continue;
        }
        if (currentSection === "preamble") {
          currentSection = "activities";
        }
        for (var r = 0; r < tableRes.rows.length; r++) {
          var row = tableRes.rows[r];
          if (row.activityCell) {
            var actSentences = splitSentences(row.activityCell);
            // セル内の配慮文を分離し、中核の活動1文だけ拾う
            var pickedActivity = "";
            for (var a = 0; a < actSentences.length; a++) {
              var aSent = actSentences[a];
              addMaterials(aSent, false);
              if (SUPPORT_CONCRETE_RE.test(aSent) && /(配慮|支援|手立て|苦手|安心|見通し|選べるよう|選択)/.test(aSent)) {
                addSupport(aSent);
              } else if (!pickedActivity && !isFluffOrMeta(aSent)) {
                pickedActivity = aSent;
              }
            }
            if (pickedActivity) {
              addActivity(pickedActivity, row.phase, Boolean(row.phase));
            }
          }
          if (row.materialCell) {
            addMaterials(row.materialCell, true);
          }
          if (row.supportCell) {
            var supLines = splitSentences(row.supportCell);
            for (var sIdx = 0; sIdx < supLines.length; sIdx++) {
              addSupport(supLines[sIdx]);
              addMaterials(supLines[sIdx], false);
            }
          }
        }
        continue;
      }

      var h = detectHeading(line);
      if (h.type === "blank") continue;

      if (h.type === "heading_with_value") {
        var hCat = classifySectionLabel(h.label);
        if (hCat === "activityName") {
          data.activityNames.push(h.value);
        } else if (hCat === "subjectGrade") {
          var sg = simplifySubjectGrade(h.value);
          if (sg) data.subjectGrades.push(sg);
        } else if (hCat === "materials") {
          addMaterials(h.value, true);
        } else if (hCat === "support") {
          addSupport(h.value);
        } else if (hCat === "activities") {
          addActivity(h.value, PHASE_PREFIX_RE.test(h.label) ? h.label : "", false);
        }
        currentSection = hCat;
        currentPhase = PHASE_PREFIX_RE.test(h.label) ? h.label : "";
        continue;
      }

      if (h.type === "heading") {
        var cat = classifySectionLabel(h.label);
        if (h.level === 1 && cat === "other" && data.activityNames.length === 0) {
          var cleanedTitle = h.label.replace(/^(?:授業案|活動案)\s*[:：]?\s*/, "").trim();
          if (cleanedTitle && cleanedTitle !== "授業案" && cleanedTitle !== "活動案") {
            data.activityNames.push(cleanedTitle);
          }
          currentSection = "activityName";
          currentPhase = "";
          continue;
        }
        if (cat === "activityName" && h.label.length > 6 && !/^(単元名|題材名|活動名|授業名|タイトル|テーマ)$/.test(h.label)) {
          data.activityNames.push(h.label);
        }
        if (PHASE_PREFIX_RE.test(h.label)) {
          currentPhase = h.label;
          currentSection = "activities";
        } else {
          currentSection = cat;
          if (cat !== "activities") currentPhase = "";
        }
        continue;
      }

      // 通常テキスト行
      var cleanedLine = cleanInlineMarkdown(h.text);
      if (!cleanedLine || isFluffOrMeta(cleanedLine)) continue;

      // 行頭ラベル「教材：」「配慮：」「教科・学年：」等を最優先で判定
      var prefixHit = classifyLinePrefix(cleanedLine);
      if (prefixHit) {
        if (prefixHit.category === "activityName") {
          data.activityNames.push(prefixHit.value);
        } else if (prefixHit.category === "subjectGrade") {
          var sg2 = simplifySubjectGrade(prefixHit.value);
          if (sg2) data.subjectGrades.push(sg2);
        } else if (prefixHit.category === "materials") {
          addMaterials(prefixHit.value, true);
        } else if (prefixHit.category === "support") {
          addSupport(prefixHit.value);
          addMaterials(prefixHit.value, false);
        } else if (prefixHit.category === "activities") {
          addActivity(prefixHit.value, currentPhase, false);
          addMaterials(prefixHit.value, false);
        }
        continue;
      }

      // 前置き（見出し前の教師への挨拶・コメント）はスキップ
      if (currentSection === "preamble") {
        continue;
      }

      if (currentSection === "activityName") {
        // 活動名セクション直下の短い教科・学年行のみ補助取得（目標長文は入れない）
        if (/(?:算数|国語|図工|図画工作|音楽|体育|生活|理科|社会|総合|道徳|自立活動)/.test(cleanedLine) && cleanedLine.length <= 75) {
          var sg3 = simplifySubjectGrade(cleanedLine);
          if (sg3) data.subjectGrades.push(sg3);
        } else if (data.activityNames.length === 0 && cleanedLine.length <= 40) {
          data.activityNames.push(cleanedLine);
        }
      } else if (currentSection === "subjectGrade") {
        var sg4 = simplifySubjectGrade(cleanedLine);
        if (sg4) data.subjectGrades.push(sg4);
      } else if (currentSection === "materials") {
        addMaterials(cleanedLine, true);
      } else if (currentSection === "support") {
        var supSents = splitSentences(cleanedLine);
        for (var sp = 0; sp < supSents.length; sp++) {
          addSupport(supSents[sp]);
          addMaterials(supSents[sp], false);
        }
      } else if (currentSection === "activities") {
        var actSents = splitSentences(cleanedLine);
        for (var sIdx = 0; sIdx < actSents.length; sIdx++) {
          var sent = actSents[sIdx];
          addMaterials(sent, false);
          if (SUPPORT_CONCRETE_RE.test(sent) && /(配慮|支援|手立て|苦手|安心|見通し|選べるよう|選択|空けておく|掲示)/.test(sent)) {
            addSupport(sent);
          } else {
            addActivity(sent, currentPhase, Boolean(currentPhase));
          }
        }
      } else if (currentSection === "goalOrOverview" || currentSection === "students") {
        // 目標・実態・単元概要からは、教材と明確な具体的配慮のみ補助抽出（活動内容には混ぜない）
        var ovSents = splitSentences(cleanedLine);
        for (var ov = 0; ov < ovSents.length; ov++) {
          addMaterials(ovSents[ov], false);
        }
      } else {
        var freeSents = splitSentences(cleanedLine);
        for (var f = 0; f < freeSents.length; f++) {
          var fs = freeSents[f];
          addMaterials(fs, false);
          if (SUPPORT_CONCRETE_RE.test(fs) && !OVERVIEW_RATIONALE_RE.test(fs)) {
            addSupport(fs);
          } else if (fs.length >= 12 && !OVERVIEW_RATIONALE_RE.test(fs)) {
            addActivity(fs, "", false);
          }
        }
      }
    }

    data.activityNames = dedupeList(data.activityNames);
    data.subjectGrades = dedupeList(data.subjectGrades);
    data.activities = dedupeList(data.activities);
    data.materials = dedupeList(data.materials);
    data.supports = dedupeList(data.supports);

    return data;
  }

  function buildMetaPrefix(meta) {
    if (!meta) return "";
    var school = (meta.school || "").trim();
    var name = (meta.name || "").trim();
    if (!school && !name) return "";
    if (school && name) return "【" + school + "／" + name + "】";
    return "【" + (school || name) + "】";
  }

  function formatTitle(data) {
    var base = data.activityNames.length > 0 ? data.activityNames[0] : "（活動名未検出・必要に応じて追記）";
    base = base
      .replace(/^(?:授業案|活動案|授業タイトル|活動名|単元名|題材名)\s*[:：]\s*/, "")
      .trim();
    base = compressSentence(base, 44);
    if (data.subjectGrades.length > 0) {
      var sg = data.subjectGrades[0];
      if (sg && base.indexOf(sg) === -1) {
        base += "（" + sg + "）";
      }
    }
    return base;
  }

  function summarizeLessonPlan(rawText, options) {
    var opts = options || {};
    var mode = opts.mode || "standard"; // "standard" | "compact" | "detailed"
    var metaPrefix = buildMetaPrefix(opts.meta);

    if (!rawText || !String(rawText).trim()) {
      return "";
    }

    var data = extractStructuredData(rawText);

    var actLimit = mode === "compact" ? 3 : mode === "detailed" ? 6 : 4;
    var actMaxChars = mode === "compact" ? 30 : mode === "detailed" ? 80 : 52;
    var matLimit = mode === "compact" ? 5 : mode === "detailed" ? 12 : 8;
    var supLimit = mode === "compact" ? 2 : mode === "detailed" ? 6 : 4;
    var supMaxChars = mode === "compact" ? 36 : mode === "detailed" ? 80 : 54;

    var lines = [];
    if (metaPrefix) {
      lines.push(metaPrefix);
    }

    lines.push("■ 活動名：" + formatTitle(data));

    if (data.activities.length > 0) {
      if (mode === "compact") {
        var compactActs = data.activities.slice(0, actLimit).map(function (a) {
          return compressSentence(a, actMaxChars);
        });
        lines.push("■ 活動内容：" + compactActs.join(" → "));
      } else {
        lines.push("■ 活動内容");
        data.activities.slice(0, actLimit).forEach(function (a) {
          lines.push("・" + compressSentence(a, actMaxChars));
        });
      }
    } else {
      lines.push("■ 活動内容：（本文から活動の流れを抽出できませんでした。必要に応じて追記してください）");
    }

    if (data.materials.length > 0) {
      lines.push("■ 教材：" + data.materials.slice(0, matLimit).join("、"));
    } else {
      lines.push("■ 教材：（記載なし・必要に応じて追記）");
    }

    if (data.supports.length > 0) {
      if (mode === "compact") {
        var compactSups = data.supports.slice(0, supLimit).map(function (s) {
          return compressSentence(s, supMaxChars);
        });
        lines.push("■ 配慮事項：" + compactSups.join("／"));
      } else {
        lines.push("■ 配慮事項");
        data.supports.slice(0, supLimit).forEach(function (s) {
          lines.push("・" + compressSentence(s, supMaxChars));
        });
      }
    } else {
      lines.push("■ 配慮事項：（記載なし・必要に応じて追記）");
    }

    return lines.join("\n");
  }

  global.LessonSummarizer = {
    SAMPLE_PLAN: SAMPLE_PLAN,
    summarizeLessonPlan: summarizeLessonPlan,
    extractStructuredData: extractStructuredData,
    extractMaterialsFromSentence: extractMaterialsFromSentence,
    cleanInlineMarkdown: cleanInlineMarkdown
  };
})(window);
