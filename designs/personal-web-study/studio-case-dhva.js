(() => {
  "use strict";

  // Original dimensionless fields and sample loops; no repository assets or data.
  // Pocket parameters: center x, center y, and radii along x, y and z.
  const shapes = {
    pair: [[-1.43, -.13, 1.02, .83, 1.08], [1.46, .15, .86, .98, .78]],
    stretched: [[-1.38, .18, .78, 1.12, 1.16], [1.45, -.17, .94, .67, .64]],
  };
  const origin = [-2.8, -1.5, -1.4], h = .1;
  const nx = 57, ny = 31, nz = 29;
  const index = (i, j, k) => (k * ny + j) * nx + i;
  const coordinate = (grid, d) => origin[d] + h * grid;
  function sample(pockets) {
    const samples = new Float64Array(nx * ny * nz);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = coordinate(i, 0), y = coordinate(j, 1), z = coordinate(k, 2);
      samples[index(i, j, k)] = Math.min(...pockets.map(([cx, cy, a, b, c]) =>
        ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 + (z / c) ** 2 - 1));
    }
    return samples;
  }
  function interpolate(samples, [x, y, z]) {
    const u = (x - origin[0]) / h, v = (y - origin[1]) / h, w = (z - origin[2]) / h;
    const i = Math.floor(u), j = Math.floor(v), k = Math.floor(w);
    let value = 0;
    for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      value += samples[index(i + dx, j + dy, k + dz)] * (dx ? u-i : 1-u+i) * (dy ? v-j : 1-v+j) * (dz ? w-k : 1-w+k);
    }
    return value;
  }
  const angles = Array.from({ length: 48 }, (_, i) => [Math.cos(i * Math.PI / 24), Math.sin(i * Math.PI / 24)]);
  // Radial search is limited to these known star-shaped toy pockets, not general marching cubes.
  function section(samples, [cx, cy, a, b], z) {
    if (interpolate(samples, [cx, cy, z]) >= 0) return null;
    return angles.map(([u, v]) => {
      const at = r => [cx + r*a*u, cy + r*b*v, z];
      let lo = 0, hi = 1.04;
      for (let i = 0; i < 13; i++) {
        const mid = (lo + hi) / 2;
        if (interpolate(samples, at(mid)) < 0) lo = mid;
        else hi = mid;
      }
      return at((lo + hi) / 2);
    });
  }
  function prepare(pockets) {
    const samples = sample(pockets);
    const rings = pockets.map(pocket => Array.from({ length: 25 }, (_, i) => section(samples, pocket, (i / 12 - 1) * pocket[4])).filter(Boolean));
    // Predefined loops do not depend on the active slice or its sampled contours.
    const orbits = pockets.map(([cx, cy, a, b, c], i) => {
      const z = i ? .3 : -.35, scale = Math.sqrt(1 - (z/c)**2);
      return angles.map(([u, v]) => [cx + a*scale*u, cy + b*scale*v, z]);
    });
    orbits.push(angles.map(([u, v]) => [.26*u, .20*v, .18]));
    return { pockets, samples, rings, orbits };
  }
  const limit = .70;
  function locate(points, pockets) {
    const center = [0, 1, 2].map(d => points.reduce((sum, p) => sum + p[d], 0) / points.length);
    const distances = pockets.map(([cx, cy]) => Math.hypot(center[0] - cx, center[1] - cy, center[2]));
    const nearest = distances[0] <= distances[1] ? 0 : 1;
    return { center, distances, region: distances[nearest] <= limit ? nearest : -1 };
  }

  const iso = ([x, y, z]) => [123 + 35*x + 11*y, 112 - 15*y - 44*z + 5*x];
  const top = ([x, y]) => [383 + 37*x, 108 - 41*y];
  const path = (points, project, closed = false) => `M${points.map(p => project(p).map(v => v.toFixed(1)).join(",")).join("L")}${closed ? "Z" : ""}`;
  const stroke = (d, ink, width, extra = "") => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" ${extra}/>`;
  const geometryInk = "#256abf", orbitInk = "#d95926";
  const plane = z => [[-2.7, -1.3, z], [2.7, -1.3, z], [2.7, 1.3, z], [-2.7, 1.3, z]];
  function wire(rings, selected) {
    const color = selected ? geometryInk : "currentColor";
    const latitudes = rings.filter((_, i) => i % (selected ? 2 : 4) === 0).map(row => stroke(path(row, iso, true), color, selected ? 1.4 : 1)).join("");
    const meridians = Array.from({ length: 6 }, (_, i) => stroke(path(rings.map(row => row[i*8]), iso), color, 1)).join("");
    return `<g${selected ? ' data-case-motion' : ''} opacity="${selected ? '.86' : '.34'}">${latitudes}${meridians}</g>`;
  }

  studioCases["fermi-surface"] = ({ locale, e, number }) => {
    const t = (zh, en, ja) => [zh, en, ja][locale];
    const region = [t("区域 A", "Region A", "領域 A"), t("区域 B", "Region B", "領域 B")];
    const unassigned = t("未分配", "Unassigned", "割り当てなし");
    const unit = t("坐标均为无量纲示意值。", "All coordinates are dimensionless teaching values.", "座標はすべて教材用の無次元値。");
    const shapeNames = { pair: t("双口袋", "Two pockets", "2つのポケット"), stretched: t("细长双口袋", "Stretched pockets", "細長いポケット") };
    const orbitNames = { a: t("轨道 α", "Orbit α", "軌道 α"), b: t("轨道 β", "Orbit β", "軌道 β"), gap: t("轨道 γ（间隙测试）", "Orbit γ (gap test)", "軌道 γ（領域間のテスト）") };
    const fmt = value => number(Math.abs(value) < 1e-10 ? 0 : value, { maximumFractionDigits: 2 });
    const coords = values => `(${values.map(fmt).join(", ")})`;
    const select = (key, text, options, selected) => `<div class="case-controls"><label>${e(text)} <select data-dhva-${key}>${Object.entries(options).map(([id, label]) => `<option value="${id}"${id === selected ? " selected" : ""}>${e(label)}</option>`).join("")}</select></label></div>`;
    const figure = (content, caption) => `<figure class="case-figure" data-case-motion>${content}<figcaption>${e(caption)}</figcaption></figure>`;
    const table = (head, rows) => `<table class="case-table"><thead><tr>${head.map(value => `<th scope="col">${e(value)}</th>`).join("")}</tr></thead><tbody>${rows.map(([key, ...values]) => `<tr><th scope="row">${e(key)}</th>${values.map(value => `<td>${e(value)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    let z = .4, orbit = "a", shape = "pair", model = prepare(shapes[shape]);
    const points = () => model.orbits[{ a: 0, b: 1, gap: 2 }[orbit]];
    const result = () => locate(points(), model.pockets);
    const regionName = i => region[i] ?? unassigned;
    const crossSections = height => model.pockets.map(pocket => section(model.samples, pocket, height));

    function preview() {
      return `<title>${e(shapeNames[shape])}</title>${model.rings.map(rings => wire(rings, false)).join("")}`;
    }
    function gridTable() {
      return table([t("采样位置 (x, y, z)", "Sample position (x, y, z)", "サンプル座標 (x, y, z)"), "f(x, y, z)"], [[14, 14, 14], [28, 15, 14], [42, 17, 14], [42, 17, 26]].map(([i, j, k]) => [coords([i, j, k].map(coordinate)), fmt(model.samples[index(i, j, k)])]));
    }
    function sliceSummary() {
      const names = crossSections(z).flatMap((row, i) => row ? [region[i]] : []);
      return `<strong>z = ${e(fmt(z))}</strong> · <span data-case-result="dhva-contours" data-value="${names.length}">${e(t(`轮廓：${names.length} 条`, `Contours: ${names.length}`, `等値線：${names.length} 本`))}</span>${names.length ? ` · ${e(names.join(" / "))}` : ""}`;
    }
    function graphic(mode) {
      const slice = mode === "slice", current = slice ? null : points();
      const assignment = mode === "result" ? result().region : -1;
      const height = current ? current[0][2] : z;
      const left = t("三维等值面", "3D isosurface", "3D 等値面");
      const right = slice ? t("切面轮廓", "Slice contours", "断面の等値線") : t("轨道平面", "Orbit plane", "軌道面");
      const planePath = path(plane(height), iso, true);
      const slicePlane = `<path d="${planePath}" fill="currentColor" fill-opacity=".045" stroke="currentColor" stroke-opacity=".46" stroke-dasharray="2 4"/>`;
      const lines = model.rings.map((rings, i) => wire(rings, i === assignment)).join("");
      const axes = stroke(path([[-2.7, 0], [2.7, 0]], top), "currentColor", 1, 'opacity=".24"') + stroke(path([[0, -1.3], [0, 1.3]], top), "currentColor", 1, 'opacity=".24"');
      const outlines = crossSections(height).map((row, i) => {
        if (!row) return "";
        const active = slice || i === assignment, color = active ? geometryInk : "currentColor";
        const [px, py] = top(model.pockets[i]);
        return stroke(path(row, top, true), color, active ? 2 : 1.2, active ? 'data-case-motion' : 'opacity=".38"')
          + `<text x="${px.toFixed(1)}" y="${(py + 6).toFixed(1)}" text-anchor="middle">${i ? "B" : "A"}</text>`
          + (slice ? stroke(path(row, iso, true), color, 1.6) : "");
      }).join("");
      const loop = current ? `<g data-case-motion>${[iso, top].map(p => stroke(path(current, p, true), orbitInk, 2.1, 'stroke-dasharray="4 3"')).join("")}</g>` : "";
      return `<title>${e(`${left} / ${right}; z = ${fmt(height)}`)}</title><g fill="currentColor" font-size="19" font-family="system-ui, sans-serif"><text x="123" y="22" text-anchor="middle">${e(left)}</text><text x="383" y="22" text-anchor="middle">${e(right)}</text><path d="M253 38V192" stroke="currentColor" opacity=".22"/>${slicePlane}${lines}${axes}${outlines}${loop}<text x="486" y="104" font-size="14">x</text><text x="389" y="62" font-size="14">y</text><text x="383" y="199" text-anchor="middle">z = ${e(fmt(height))}</text></g>`;
    }
    function orbitSummary() {
      return `<strong>${e(orbitNames[orbit])}</strong> · z = ${e(fmt(points()[0][2]))} · ${e(t("48 个预先给定的点", "48 supplied points", "所与の48点"))}`;
    }
    function resultSummary() {
      const { region: i } = result();
      const detail = i < 0
        ? t("均值离两个区域的中心都太远，不强行匹配。", "The mean is too far from both region centers; no match is forced.", "平均座標がどちらの領域の中心からも離れているため、無理に割り当てない。")
        : t("这是可优先查看的候选区域，不是拓扑结论。", "This is a candidate region to inspect, not a topological conclusion.", "確認すべき候補領域であり、位相に関する結論ではない。");
      return `<strong data-case-result="dhva-assignment" data-value="${i < 0 ? 'unassigned' : 'ab'[i]}">${e(regionName(i))}</strong> · ${e(detail)}`;
    }
    function audit() {
      const { center, distances, region: i } = result();
      return table([t("复算项", "Check", "確認項目"), orbitNames[orbit]], [
        [t("平均坐标（各轴点坐标之和 ÷ 点数）", "Mean coordinates (sum per axis ÷ point count)", "平均座標（各軸の座標の和 ÷ 点数）"), `${coords(center)} · n = ${points().length}`],
        ...model.pockets.map(([cx, cy], j) => [region[j], `${coords([cx, cy, 0])} · d = ${fmt(distances[j])}`]),
        [t("教学距离阈值", "Demo distance cutoff", "教材用の距離しきい値"), `d ≤ ${fmt(limit)}`],
        [t("定位结果", "Location result", "照合結果"), regionName(i)],
      ]);
    }
    const views = { preview, gridTable, sliceSummary, orbitSummary, resultSummary, audit, slice: () => graphic("slice"), orbit: () => graphic("orbit"), result: () => graphic("result") };
    const dynamic = key => `<div data-dhva-view="${key}">${views[key]()}</div>`;
    const readout = key => `<p class="case-readout" aria-live="polite" data-dhva-view="${key}">${views[key]()}</p>`;
    const plot = mode => `<svg viewBox="0 0 510 215" role="img" data-dhva-view="${mode}">${views[mode]()}</svg>`;
    const slider = `<div class="case-controls"><label>${e(t("切面位置 z（即时应用）", "Slice position z (applies immediately)", "断面位置 z（即時反映）"))} <input type="range" min="-1.3" max="1.3" step="0.1" value="${z}" data-dhva-plane></label></div>`;
    return {
      lede: t("我做了一个三维查看工具，把外部计算好的量子振荡轨道放回费米面，帮助定位值得检查的区域。", "I built a 3D viewer that puts already-calculated quantum oscillation orbits back on a Fermi surface to show which regions to inspect.", "計算済みの量子振動軌道をフェルミ面に重ね、確認すべき領域を探せる三次元ビューアを作った。"),
      impact: {
        title: t("一张图里同时看轨道和曲面", "Inspect the orbit in its surface context", "軌道と曲面を同じ図で確認する"),
        text: t("选中一条已有轨道，查看它与重建曲面的位置关系。不必在轨道坐标与三维能量数据之间来回对照。", "Select an existing orbit and see it against the reconstructed surface instead of comparing orbit coordinates and 3D energy data separately.", "既存の軌道を選ぶと再構成した曲面に重ねて確認でき、軌道座標と三次元のエネルギーデータを別々に照合する必要がない。"),
      },
      example: {
        title: t("原创几何演示", "An original geometry demo", "オリジナルの幾何学デモ"),
        html: `<p>${e(t("两块模拟曲面、一个可移动的切面和三条虚构轨道。不是任何材料的计算结果。", "Two synthetic surface pockets, a movable slice and three invented orbits. These are not results for any material.", "合成した二つの曲面、移動できる断面、そして三つの架空の軌道。実在する材料の計算結果ではない。"))}</p>` + figure(`<svg viewBox="15 43 216 140" role="img" data-dhva-view="preview">${preview()}</svg>`, t("样例的两块等值面。", "The example’s two isosurface pockets.", "例に使う二つの等値面ポケット。")),
      },
      steps: [
        {
          title: t("能量场在网格上长什么样？", "What does the field look like on a grid?", "格子上の場はどんな値を持つ？"),
          text: t("每个三维网格点有一个标量 f。设 f = 0 为目标等值；正负号不同的采样点之间可能穿过曲面。", "Each 3D grid point stores one scalar, f. Set the target level to zero: the surface can cross between samples with opposite signs.", "三次元格子の各点にスカラー値 f がある。目標値を f = 0 にすると、符号の異なる点の間を等値面が通りうる。"),
          html: select("shape", t("虚构能量场", "Synthetic field", "合成場"), shapeNames, shape) + figure(dynamic("gridTable"), `${nx} × ${ny} × ${nz} · Δ = ${fmt(h)}. ${unit}`),
        },
        {
          title: t("切面穿过曲面时会留下什么？", "What does the plane cut out?", "平面で曲面を切ると何が現れる？"),
          text: t("沿 z 轴移动切面。三维曲面保持不变，右图只显示切面与曲面相交形成的零值轮廓。", "Move the plane along z. The 3D surface stays fixed, while the right panel shows only its intersection with the plane at f = 0.", "z 方向に断面を移動する。三次元の曲面は変わらず、右図には曲面と平面の交わりである f = 0 の等値線だけが現れる。"),
          html: slider + figure(plot("slice") + readout("sliceSummary"), t("左：线框与切面；右：从上方看切面里的实线轮廓。", "Left: wireframe and slice plane. Right: solid slice contours viewed from above.", "左：ワイヤーフレームと断面。右：断面を上から見た実線の等値線。")),
        },
        {
          title: t("已给定的轨道在哪里？", "Where is the supplied orbit?", "所与の軌道はどこを通る？"),
          text: t("选择一条独立给定的虚构轨道。视图移到该轨道自身的平面，不把上一步的切面轮廓当成轨道计算结果。", "Choose an independently supplied toy orbit. The view moves to its own plane rather than treating the previous slice as an orbit calculation.", "独立に与えた架空の軌道を選ぶ。表示はその軌道の平面に移り、前の手順の断面を軌道計算の結果として扱わない。"),
          html: select("orbit", t("选择预先给定的轨道", "Choose a supplied orbit", "所与の軌道を選ぶ"), orbitNames, orbit) + figure(plot("orbit") + readout("orbitSummary"), t("虚线：给定轨道；实线：同一平面上的曲面轮廓。", "Dashed: supplied orbit. Solid: surface contours in the same plane.", "破線：所与の軌道。実線：同じ平面上の曲面の等値線。")),
        },
        {
          title: t("该检查哪个候选区域？", "Which candidate region should we inspect?", "どの候補領域を確認すべき？"),
          text: t("演示用轨道坐标均值与两个区域的中心比较。回上一步选 γ，可看距离超限时为何不作指派。", "The demo compares the orbit’s mean coordinates with the two region centers. Go back and choose γ to see what happens when neither is close enough.", "教材では軌道の平均座標を二つの領域の中心と比較する。前の手順で γ を選ぶと、どちらの中心にも十分近くない例を確認できる。"),
          html: figure(plot("result") + readout("resultSummary"), t("加粗实线：候选区域；虚线：所选轨道。未分配时不高亮任何区域。", "Emphasized solid lines: candidate region. Dashed: selected orbit. An unassigned orbit highlights neither region.", "太い実線：候補領域。破線：選択中の軌道。割り当てがない場合はどの領域も強調しない。")),
        },
      ],
      evidence: [
        { title: t("查看器的工作", "What the viewer does", "ビューアの役割"), text: t("公开实现用 Marching Cubes 从能量网格提取等值面，用 HDBSCAN 对曲面顶点做空间聚类，再用轨道坐标均值和 approximate_predict 指派候选区域。SKEAF 提供已有轨道结果；我没有编写 SKEAF 本体。", "The public implementation extracts an isosurface from an energy grid with marching cubes, clusters surface vertices in space with HDBSCAN, and uses the orbit’s mean coordinates with approximate_predict for a candidate assignment. SKEAF supplies the existing orbit results; I did not write SKEAF itself.", "公開実装ではエネルギー格子から Marching Cubes で等値面を抽出し、HDBSCAN で曲面の頂点を空間的にクラスタリングする。軌道の平均座標を approximate_predict に渡して候補領域を割り当てる。軌道の計算結果を提供する SKEAF 本体は私の実装ではない。") },
        { title: t("定位不等于判定拓扑", "Location is not a topology test", "位置の照合は位相判定ではない"), text: t("空间聚类和轨道均值可以提示查看哪里，不能证明同一连通分支或判断曲面拓扑。这里的网格、图和示意轨道均为独立创作。", "Spatial clustering and an orbit’s mean position can guide inspection. They do not prove connected-component membership or determine surface topology. The grid, drawings and example orbits here are original.", "空間クラスタリングと軌道の平均座標は確認の手がかりになるが、同じ連結成分への所属や曲面の位相を証明するものではない。ここで使う格子・図・軌道は独自に作成した教材。") },
      ],
      notes: [
        { title: t("网格、等值面、切面和轨道", "Grid, isosurface, slice and orbit", "格子・等値面・断面・軌道"), text: t("等值面是三维空间中 f = 0 的集合，切面轮廓是这张曲面与固定 z 平面的交线。公开工具用 Marching Cubes 提取几何；本演示在网格点间做三线性插值，并沿已知教学口袋的径向搜索零值来画线框。示意轨道预先给定，不从滑块或频率计算。", "The isosurface is the set f = 0 in 3D; a slice contour is its intersection with a fixed-z plane. The public tool uses marching cubes. This demo interpolates the grid trilinearly and draws wireframe rings by finding zeros along rays from each known toy pocket center. The supplied orbit is independent of the slider and is not computed from a frequency.", "等値面は三次元で f = 0 を満たす点の集合、断面の等値線は等値面と z が一定の平面との交線。公開ツールは Marching Cubes を使う。このデモでは格子点間を三重線形補間し、教材用ポケットの既知の中心から放射状にゼロ点を探してワイヤーフレームを描く。軌道はあらかじめ定めてあり、スライダーや周波数から計算しない。") },
        { title: t("复算教学指派", "Recheck the demo assignment", "教材の割り当てを再計算する"), text: t("演示将轨道的 48 个点逐轴求算术平均，再量到区域中心的欧氏距离。只在最近距离不超过阈值时给出候选。这条距离规则不是公开工具的 HDBSCAN 指派。", "The demo averages the 48 orbit points coordinate by coordinate, then takes Euclidean distances to the region centers. The nearest region qualifies only within the cutoff. This distance rule is not the public tool’s HDBSCAN assignment.", "デモでは軌道上の48点について各座標の算術平均を求め、領域中心までのユークリッド距離を測る。最短距離がしきい値以内の場合だけ候補とする。この距離ルールは公開ツールの HDBSCAN による割り当てとは異なる。"), html: dynamic("audit") + `<p>${e(unit)}</p>` },
        { title: t("均值什么时候会误导？", "When can the mean mislead?", "平均座標はいつ当てにならない？"), text: t("一个绕着两个区域的环，平均坐标可能恰在两者之间；采样不均也会拉偏均值。即便获得标签，仍需检查轨道点与曲面的几何关系，而不是把标签当成证明。", "A loop around two regions can have its mean between them, and uneven sampling can move that mean. Even when the heuristic assigns a label, inspect the orbit points against the surface instead of treating the label as proof.", "二つの領域を囲むループでは平均座標が領域の間に来ることがあり、サンプリングの偏りでも平均は動く。ラベルが付いても証明とは考えず、点列と曲面の幾何学的な位置関係を確認する。") },
      ],
      mount({ root, signal, restart, refreshMotion }) {
        const shapeSelect = root.querySelector("[data-dhva-shape]");
        const zSlider = root.querySelector("[data-dhva-plane]");
        const orbitSelect = root.querySelector("[data-dhva-orbit]");
        const update = (...keys) => root.querySelectorAll("[data-dhva-view]").forEach(node => {
          if (keys.includes(node.dataset.dhvaView)) node.innerHTML = views[node.dataset.dhvaView]();
        });
        shapeSelect.addEventListener("change", () => {
          shape = shapeSelect.value;
          model = prepare(shapes[shape]);
          update(...Object.keys(views));
          restart(shapeSelect);
        }, { signal });
        zSlider.addEventListener("input", () => {
          z = zSlider.valueAsNumber;
          update("slice", "sliceSummary");
        }, { signal });
        orbitSelect.addEventListener("change", () => {
          orbit = orbitSelect.value;
          update("orbit", "orbitSummary", "result", "resultSummary", "audit");
          refreshMotion?.();
        }, { signal });
      },
    };
  };
})();
