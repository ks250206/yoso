# yoso（要素）

純 Shiki の汎用有限要素ライブラリ v0.2.0。Shiki v0.14.3 に対応し、外部依存はありません。三角形・四面体の P1 要素と疎行列ソルバーを使い、異方性拡散、定常・非定常伝熱、線形弾性、イオン輸送を解けます。独自の要素行列と荷重も組み立てられます。

[日本語ガイド](https://ks250206.github.io/yoso/) · [汎用 API と数値例](https://ks250206.github.io/yoso/guide.html) · [連成解析ビューア](https://ks250206.github.io/yoso/#pellet)

| 例題 | 学べること | 検証量 |
| --- | --- | --- |
| [cooling](examples/cooling/src/main.shiki) | 3D 非定常熱伝導・対流境界 | 熱収支と中心温度 |
| [aquifer](examples/aquifer/src/main.shiki) | 二層地盤の Darcy 流れ・流入境界 | 界面水頭と流量 |
| [beam](examples/beam/src/main.shiki) | 片持ち板・平面応力・面力 | 先端変位と反力 |
| [membrane](examples/membrane/src/main.shiki) | 任意の要素行列・数値積分 | 膜のたわみと周囲の反力 |
| [pellet](examples/pellet/src/main.shiki) | 電気・熱・力学・輸送の一方向連成 | 電力・熱・荷重・物質収支 |

## 最初の計算

[Shiki v0.14.3](https://github.com/ks250206/shiki-lang/releases/tag/v0.14.3) の CLI を PATH に置きます。Linux x86_64 のインタープリターで検証しています。

```sh
git clone https://github.com/ks250206/yoso
cd yoso
shiki --frontend stage0 test --timeout-ms 180000
(cd examples/cooling && shiki --frontend stage0 run > cooling.csv)
cd examples/pellet
shiki --frontend stage0 run -- 2 1000000 0.01 > result.vtk
```

ほかの例題も各ディレクトリで `shiki --frontend stage0 run` を実行できます。pellet の引数は細分倍率、中央 50% にかける圧力（Pa）、印加電圧（V）。省略時は 1、1 MPa、10 mV。ParaView で result.vtk を開いて Apply を押し、J_A_m2 の Magnitude で着色します。例の物性値は仮定値です。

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
| [boundary](src/boundary.shiki) | exterior, on_plane, tagged, prescribe, surface_load |
| [diffusion](src/diffusion.shiki) | Medium, Conductivity, isotropic, inflow, convection, steady, advance, assemble_diffusion |
| [forms](src/forms.shiki) | LocalForm, assemble_forms, quadrature, integral, probe |
| [fem](src/fem.shiki) | mesh, rectangle, cuboid, assemble, System.solve, conduction, fix |
| [solid](src/solid.shiki) | Material, elasticity, plane_stress, Stress |
| [transport](src/transport.shiki) | mean_stress, drift_step |
| [compaction](src/compaction.shiki) | Sample, compact |
| [exchange](src/exchange.shiki) | gmsh_model（外表面タグ付き）, gmsh（MSH 2.2 ASCII）, vtk（Legacy ASCII） |

これらの公開関数・型は yoso から直接参照できます。節点・要素は 0 始まり。2D 力学は単位奥行きで、elasticity は平面ひずみ、plane_stress は平面応力。材料は要素内一定、完全接着。検証には二層伝導、圧縮、自由膨張、輸送平衡、保存則、異常入力を含みます。再現用の 3 組の VTK は上のコマンドで細分倍率を 1、2、3 にして生成しました。

研究用の初期実装です。接触の開閉、粉体の局所塑性、Li のクリープ、界面電極反応、有限変形、双方向の非線形反復は対象外です。実験への適用前に材料同定とメッシュ・時間刻みの収束確認が必要です。

MIT License
