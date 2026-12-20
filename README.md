# What's Folio?

LuaLaTeX 2026をエンジンに採用してGPT-6.3 Astraに作らせた万能エディタです。
学生の個人開発ですので細かいバグなどはあるかもしれません。
また、学生の個人開発なのでApple Developerなんとかに年100USDも払えるわけなく、Appleの高級な認証も受けていません。
ただ、便利さ・美しさについては、自信をもって作成しています。

# 散文
スマホのNoteの書きやすさで、TeXの綺麗さを実現し、ただし負荷をかけない。ことが思想です。
人生で何度か論文(の風上にも置けないクオリティですが論文とさせてください)、問題集をTeXで作成したことがあったので、TeXはある程度書いたことがあったのですが、なんせ毎日触るようなものでもないので、文法を少しずつ忘れてしまい、少しPDFを作成したいだけなのに技術本とVSCodeを何時間も眺めていたことが人生で何度もありました。
全てがGUIなのも好きではないですが、全て文字だと細かいエラーが多いし目が疲れてしまいます。
私にとって、わかりやすくGUIで見れる形になっている上で、Vimのようにキーボードで自由自在に動き回り、数式を綺麗に埋め込み、TeXを使って美しいアウトプットを得ることができるエディタが理想でした。
もちろん、アウトプットが美しいのならインプット画面も美しくあるべきです。
元々作りたかったのですが、そこまでの技術力はなく、いつか大学生になったら作ろう...くらいの心構えでいました。
ところが、気づいたらAIでみんな誰でもCodingができるぞ！という時代になっていて、それなら俺が作ってやろう！と思いFilioの制作に取り掛かりました。

## Setup

## 手動
1. **Macの対応を確認** | AIは `sw_vers -productVersion` でOSを確認。15未満なら中止します。`sysctl -n hw.optional.arm64` が 1 ならApple Siliconです。判定できなければ「このMacについて」を確認します。Rosettaでは `uname -m` だけで判断しないでください。
2. **下の表から対応するZIPをダウンロード** | GitHubの「Code → Download ZIP」は配布アプリを含みません。AIは展開前に `shasum -a 256 "ZIPのパス"` で下の値と照合し、不一致なら開かずに中止します。
3. **Zipを解答、初起動** | Zipを解凍したらFolioが出てくるのでダブルクリックしてください。上に書いたとおりAppleの認証を受けていないので初回は警告が表示されます。System Settings → Privacy and Security → 一番下にスクロールしてFilioをOpen Anyway
4. **Applicationへ** | 既存のFolio.appがあれば上書きせず、まずその版を確認します。そのうえで落としてきたFolioを入れるならばDownloadからApplications(アプリケーション)に移してください。
5. **ついにテスト！** | "Something new"を選び適当に入力。Enterで改行を試します。⌘Sで新しい名前の `.folio` として保存します。Enterを続けて2回押すと段落が変わります。
6. **結果の確認** |「ファイル」→「PDF を書き出し…」で新規PDFを保存し、プレビューで開きます。日本語が2行とも読めれば完了です。既存の原稿は破損の危険性を踏まえてテストに使わないでください。

### With AI
Macを操作できるAIに下の文このまま送ってください。
> https://github.com/dmvdt/Folio のREADMEを読んで、このMacに合うFolioをインストールして。日本語のテスト文書を保存し、PDFを開いて文字が読めるところまで確認してね。本人の操作が必要なときだけ、次に押すボタンを教えて。最後にアプリとテスト文書の場所、未確認のことを教えて。

また、チャットのみのAIなら「一度に一手ずつ案内して」と付け加えて自分の手で操作してください。

# Download

## Windows 11 x64 · 開発プレビュー 1

