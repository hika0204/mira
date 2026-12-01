# 仕様：フォント（T100）

出典：ユーザー指示（2026-12-01）。AGENTS §3 の「フォントの変更」禁止の例外として、ユーザーが指定した。

## Typography

日本語フォントを変更する。

- 変更前：A P-OTF UD Shin Go Pr6N
- 変更後：FOT-UD角ゴ_ラージ Pr6N（Adobe Fonts 経由で配信）
- 欧文・数字は引き続き Inter を使う。

### 実装方針

- 日本語フォントは Adobe Fonts の Web プロジェクト（kit）で配信する。kitId：`sza7xlm`
- `font-family` は Inter を第一優先にし、その後に Adobe Fonts の family 名、最後に OS fallback。
- Inter は Google Fonts CSS2 で必要なウェイトを配信し、font file はリポジトリに置かない。
- 本文は500、太字・見出し・タイトルは600に統一する。Figmaレイヤーが400または700でも、このユーザー指定を優先する。
- family 名と font-weight は、Adobe Fonts が発行する CSS（kit の設定画面、または `https://use.typekit.net/sza7xlm.css` の `@font-face`）に書かれた値を使う。推測で書かない。
- フォントの設定は共通 CSS（`src/styles/tokens.css` の `--mira-font-*`）で一元管理する。
- 疑似的な太字（synthetic bold）を使わない：`font-synthesis: none`。kit に無いウェイトを指定しない。
- フォントファイルを GitHub に置かない。
- 書体変更による文字幅・改行位置・行高の差を、全タブで確認する（ホームのメッセージ、診察券、記録の数値など）。

### 読み込み（ユーザー提供のスニペット）

`index.html` の `<head>` に入れる。

```html
<script>
  (function(d) {
    var config = {
      kitId: 'sza7xlm',
      scriptTimeout: 3000,
      async: true
    },
    h=d.documentElement,t=setTimeout(function(){h.className=h.className.replace(/\bwf-loading\b/g,"")+" wf-inactive";},config.scriptTimeout),tk=d.createElement("script"),f=false,s=d.getElementsByTagName("script")[0],a;h.className+=" wf-loading";tk.src='https://use.typekit.net/'+config.kitId+'.js';tk.async=true;tk.onload=tk.onreadystatechange=function(){a=this.readyState;if(f||a&&a!="complete"&&a!="loaded")return;f=true;clearTimeout(t);try{Typekit.load(config)}catch(e){}};s.parentNode.insertBefore(tk,s)
  })(document);
</script>
```

### ユーザー側の確認事項

Adobe Fonts の Web プロジェクトは、登録したドメインでしか配信されない。
プロジェクト設定のドメインに `hika0204.github.io` と `localhost` が入っているか確認が必要。
入っていないとフォントが読み込まれず fallback で表示される（実装側は `wf-inactive` のときも崩れないようにする）。

## Adobe Fonts kit の確定値（2026-12-01 ユーザー提供）

- family: `fot-udkakugo-large-pr6n`（表示名：FOT-UDKakugo Large Pr6N）
- 使用可能ウェイト：300 (L), 400 (R), 500 (M), 600 (DB), 700 (B)；normal
- 本文：Medium 500。見出し・太字：Semi Bold / DB 600。
- 実装で読み込むウェイトは日本語・欧文とも500と600だけ。欧文・数字はInterを使う。
- Figmaのレイヤー指定がこのルールと異なる場合も、ユーザーが指定した500／600を優先する。
