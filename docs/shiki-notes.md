# Shiki 本体への提案（yoso 1.5 の測定結果）

測定環境は Linux x86_64、Shiki v0.14.3、stage0 インタープリターです。API と上限は [shiki-lang main の確認時点](https://github.com/ks250206/shiki-lang/tree/efda6d04428325440a43c9fde509a48b1caad5f0) も参照しました。本体への変更は行っていません。

## 実装の進捗

| Shiki 本体への提案 | yoso v1.7 での対応 |
| --- | --- |
| [#1226 初期解の指定](https://github.com/ks250206/shiki-lang/issues/1226) | CG と BiCGSTAB の補正方程式を実装。EIS の前回解も利用 |
| [#1227 上限照会と診断](https://github.com/ks250206/shiki-lang/issues/1227) | v0.14.3 の既知の上限を静的に検査 |
| [#1228 COO の対応表と IC(0) の再利用](https://github.com/ks250206/shiki-lang/issues/1228) | COO の集約位置を保存。固定行列に対する IC(0) と疎コレスキー分解を再利用 |

[EIS と荷重ケースの検証](https://ks250206.github.io/yoso/sweep.html) · [連成計算の実測値と API の使い方](https://ks250206.github.io/yoso/reuse.html)

## 1. CG と BiCGSTAB に任意の初期解を渡せるようにする

[公開された反復法](https://github.com/ks250206/shiki-lang/blob/efda6d04428325440a43c9fde509a48b1caad5f0/crates/shiki-syntax/std/sparse.shiki#L66-L73) に、既存の呼び出しを維持したまま初期ベクトルを受け取る関数を追加する案です。[内部の solve](https://github.com/ks250206/shiki-lang/blob/efda6d04428325440a43c9fde509a48b1caad5f0/crates/shiki-interpreter/src/standard/sparse.rs#L471-L503) はすでに x を受け取ります。長さと有限性の検査、初期残差が許容値以内なら反復 0、右辺がゼロのときの処理、前回解が悪い場合の残差検査を共通にできます。

```sh
cd examples/large
for n in 64 128 256; do shiki --frontend stage0 run -- "$n" warm; done
```

正方形の内部節点に対応する 5 点行列を固定し、境界値 u=x の解を求めた後、中央付近の 1 自由度に 0.001 を加えました。IC(0) 前処理付き CG で、ゼロ初期値と、前回解からの補正方程式 Aδ=b−Ax₀ を比較しています。補正の許容値を変換し、どちらも元の右辺に対する相対残差を 10⁻¹⁰ 以下にしました。

| 自由度 | ゼロ初期値の反復数 | 補正の反復数 | 補正後の相対残差 |
|---:|---:|---:|---:|
| 4,096 | 74 | 48 | 8.36×10⁻¹¹ |
| 16,384 | 144 | 85 | 9.72×10⁻¹¹ |
| 65,536 | 270 | 153 | 9.07×10⁻¹¹ |

この条件では最大規模の反復回数が約 43% 減りました。補正用の行列ベクトル積と前処理の構築コストが別にかかります。実行時間の短縮率や非線形連成全体の加速率は未測定です。

## 2. 疎行列の上限を問い合わせ可能にし、失敗理由を区別する

[現行の実装](https://github.com/ks250206/shiki-lang/blob/efda6d04428325440a43c9fde509a48b1caad5f0/crates/shiki-interpreter/src/standard/sparse.rs#L3-L8) は各次元 262,144、非零項 2,097,152、計算量の上限 10⁹ を持ち、反復上限の指定範囲は 1〜1,000,000 です。利用側が実行前に上限を取得でき、超過時に上限名・指定値・許容範囲が出ると、分割数や前処理の選択に使えます。

yoso 1.4 の System.solve は 4n を渡すため、250,001 自由度で 1,000,004 となり、単位行列でも「invalid relative tolerance or iteration limit」で停止しました。yoso 1.5 では設定値を丸め、`shiki --frontend stage0 run -- 250001 diagonal` で 1 反復を確認しました。この設定ミスは yoso 側で修正済みです。

## 3. CSR の構造と IC(0) 前処理を再利用する

同一の節点接続をもつ FEM 反復では、COO の重複を集約する対応表を保存して値だけ再組み立てできると有用です。行列が同じで右辺のみ変わる場合は、IC(0) の構築と適用を別 API にする案もあります。係数変更時の再構築、境界条件や接続変更時の無効化を明示し、実際の効果は構築時間と解法時間を分けて測定します。v1.7 では yoso 側でこれらを実装し、荷重 21 条件の総時間を測定しました。構築単独の時間、任意の COO での速度差、Shiki 本体に実装した場合の効果は未測定です。