[Windows版 ZIP をダウンロード](https://github.com/dmvdt/Folio/releases/download/windows-preview-1/Folio-Windows-x64-Preview.zip) · [動作要件と制限](https://github.com/dmvdt/Folio/releases/tag/windows-preview-1)

**未署名・Windows実機での起動は未確認です。** ZIPを展開し、WebView2Loader.dll と Folio.exe を同じフォルダーに置いてください。WebView2 Runtime が必要です。PDF出力には日本語対応の TeX Live が必要です。

保存は別名保存のみで、自動保存・復旧は未対応です。画像や表を含む原稿はまだ開けません。まず空の文書でお試しください。

SHA-256 `0b55c837779de776e54463469ce2196e1aa157a33326b09cf64cdf8c70db186e`

## macOS

**macOS 15以降** · [Folio 0.1.0 Beta 3](https://github.com/dmvdt/Folio/releases/tag/v0.1.0-beta.3) · ビルド不要

Appleメニュー →「このMacについて」で確認できます。

| 表示 | ダウンロード |
| --- | --- |
| Apple M series | [Apple Silicon ver ZIP](https://github.com/dmvdt/Folio/releases/download/v0.1.0-beta.3/Folio-0.1.0-beta.3-macOS-arm64.zip) |
| Intel Core series | [Intel ver ZIP](https://github.com/dmvdt/Folio/releases/download/v0.1.0-beta.3/Folio-0.1.0-beta.3-macOS-x86_64.zip) |

Intel版はRosettaで動作確認を行なっています。Intel Mac実機では未検証です。

## Beta 3の主な変更

- 数式で **⌘B** または **B** を押し、次の英数字1文字を太字にできます。複数文字は選択してから押してください。TeX入力では `\mathbf{}` が入ります。
- 論文のタイトル・著者・日付、段落の配置を「Document」から変更できます。
- 表、PDFの見開きとズーム、セクション移動、TeXの分割書き出しを追加しました。
- 高度なTikZ・tcolorboxは1ページの図として挿入できます。挿入後の図の内部編集には対応していません。

### Beta 2以降から更新する場合

編集中の原稿を保存し、**Folio → アップデートを確認… → 更新に進む…** を選びます。表入りの文書は旧版では開けません。更新前の原稿を残してください。

### Beta 1から更新する場合

原稿を保存してFolioを終了し、今のアプリを別の場所に保管してから、上のZIPを展開し、新しいFolio.appを「アプリケーション」に移します。設定や原稿はそのまま使えます。新しい相互参照や数式マクロを使った文書は旧版で上書きしないでください。

次回からは原稿を保存して **Folio → アップデートを確認…** を選び、新版があれば **更新に進む…** を押します。アプリが配布元の署名を検証します。XMLを手動で取得する必要はありません。

# よくある問題
### 起動時に警告が出たら

このベータ版はAppleのDeveloper ID署名と公証を受けていません。開発元を確認できない場合は、配布元を信頼できると本人が判断した場合に限り、[Appleの案内](https://support.apple.com/ja-jp/102445)に沿って「システム設定」→「プライバシーとセキュリティ」で本人が許可します。破損やマルウェアの警告なら中止してください。AIは保護機能を無効化せず、パスワードをチャットで求めないでください。

### PDFを書き出せないとき

PDFの組版には日本語対応のLuaLaTeXが必要です。すでに使える場合は追加インストール不要です。AIはまず次を確認します。

~~~sh
/Library/TeX/texbin/lualatex --version
/Library/TeX/texbin/kpsewhich ltjsarticle.cls
/Library/TeX/texbin/kpsewhich tcolorbox.sty
~~~

別の場所にTeX Liveがあれば、その環境も確認します。未導入なら、本人にダウンロード容量と空き容量を伝えて了承を得てから、[MacTeX公式サイト](https://tug.org/mactex/)のフル版を導入します。管理者認証は本人がMac上で行います。Folioで保存してから起動し直し、手順5を再試行してください。

まだ失敗する場合は、OS、チップ、失敗した手順、最初のエラーを控えてください。原稿や個人情報を含むログは公開しないでください。

### ZIPのSHA-256

- Folio-0.1.0-beta.3-macOS-arm64.zip

  `c59564151da6958e5dbe908cb0a872845b71cc027a80cf0dec81e7b463779465`

- Folio-0.1.0-beta.3-macOS-x86_64.zip

  `28f807e264ff3cfe4614a4cf287c9f544efd15a7c3bf799d139f289c3048ce0b`
