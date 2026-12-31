# yoso（要素）

Shiki v0.14.3 用の有限要素ライブラリ。外部依存なし。非構造三角形・四面体の一次要素で、定常伝導、微小変形の線形弾性、電位・応力による希薄種の輸送を計算します。

[日本語ガイド・計算結果の比較](https://ks250206.github.io/yoso/) · [ペレットと Li 層の連成例](examples/pellet/src/main.shiki) · [検証データ](docs/)

## 最初の計算

[Shiki v0.14.3](https://github.com/ks250206/shiki-lang/releases/tag/v0.14.3) の CLI を PATH に置きます。Linux x86_64 のインタープリターで検証しています。

```sh
git clone https://github.com/ks250206/yoso
cd yoso
shiki --frontend stage0 test --timeout-ms 180000
cd examples/pellet
shiki --frontend stage0 run -- 2 1000000 0.01 > result.vtk
```

引数は細分倍率、中央 50% にかける圧力（Pa）、印加電圧（V）。省略時は 1、1 MPa、10 mV。ParaView で result.vtk を開いて Apply を押し、J_A_m2 の Magnitude で着色します。例の物性値は仮定値です。

## 自分のプロジェクトで使う

隣に yoso を clone し、shiki.toml の `[dependencies]` に `yoso = { path = "../yoso" }` を追加します。

```shiki
import yoso as y

fn main() -> Result[Unit, String] effects { Console } {
  let m = y.rectangle(2.0,1.0,2,1)?
  let bc = [y.fix(0,3.0),y.fix(3,3.0),y.fix(2,0.0),y.fix(5,0.0)]
  let v = y.conduction(m,[1.0,1.0,2.0,2.0],Array.filled(4,0.0),bc)?
  println(v.values[1]) // 界面 1 V
  println(v.flux[0].x) // 2 A/m²
  Ok(())
}
```

## 実装と検証

| モジュール | 主な API |
| --- | --- |
| [fem](src/fem.shiki) | mesh, rectangle, assemble, System.solve, conduction, fix |
| [solid](src/solid.shiki) | Material, elasticity, Stress |
| [transport](src/transport.shiki) | mean_stress, drift_step |
| [compaction](src/compaction.shiki) | Sample, compact |
| [exchange](src/exchange.shiki) | gmsh（MSH 2.2 ASCII）, vtk（Legacy ASCII） |

これらの公開関数・型は yoso から直接参照できます。節点・要素は 0 始まり。2D は単位奥行きの平面ひずみ。材料は要素内一定、完全接着。検証には二層伝導、圧縮、自由膨張、輸送平衡、保存則、異常入力を含みます。再現用の 3 組の VTK は上のコマンドで細分倍率を 1、2、3 にして生成しました。

研究用の初期実装です。接触の開閉、粉体の局所塑性、Li のクリープ、界面電極反応、有限変形、双方向の非線形反復は対象外です。実験への適用前に材料同定とメッシュ・時間刻みの収束確認が必要です。

MIT License
