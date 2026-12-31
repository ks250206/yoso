# yoso（要素）

純 Shiki の汎用有限要素ライブラリ v1.7.0。Shiki v0.14.3 に対応し、外部依存はありません。三角形・四面体の有限要素と疎行列ソルバーを使い、異方性拡散、定常・非定常伝熱、線形弾性、J2 弾塑性、Norton クリープ、剛体平面との接触、電極反応、イオン輸送を解けます。スカラー Poisson は三角形 P4、四面体 P2 まで。P1 ベースの有限変形・粉体圧密、摩擦接触、複素数 FEM、相場法、四場連成も利用できます。

[v1.7 EIS と荷重の反復計算](https://ks250206.github.io/yoso/sweep.html) · [v1.6 前回解と行列の再利用](https://ks250206.github.io/yoso/reuse.html) · [v1.5 圧密試験の CSV から物性を同定](https://ks250206.github.io/yoso/loading.html) · [v1.1–1.4 圧密から Li 電析・変形・破壊まで](https://ks250206.github.io/yoso/coupled.html) · [v1.0 ガイド](https://ks250206.github.io/yoso/v1.html) · [公開 API 検索](https://ks250206.github.io/yoso/api.html) · [ブラウザで電気・熱解析](https://ks250206.github.io/yoso/bench.html) · [v0.5–0.7 の実践ガイドと Li 電析ビューア](https://ks250206.github.io/yoso/research.html) · [v0.4.0 の 10 項目と検証結果](https://ks250206.github.io/yoso/advanced.html) · [日本語ガイド](https://ks250206.github.io/yoso/) · [非線形 FEM・双方向連成](https://ks250206.github.io/yoso/nonlinear.html) · [汎用 API と数値例](https://ks250206.github.io/yoso/guide.html) · [連成解析ビューア](https://ks250206.github.io/yoso/#pellet)

| 例題 | 学べること | 検証量 |
| --- | --- | --- |
| [sweep](examples/sweep/src/main.shiki) | EIS の周波数掃引 | インピーダンスの解析解と反復数 |
| [loads](examples/loads/src/main.shiki) | 同じ試料での電流密度の変更 | 電位分布と電流収支 |
| [loading](examples/loading) | 圧密中の厚さと伝導率の同定 | 検証点の誤差と平板の電流 |
| [adaptive_device](examples/adaptive_device/src/main.shiki) | 四場連成の自動時間刻み | 局所誤差と物質収支 |
| [meshes](examples/meshes/src/main.shiki) | 電析・損傷の収束調査 | 分割数と刻み幅への依存性 |
| [tooling](examples/tooling/src/main.shiki) | 有限変形粉体塑性 | 圧縮・除荷と硬化 |
| [interface](examples/interface/src/main.shiki) | 大滑り接触と混合モード剥離 | 接触反力と損傷履歴 |
| [reactor](examples/reactor/src/main.shiki) | 多成分輸送と電析 | 電荷と物質収支 |
| [electrofracture](examples/electrofracture/src/main.shiki) | 電析と弾塑性・破壊 | 塑性・クリープ・損傷と収支 |
| [closure](examples/closure/src/main.shiki) | 亀裂閉口 | 開口量とエネルギー |
| [bench](examples/bench/src/main.shiki) | 電極と材料配置の編集 | 電流集中とジュール発熱 |
| [fracture3d](examples/fracture3d/src/main.shiki) | 四面体の AT2 破壊 | 主ひずみと損傷 |
| [cycling](examples/cycling/src/main.shiki) | 電析と破壊の双方向連成 | 電荷・Li 収支と損傷 |
| [restart](examples/restart/src/main.shiki) | 解析の保存と再開 | 連続実行との一致 |
| [study](examples/study/src/main.shiki) | スイープと有界最小二乗法 | 2 層の伝導率同定 |
| [nafems](examples/nafems/src/main.shiki) | NAFEMS T4 | 温度とメッシュ収束 |
| [cap](examples/cap/src/main.shiki) | せん断と圧密の連成 | 降伏面と硬化 |
| [sliding](examples/sliding/src/main.shiki) | 大滑りと界面剥離 | 接触相手と損傷履歴 |
| [electrolyte](examples/electrolyte/src/main.shiki) | 多成分電解質 | 電位分布と物質収支 |
| [plating](examples/plating/src/main.shiki) | 電析と溶解 | 界面形状と Li 収支 |
| [crack](examples/crack/src/main.shiki) | 変位と破壊の交互反復 | 損傷の不可逆性 |
| [grains](examples/grains/src/main.shiki) | 多相粒成長 | 各相の体積分率 |
| [adaptive](examples/adaptive/src/main.shiki) | 適応メッシュ | 誤差指標と細分化 |
| [cylinder](examples/cylinder/src/main.shiki) | 軸対称円柱 | 電流・周方向応力 |
| [large](examples/large/src/main.shiki) | 疎行列・三重対角系 | 残差と解析解 |
| [powder](examples/powder/src/main.shiki) | 有限変形・粉体圧密 | 除荷後の相対密度 |
| [contact](examples/contact/src/main.shiki) | 二物体の摩擦接触 | 滑りと接触抵抗 |
| [device](examples/device/src/main.shiki) | 電気・熱・力学・輸送 | 四場の反復と収支 |
| [eis](examples/eis/src/main.shiki) | 複素数 FEM | 電極間インピーダンス |
| [phasefield](examples/phasefield/src/main.shiki) | 相分離 | 物質量・自由エネルギー |
| [press](examples/press/src/main.shiki) | 剛体板による圧縮・保持・除荷 | 接触圧、塑性・クリープひずみ、食い込み |
| [polarization](examples/polarization/src/main.shiki) | Butler–Volmer 境界と電気・熱の双方向連成 | 電流収支、体積・界面発熱 |
| [swelling](examples/swelling/src/main.shiki) | 濃度膨張と応力駆動輸送の双方向連成 | 濃度分布と物質収支 |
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
(cd examples/press && shiki --frontend stage0 run -- 1 1e14 > press.csv)
(cd examples/cooling && shiki --frontend stage0 run > cooling.csv)
cd examples/pellet
shiki --frontend stage0 run -- 2 1000000 0.01 > result.vtk
```

[loading](examples/loading) では CSV 読み取りに `shiki --frontend stage0 run --policy policy.json` を使います。ほかの例題も各ディレクトリで `shiki --frontend stage0 run` を実行できます。press の引数は 30 秒区間の分割数と接触剛性（Pa/m）です。pellet の引数は細分倍率、中央 50% にかける圧力（Pa）、印加電圧（V）。省略時は 1、1 MPa、10 mV。ParaView で result.vtk を開いて Apply を押し、J_A_m2 の Magnitude で着色します。例の物性値は仮定値です。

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

## v1.7 の周波数掃引と荷重ケース

- `impedance` は導電率と容量の行列を一度組み立てます。`prepare_ac` と `ac_sweep` では周波数ごとの残差、反復数、前回解の採否も取得できます。均質層の 21 点で BiCGSTAB の合計反復数が 891 回から 406 回に減りました。
- 非対称系に前回解を渡すには `general_solve_from` を使います。同じ正定値行列で右辺だけ変える場合は `prepare_loads` と `solve_load` で疎コレスキー分解または IC(0) を再利用できます。
- `prepare_assembly` と `reassemble` は、同じ順番で並ぶ要素の寄与を CSR に集約します。係数を変更した場合、数値分解は作り直します。
- [測定条件と各周波数の結果](https://ks250206.github.io/yoso/sweep.html) · [比較スクリプト](scripts/bench_sweep.py)

## v1.6 の反復計算

- `sparse_solve_from` は前回の解を初期値に使い、変更された拘束を反映して補正方程式を解きます。局所荷重を変えた 65,536 自由度の例では CG が 270 回から 153 回に減りました。
- `prepare_fracture` と `solve_fracture` は固定した AT2 行列と対角位置を再利用します。`couple_with` は収束判定に使った試行結果を保持します。
- [電析・破壊の連成例と測定条件](https://ks250206.github.io/yoso/reuse.html) では 24 分割の 5 ステップが中央値で 23.96 秒から 16.80 秒になりました。各 3 回、Linux x86_64、Shiki v0.14.3 stage0 での測定です。
- `check_sparse_size` は次元と入力項数を事前に検査します。[Shiki 本体への提案と yoso での対応範囲](docs/shiki-notes.md) も参照してください。

## v1.5 の実測比較とメッシュ収束

- [ブラウザで物性同定](https://ks250206.github.io/yoso/loading.html) できます。CSV は端末内で処理します。[Tran ほかの図 2k・2l を読み取った概算値](examples/loading) では、同定 7 点・検証 3 点の伝導率 MAPE が 4.14%、厚さ減少率 RMSE が 0.96 ポイントでした。湿式粉砕 4 時間の Li₆PS₅Cl テープでの補間です。
- [亀裂先端近傍の細分化](https://ks250206.github.io/yoso/loading.html#mesh) により、48 → 72 分割での損傷増分の変化は等間隔の 3.74% から 1.53% になり、不等間隔の 72 → 96 分割では 0.64% でした。収束判定は観測量ごとに必要です。
- System.solve の反復数設定を修正し、250,001 自由度の対角系を検証しました。[Shiki 本体への提案と再現手順](docs/shiki-notes.md) に初期値付き CG の測定結果をまとめました。

## v1.1–1.4 の連成解析

[実践ガイドと CSV](https://ks250206.github.io/yoso/coupled.html) に 10 項目の適用条件と数値例をまとめました。リポジトリ直下で次を実行します。

```sh
(cd examples/electrofracture && shiki --frontend stage0 run) > cell.csv
(cd examples/meshes && shiki --frontend stage0 run -- fine) > fine.csv
```

- v1.1 の refine_model は領域・境界タグを保持し、細分後の節点場と要素履歴を移せます。境界条件・荷重・接触積分は再設定します。自動時間刻みは荷重の不連続点で区切ります。
- v1.2 の press_step は有限変形の修正 Cam Clay または簡略 Drucker–Prager Cap、大滑り・混合モード剥離を扱います。数値微分の接線と面の全探索を使い、投影は面内に限定します。
- v1.3 の reactive_step は多成分輸送と電極反応を連成します。析出種は陽イオン 1 種です。核生成位置と閾値を指定します。
- v1.4 の battery_step は微小ひずみ J2 塑性、Norton クリープ、圧縮時に体積剛性を保つ AT2 損傷を輸送・電析と反復します。electrofracture では圧密から物性を一方向に渡します。BatteryState はファイル保存対象外です。
- [電気・熱](scripts/compare_fem.py)と[初期亀裂](scripts/compare_crack.py)は scikit-fem 11 と照合します。時刻歴全体は未照合です。meshes の損傷増分は 6 分割から 24 分割で約 20% 変わり、まだ収束していません。

## v1.0 の使い方と互換性

- [bench](https://ks250206.github.io/yoso/bench.html) で材料配置と電極幅を編集し、電流密度・温度を確認できます。保存した条件は examples/bench の CLI でも読めます。ローカルで Web 版をビルドするにはリポジトリ直下で `bash scripts/build-panel.sh` を実行します。Shiki の公式 Linux 配布物を使用してください。
- [cycling](examples/cycling/src/main.shiki) は電析・溶解に伴う固有ひずみと、AT2 損傷に依存する反応面積を反復します。[restart](examples/restart) は同一モデルでの継続計算です。保存対象は CycleState で、他のソルバーの状態や将来の電圧履歴は含みません。
- 1.x の互換性検査は yoso が再公開する関数・構造体と Mesh、System の公開メソッドが対象です。Shiki v0.14.3 の `shiki doc` から得た [1.0 の宣言](scripts/api-v1.json) と照合します。数値結果の検査は [CSV 回帰テスト](scripts/regression.py) で行います。

## 実装と検証

| モジュール | 主な API |
| --- | --- |
| [prepared](src/prepared.shiki) | prepare_assembly, reassemble, prepare_loads, solve_load |
| [loading](src/loading.shiki) | read_loading, fit_loading, predict_loading, validate_loading |
| [transfer](src/transfer.shiki) | refine_model, inherit_cells, prolong, transfer_mechanics, transfer_cycle |
| [timeloop](src/timeloop.shiki) | evolve, cycle_until, device_until |
| [powder](src/powder.shiki) / [tooling](src/tooling.shiki) | Powder, powder_element, Press, unpressed, press_step |
| [mixed](src/mixed.shiki) | Interface, intact, interact |
| [reactive](src/reactive.shiki) | Reactor, diffuse_seed, reactive_step |
| [unilateral](src/unilateral.shiki) | FractureLaw, unilateral_step, Energy |
| [battery](src/battery.shiki) | Battery, battery_step, battery_until, transfer_battery |
| [checkpoint](src/checkpoint.shiki) | save_cycle, restore_cycle |
| [cycling](src/cycling.shiki) | CycleModel, CycleState, inventory, cycle_step |
| [bench](src/bench.shiki) | read_panel, write_panel, solve_panel |
| [study](src/study.shiki) / [weak](src/weak.shiki) | integrate_time, sweep_grid, identify, weak_form, error_norms, convergence_rate |
| [cap](src/cap.shiki) / [sliding](src/sliding.shiki) | cam_clay, slide |
| [electrolyte](src/electrolyte.shiki) | pnp_step, activity_rate |
| [crack](src/crack.shiki) / [plating](src/plating.shiki) / [grains](src/grains.shiki) | crack_step, plating_step, grain_step |
| [adapt](src/adapt.shiki) / [highorder](src/highorder.shiki) | estimate_error, adapt_mesh, refine, p2, lagrange |
| [axis](src/axis.shiki) | axis_system, axis_pressure, axis_solid |
| [iterative](src/iterative.shiki) | sparse_solve, sparse_solve_from, chain_solve, general_solve, general_solve_from |
| [finite](src/finite.shiki) / [joint](src/joint.shiki) | finite_step, powder_update, coulomb, contact_resistance |
| [device](src/device.shiki) | Device, DeviceState, device_step |
| [frequency](src/frequency.shiki) | harmonic, ac_field, linearized_port, impedance, prepare_ac, ac_at, ac_sweep |
| [phase](src/phase.shiki) | allen_cahn, cahn_hilliard, fracture_phase, fracture_seeded, prepare_fracture, solve_fracture |
| [nonlinear](src/nonlinear.shiki) | newton, couple, couple_with, Tolerance |
| [rheology](src/rheology.shiki) | Alloy, History, virgin, update_material |
| [mechanics](src/mechanics.shiki) | Stop, LoadStep, unloaded, mechanical_step |
| [electrode](src/electrode.shiki) | Kinetics, Electrode, butler_volmer, electrode_solve |
| [coupling](src/coupling.shiki) | Conductor, CellProblem, electrothermal |
| [swelling](src/swelling.shiki) | Swelling, swelling_step |
| [boundary](src/boundary.shiki) | exterior, on_plane, tagged, prescribe, surface_load |
| [diffusion](src/diffusion.shiki) | Medium, Conductivity, isotropic, inflow, convection, steady, advance, assemble_diffusion |
| [forms](src/forms.shiki) | LocalForm, assemble_forms, quadrature, integral, probe |
| [fem](src/fem.shiki) | mesh, rectangle, graded_rectangle, cuboid, assemble, sparse_limits, check_sparse_size, System.solve, conduction, fix |
| [solid](src/solid.shiki) | Material, elasticity, plane_stress, Stress |
| [transport](src/transport.shiki) | mean_stress, drift_step |
| [compaction](src/compaction.shiki) | Sample, compact |
| [exchange](src/exchange.shiki) | gmsh_model（外表面タグ付き）, gmsh（MSH 2.2 ASCII）, vtk（Legacy ASCII） |

これらの公開関数・型は yoso から直接参照できます。節点・要素は 0 始まり。2D 力学は単位奥行きで、elasticity は平面ひずみ、plane_stress は平面応力。材料は要素内一定、共有節点は完全接着。検証には二層伝導、圧縮、自由膨張、輸送平衡、保存則、異常入力を含みます。再現用の 3 組の VTK は上のコマンドで細分倍率を 1、2、3 にして生成しました。

## 計算規模と適用範囲

- Shiki v0.14.3 の標準 CSR は各次元 262,144 が上限です。examples/large で `shiki --frontend stage0 run -- 512 grid` を実行すると、262,144 自由度の 2D 問題を IC(0) 前処理付き CG で検証できます。100 万節点は三重対角行列を使う 1D 専用経路です。
- 微小ひずみの mechanical_step は J2 弾塑性・クリープ・剛体面。finite_step は圧縮性 neo-Hookean 材料、体積硬化型の圧密、対応節点間の小滑り摩擦接触を扱います。拘束後の接線は正定値を仮定します。
- device_step は電気・熱・微小ひずみ力学を準静的に解き、輸送ステップごとに温度と濃度の両方を収束させます。有限変形経路とは別です。
- EIS 順解析の結果は Hz、Ω、符号付き虚部で出力します。[Zairyo 連携例](integrations/zairyo) で Spectrum.new と Nyquist 描画を実行できます。スペクトルの解析・等価回路フィット・DRT は Zairyo が担当します。
- cam_clay は比例三軸載荷の材料点更新、slide は 2D の点と折れ線の接触力・剥離履歴の評価です。finite_step への自動組み込みはありません。
- pnp_step は多成分輸送と Poisson 方程式の反復解法です。plating_step は等電位の金属と電解質の有効伝導・拡散を仮定します。plating の例は損傷を固定し、cycling は電析ひずみと損傷依存の反応面積を反復します。crack_step は平面ひずみと三次元に対応します。デンドライトの自発核生成や短絡時間の予測は未検証です。
- 数値例の物性値は仮定値です。実験への適用前に物性同定とメッシュ・時間刻み・接触剛性・収束許容値の感度確認が必要です。

MIT License
