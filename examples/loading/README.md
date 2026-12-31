# 圧密中の厚さ・イオン伝導率の同定

同一試料・温度の単調載荷について、厚さ減少率と伝導率をそれぞれ独立に同定します。[ブラウザで比較](https://ks250206.github.io/yoso/loading.html) もできます。Shiki v0.14.3 の場合はこのディレクトリで実行します。

```sh
shiki --frontend stage0 run --policy policy.json -- tran.csv summary
shiki --frontend stage0 run --policy policy.json -- tran.csv > result.csv
```

自分の試料は [data/tran.csv](data/tran.csv) と同じ列名の別ファイル（例 `data/mine.csv`）にし、コマンドの `tran.csv` を `mine.csv` に変えます。読み取りポリシーのルートは data です。追加した測定表と出力 CSV は Git の対象から除外しています。上書きした tran.csv は除外されません。

| 列 | 意味 |
|---|---|
| pressure_mpa | 正の載荷圧力 MPa |
| thickness_loss_pct | 初期厚さに対する減少率、%（圧縮を正とする） |
| conductivity_ms_cm | 正のイオン伝導率、mS/cm |
| validation | 0 が同定用、1 が検証用。検証圧力は同定範囲内に置く |

圧力の異なる同定点を 4 点以上と検証点を 1 点以上用意します。重複測定や同じ試料片を複数使う場合は、検証目的に合わせて圧力や試料ごとに分割してください。温度や履歴を跨ぐ汎化性能はこの例では評価していません。

## 出典と加工

Tran ほか, “Uni‐Axial Densification of Slurry‐Casted Li₆PS₅Cl Tapes: The Role of Particle Size Distribution and Densification Pressure”, Advanced Materials (2025), [DOI 10.1002/adma.202501592](https://doi.org/10.1002/adma.202501592), [図 2k, 2l](https://pmc.ncbi.nlm.nih.gov/articles/PMC12306411/#adma202501592-fig-0002), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。同梱 CSV の測定列も CC BY 4.0 です。論文の著者による公開原表ではなく、yoso で図から概算した値です。

- 湿式粉砕 4 時間（紫色の丸）の載荷側を 100 MPa 刻みで読み取りました。未圧縮点と除荷側は除外しました。図 4a の計算値は使用していません。
- PDF の図 2（2050 × 1650 px）を左上原点で読みました。2k の 0、−30% は y ≈ 1102、1505。2l の常用対数 0、−1 は y ≈ 1147、1282 です。読み取った厚さ変化の符号を反転し約 0.5 ポイント単位で丸め、伝導率は概算した常用対数を約 0.01 単位に丸めてから逆変換しました。圧力、厚さ、伝導率とも図の読み取り誤差があります。
- 同定・検証の区分は yoso で追加しました。検証 3 点は 200、500、800 MPa。初期値、パラメーターの制約、圧力の正規化も同定行だけから決めています。
- 物性曲線は単調な経験式です。粉体の塑性則のパラメーターや界面抵抗は求まりません。電流は厚さ 100 µm、幅 1 mm、印加 10 mV の仮想平板の単位奥行き当たりで、実験の測定対象外です。

リポジトリ直下で `python scripts/compare_loading.py` を実行すると SciPy で別に同定し、同梱の数値表と照合します。検証指標は学習と同じ系列内での補間誤差です。
