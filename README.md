# Folio

日本語の文章と数式を一緒に書いて、PDFに仕上げるMac用エディタです。

## AIにセットアップを頼む

Macを操作できるAIに、このまま送ってください。

> https://github.com/dmvdt/Folio のREADMEを読んで、このMacに合うFolioをインストールして。日本語のテスト文書を保存し、PDFを開いて文字が読めるところまで確認してね。本人の操作が必要なときだけ、次に押すボタンを教えて。最後にアプリとテスト文書の場所、未確認のことを教えて。

チャットだけのAIなら「一度に一手ずつ案内して」と付け加えてください。

## ダウンロード

**macOS 15以降** · [Folio 0.1.0 Beta 1](https://github.com/dmvdt/Folio/releases/tag/v0.1.0-beta.1) · ビルド不要

Appleメニュー →「このMacについて」で確認できます。

| 表示 | ダウンロード |
| --- | --- |
| チップが Apple Mシリーズ | [Apple Silicon版 ZIP](https://github.com/dmvdt/Folio/releases/download/v0.1.0-beta.1/Folio-0.1.0-beta.1-macOS-arm64.zip) |
| プロセッサが Intel Core など | [Intelテスト版 ZIP](https://github.com/dmvdt/Folio/releases/download/v0.1.0-beta.1/Folio-0.1.0-Intel-test.zip) |

Intel版はRosettaで動作確認済みです。Intel Mac実機では未検証です。

## セットアップ手順（AI・手動共通）

1. **Macを確認する。** AIは `sw_vers -productVersion` でOSを確認。15未満なら中止します。`sysctl -n hw.optional.arm64` が 1 ならApple Siliconです。判定できなければ「このMacについて」を確認します。Rosettaでは `uname -m` だけで判断しないでください。
2. **上の表からZIPを1つ取得する。** GitHubの「Code → Download ZIP」は配布アプリを含みません。AIは展開前に `shasum -a 256 "ZIPのパス"` で下の値と照合し、不一致なら開かずに中止します。
3. **ZIPを展開してFolio.appを「アプリケーション」に移す。** 既存のFolio.appがあれば上書きせず、まずその版を確認します。Finderから起動し、ホームに **Something new** が表示されることを確認します。
4. **日本語で書いて保存する。** **Something new** を選び「今日は晴れです。」と入力。Enterで改行し「明日も晴れるかな。」と続けます。⌘Sで新しい名前の `.folio` として保存します。Enterを続けて2回押すと段落が変わります。
5. **PDFを確認する。** 「ファイル」→「PDF を書き出し…」で新規PDFを保存し、プレビューで開きます。日本語が2行とも読めれば完了です。既存の原稿はテストに使わないでください。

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

- Folio-0.1.0-beta.1-macOS-arm64.zip

  `ec3c5fb3b7217f591e21b4c5b1d9d416bf272821d012d34fe7a7a4c8e2d8c892`
- Folio-0.1.0-Intel-test.zip

  `3bd2ff93da8649af84518957b2dfbbeb2a22a8030ab0368e1a4fe7e95974b2de`
