# T105 Figmaと実装のスタイル比較

2026-12-02、Figma file `STTSMwmHfhNuZGFCThajV8` をMCPで測定。値はopacity 100%・stroke/effectなしと明記されない限り別途記載。実装値はPlaywright WebKit 390×844でのcomputed style（同サイズのChromiumでも同様）。サイズはFigma 402幅に対しWeb 390幅で可変。角のsmoothingはCSS未対応環境では通常のborder-radiusで代用。以下は進行中の監査であり、未測定は一致と扱わない。

| 対象／Figma ID | Figma Fill・Stroke・角／smoothing・Effects | Figma layout／clip | 実装 computed | 判定・残差 |
|---|---|---|---|---|
| ナビ 1:3749 | #010035 10%、白25% inside 1px、角999/smoothing0、Glass Frost20、Refraction80 Depth20 Dispersion50 Light−45°100% Splay0 | 276×72 gap4 padding0 clip | 276×72、同fill/stroke、radius36、blur20 | 色・形は一致、Glisseの角36は72px高の半円として代替、追加rimは要確認 |
| 選択・非選択ナビ | 白100%・紫icon／#010035 25%・白icon、各64×64角99 | gap4 | 64×64、同色 | 選択色・非選択色を確認 |
| icon-btn 5:1267 | 白25%、白25% inside 1px、角32/smoothing0、Glass Frost15 Refraction80 Depth20 Dispersion50 Light−45°100% Splay0 | 48×48 gap0 padding0 clip off | 48×48 同fill/stroke、radius32、blur15、overflow visible、gap8 | 色・寸法一致、Glisseのハイライト／外周0.5pxは近似、gap差あり |
| ホームバッジ 20:14931 | 白25%、白25% inside1、角16/16/16/2 smoothing60%、Glass Frost15他icon-btn同 | 141×71 gap8 padding14/20 clip off | 141×71、同色・角、blur15、gap8 padding13/19 clip | inside strokeの寸法分をpaddingから減算。clip差あり |
| ホームsheet 5:1575 | 白80%、strokeなし、角32/32/0/0 smoothing60%、blur30 | 402×312 gap32 padding32/16/128/16 clip | 390幅 白80% blur30 同角、overflow hidden | 色・blur一致、寸法は可変、smoothing代替 |
| 記録sheet 5:2211 | ホームsheet同、clip off | 可変 | 白80%、blur30、同角、overflow hidden | blurを修正（6e5d3ea、main bb15269）。clip差はシート動作との関係を確認中 |
| 目薬sheet 18:5168 | #FFFFFF 80%、strokeなし、角32/32/0/0 smoothing60%、blur30（ユーザー指定）、clip off | 可変 | #FFFFFF 80%、blur30、角32/32/0/0、clip off | 指定値一致（90f9413）。smoothingは通常radius近似 |
| ハンドル 5:1749 | #000135 25%、54×4 角2 | clip true | 未取得 | 要確認 |
| ホーム記録カード 5:1581 | 白、角16 smoothing60%、stroke/effectなし | 370×108 gap12 padding16 clip | 358×108、白、角16 gap12 padding16 clip | 可変幅・smoothing代替 |
| ToDoカード 5:1676 | 白、角16 smoothing60% | 370×160 gap0 padding0/16 clip off、各行80px | 390px WebKit/Chromiumで358×160、角16 padding0/16 clip visible | 高さ・clipを修正（8bd6e6d）。402pxで370×160 |
| ToDo未チェック I5:1677;35297:53828 | #F6F7FB、#010035 25% inside1、角16 | 32×32 clip | 32×32、同fill/stroke/角 | 一致 |
| デバイスカード 5:1695 | 白、角24 smoothing60% | 370×263 gap16 padding20/16 clip、各行53px | 390px WebKit/Chromiumで358×263、白、角24 gap16 padding20/16 clip hidden | 行高・区切り線を修正（8bd6e6d）。402pxで370×263 |
| デバイスバー 5:1706 | 高8 gap4、紫50%→100%と#FFA100、角32 smoothing60% | 幅274 clip | 幅262×8 gap4、角100、背景#F6F7FB | 可変幅。色・gradient追加比較待ち |
| 記録selector 5:2080 | 白25%、角20 smoothing60%、Glass Frost15 Refraction80 Depth20 Dispersion50 Light−45°100% Splay0 | 370×40 gap0 padding4 clip | 358×40、白25%、border 0、角20 blur15 padding4 clip off | radius・stroke修正（6e5d3ea、main bb15269）。clip差あり |
| 記録棒／凡例 5:2110/2173 | 白／#FFA100、棒角3.965 smoothing60%；凡例8×8角2 | 棒幅13.667 | 390幅で棒14.3、白／橙、角4；凡例8×8角2 | 色・凡例一致、棒幅は可変 |
| 記録吹き出し 5:2184 | 白25%・白25% inside1・角32 smoothing0、Glass Frost15他icon-btn同 | 290×40 padding0 clip off | 390pxで278×40、白25%・白25% border・角32・blur15・padding0 | 指定値一致（6adffb4）、Glassの屈折はGlisse近似 |
| 目薬selector I20:9254;20:8134 | 白25%、角20 smoothing60%、Glass Frost15他icon-btn同 | 162×37 gap0 padding4 clip | 162×37、白25%、blur15、角20 | 色・blur・高さを修正（agent/medication 1306756、main cdb4b0c）。smoothingは対応ブラウザでsquircle近似、Safariはradius代替 |
| 点眼リング 1:4567 | 3弧、基底黒10%、完了#7565FB、不透明度0〜100%、厚4 | 40×40 | 未取得 | 要確認 |
| 目薬予定カード 18:5176 | 白、角16 smoothing60% | 370×240 padding0/16 clip off、行80px・3項目 | 390pxで358×240、白、角16、左右padding16、clip visible、行80px | layout一致（90f9413）。区切りは0.5pxで表示近似 |
| 目薬商品カード 18:5187 | 白、角24 smoothing60% | 370×256 gap16 padding16 clip | 390pxで358×282、白、角24、gap16/padding16 clip hidden | fill/layoutは一致。高さ+26pxは残量目安などデモ内容由来で自動高を維持 |
| 診察券 20:11963 | #7565FB 50%、白25% inside1、角16 smoothing60%、Glass Frost50 Refraction80 Depth20 Dispersion50 Light−45°100% Splay100、影0/4/30 黒25% | 345×214 gap24 padding20/16/16/16 clip | 333×214、同fill/stroke/角・blur50・影0/4/30黒25% | 可変幅、smoothing代替。padding詳細要確認 |
| 受付QR 20:11977 | 白、紫10% inside1、角8 smoothing60% | 313×50 gap8 padding12/12/12/0 clip | 390幅で301×50、402幅で313×50、白、紫10% border1、角8、padding12/12/12/0、clip hidden | 余白を修正（fe5d8ee）。smoothingは通常radius近似 |
| 診察予約カード 20:11368 | 白、角24 smoothing60% | 370×224 gap16 padding16 clip | 358×224、白、角24、gap16 padding16、overflow hidden | 幅は可変、clip修正（2fd19bd） |
| 視力表 20:11399 | 白、角24 smoothing60% | 370×189 gap8 padding16 clip | 358×189、白、角24、padding16、overflow hidden、ヘッダー13・各行40・gap8 | 追加の日付行を除去しFigma構造へ修正（32abc2c）。デモ値と履歴遷移は維持 |
| 質問カード 20:11434 / 20:11435 / 20:11451 | 外側白・角24、内側#F6F7FB・黒5% stroke・角16/16/16/0 smoothing60% | 外側370×359 gap16 padding16 clip、内側padding16 clip | 390幅で外側358×422、白・角24・padding16/gap16 clip hidden。内側326×128、#F6F7FB・黒5% border・角16/16/16/0・padding16 clip hidden | Figma階層・styleを再現（fe5d8ee）。外側高さ+63は2件のデモ内容・回答・操作で可変、追加調整を評価中。smoothing通常radius近似 |
| 予約変更／オンライン診療 20:11391 / 18:5205 | 白地に紫100%→75% linear gradient、角16 smoothing60%、inner shadow 0/0/5 白50% | 338×48 padding16/0 clip | 診察326×48、目薬326×48、紫gradient角度/stopをFigma値へ、inner shadow白50% 0/0/5 | 指定値を修正（2fd19bd、90f9413）。幅はresponsive |
| 視力履歴 20:10316 | 白、角24 smoothing60% | 342×65 gap8 padding16/12/16/20 clip | 330×65、白、角24 gap8 padding16/12/16/20 overflow hidden | 幅は可変。指定値を修正（d0f9161） |
| スキャン確認表 20:14750 | 白、角24 smoothing60% | 370×189 gap8 padding16 clip | 358×201 白、角24 gap8 padding16 overflow hidden | clip修正（6eb4ce5）。入力欄各44pxのためFigmaの静的40pxに対し高さ12px差 |
| 旧PF年間heatmap 35448:116743 | セル9.833×9.833、角1.639 smoothing60%、黒25%／白33・66・100% | 4か月 gap13.111、セルgap1.639 | 未取得 | 要確認 |

未収集：記録週の棒個別値、旧PF記録月・年、チェック済み、視力グラフの各パス、スキャンの全子要素、予約専用画面。専用フレームが新Figmaに無い画面はPF参照元を確認する。
