# のりもの 3D ずかん

[![のりもの 3D ずかん](ogp.jpg)](https://hosshan.github.io/norimono-3d-zukan/)

**▶ [サイトを開いて遊ぶ](https://hosshan.github.io/norimono-3d-zukan/)**

小さな子ども向けの、さわって遊べる 3D 乗り物図鑑。スマホ・タブレット・PC のブラウザで動きます。

- **ずかん**: 16 台を指で回して眺め、しかけ(はしごを伸ばす、離陸、発射など)を動かし、部品の説明を読む。4 つの部品を全部見つけると棚に ★ がつく(端末の localStorage に保存)
- **おおきさ くらべ**: 16 台を実寸比で並べ、身長 110cm の子どもと比べる
- 3D モデルも効果音もすべてコードで生成(モデルデータ・音声ファイルなし)

## 動かす

ビルド不要。ES Modules を使うため、ファイルを直接開かずサーバー経由で開きます。

```sh
python3 -m http.server 8000   # http://localhost:8000
```

`main` に入った変更は GitHub Pages に自動で反映されます。`#jet` のように id を付けると、その乗り物から開きます(`#size` で おおきさ くらべ)。

## 構成

| ファイル | 役割 |
| --- | --- |
| `js/data.js` | 図鑑の文章・数字・カメラ設定。**乗り物の追加はここから** |
| `js/models-rescue.js` / `js/models-road.js` / `js/models-other.js` | 各乗り物のモデルとしかけ(単位はメートル、前が +x) |
| `js/kit.js` | 箱・円柱・断面をつなぐ形・タイヤ・煙などの部品 |
| `js/world.js` | 背景の景色 |
| `js/stage.js` | 描画、カメラ、大きさ比べ、棚の絵 |
| `js/sound.js` | Web Audio による効果音の合成 |
| `js/main.js` | 画面の操作 |
| `ogp.jpg` | リンクを共有したときに出る画像(1200×630) |
| `vendor/` | three.js 0.187.0(`build/three.module.js` を esbuild で圧縮)とアドオン。MIT License |

乗り物を足すには、`Model` を返す関数を書き、`m.part()` で部品を 4 つ登録し、`m.update({ act, v, dt, time })` でしかけを動かして、`data.js` の `VEHICLES` に 1 項目足します。`act` はしかけの進み具合(0〜1)です。

数字は代表的な車種の「だいたい」の値です。はたらく車は日本の実車の寸法と特徴(左側通行、バスの左側の扉、5 段のはしご、持ち上がる赤色灯など)に合わせていますが、会社名・ロゴ・実在の所属名は使っていません。
