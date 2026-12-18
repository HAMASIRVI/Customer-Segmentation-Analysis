const $ = (id) => document.getElementById(id);
const sum = (a) => a.reduce((x, y) => x + y, 0);
const num = (x) => x.toLocaleString("en-GB", { maximumFractionDigits: 1 });
const cash = (x) => "£" + Math.round(x).toLocaleString("en-GB");
const pct = (a, b) => ((100 * a) / b).toFixed(1) + "%";
const short = (x) =>
  "£" + (x >= 1e6 ? (x / 1e6).toFixed(2) + "M" : Math.round(x / 1000) + "k");
const names = ["Champions", "Loyal", "Needs attention", "At risk"];
const ranges = ["10–12", "8–9", "5–7", "3–4"];
const colors = ["#4b4be2", "#0caa99", "#f5ac43", "#ef7186"];
const labels = [
  "Dec",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const month = (i) =>
  labels[i] + (i ? " 2011" : " 2010") + (i === 12 ? " (1–9)" : "");
const iconPaths = {
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  date: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2",
  down: "M6 9l6 6 6-6",
  export: "M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
  money: "M17 7a4 4 0 0 0-8 0v8q0 3-3 4h12M6 12h9",
  people:
    "M15 21v-2q0-4-4-4H6q-4 0-4 4v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16 4q6 3 0 7m1 4q5 0 5 6",
  bag: "M4 7h16l1 14H3L4 7M8 10V6a4 4 0 0 1 8 0v4",
  tag: "M3 3h9l10 10-9 9L3 12ZM7 7h1v1H7Z",
};
const icon = (k) =>
  '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  iconPaths[k] +
  '"/></svg>';
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
let metric = 0,
  mix = 0,
  d,
  total,
  gross,
  buyers,
  orders;
const tag = (i) =>
  `<span class="seg"><i class="dot" style="--c:${colors[i]}"></i>${names[i]}</span>`;
const bar = (x, c) =>
  `<div class="bar"><div style="width:${100 * x}%;--c:${c}"></div></div>`;
function spark(values, i, c) {
  const a = values.slice(0, 12),
    min = Math.min(...a),
    range = Math.max(...a) - min;
  const path = a
    .map(
      (v, j) =>
        (j ? "L" : "M") + (j * 8 + 2) + " " + (34 - (30 * (v - min)) / range),
    )
    .join(" ");
  return `<svg aria-hidden="true" viewBox="0 0 92 42"><defs><linearGradient id="s${i}" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".18"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${path}V41H2Z" fill="url(#s${i})"/><path d="${path}" stroke="${c}" stroke-width="2" stroke-linejoin="round" fill="none" stroke-linecap="round"/></svg>`;
}
function metrics() {
  const repeat = sum(d.groups.map((g) => g.repeat));
  $("metrics").innerHTML = [
    [
      "Net sales",
      short(total),
      short(sum(d.credit)) + " in credits",
      "money",
      d.net,
      colors[0],
      cash(total),
    ],
    [
      "Unique buyers",
      num(buyers),
      pct(repeat, buyers) + " repeat buyers",
      "people",
      d.buyers,
      colors[1],
    ],
    [
      "Orders",
      num(orders),
      (orders / buyers).toFixed(2) + " per buyer",
      "bag",
      d.orders,
      "#8b55da",
    ],
    [
      "Avg. order value",
      cash(gross / orders),
      "Before credits",
      "tag",
      d.gross.map((g, i) => g / d.orders[i]),
      "#dc831d",
    ],
  ]
    .map(
      ([k, v, n, ic, a, c, exact], i) =>
        `<div class="kpi" style="--tone:${c};--tint:${c}13" title="${exact || v} · Monthly trend through Nov 2011"><div class="klabel"><span>${icon(ic)}</span>${k}</div><strong>${v}</strong><div class="muted">${n}</div>${spark(a, i, c)}</div>`,
    )
    .join("");
}
function trend() {
  const data = [d.net, d.orders, d.buyers][metric],
    fmt = metric ? num : cash;
  const w = $("trend").clientWidth,
    h = 242,
    l = 51,
    r = w - 16,
    b = 210;
  const max = Math.max(...data),
    step = 10 ** Math.floor(Math.log10(max / 4)),
    unit = (Math.ceil((max / 4 / step) * 2) * step) / 2;
  const x = (i) => l + ((r - l) * i) / 12,
    y = (n) => b - ((b - 20) * n) / (4 * unit);
  const peak = data.indexOf(max),
    text = (xx, yy, str, a = "middle") =>
      `<text x="${xx}" y="${yy}" text-anchor="${a}">${str}</text>`;
  const pts = data.map((v, i) => x(i) + "," + y(v));
  let svg =
    '<defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#494adf" stop-opacity=".21"/><stop offset="1" stop-color="#494adf" stop-opacity=".015"/></linearGradient></defs>';
  for (let j = 0; j <= 4; j++) {
    const v = j * unit;
    svg +=
      `<path stroke="#e2e7f0" stroke-dasharray="4 4" d="M${l} ${y(v)}H${r}"/>` +
      text(
        l - 9,
        y(v) + 4,
        metric
          ? num(v)
          : v === 0
            ? "£0"
            : v >= 1e6
              ? "£" + num(v / 1e6) + "m"
              : "£" + num(v / 1000) + "k",
        "end",
      );
  }
  svg += `<path d="M${pts.slice(0, 12).join("L")}V${b}H${l}Z" fill="url(#area)"/><polyline points="${pts.slice(0, 12).join(" ")}" fill="none" stroke="#494adf" stroke-width="3" stroke-linejoin="round"/><path d="M${pts[11]}L${pts[12]}" stroke="#8587e8" stroke-width="2.5" stroke-dasharray="5 5"/>`;
  data.forEach((v, i) => {
    if (w >= 480 || i % 2 === 0)
      svg += text(x(i), 233, labels[i] + (i === 12 ? "*" : ""));
    svg += `<circle cx="${x(i)}" cy="${y(v)}" r="${i === peak ? 5 : 3.3}" fill="${i === peak ? colors[0] : "white"}" stroke="${colors[0]}" stroke-width="2"/>`;
  });
  $("trend").innerHTML =
    `<svg width="${w}" height="${h}" role="img" aria-label="Monthly ${["net sales", "orders", "buyers"][metric]}. Exact figures below.">${svg}<path id="guideLine" fill="none" stroke="#767fe0" stroke-dasharray="3 4"/></svg><div id="tip" hidden></div>`;
  $("trend").onpointermove = $("trend").onpointerdown = (e) => {
    const i = Math.min(
      12,
      Math.max(
        0,
        Math.round(
          (12 * (e.clientX - $("trend").getBoundingClientRect().left - l)) /
            (r - l),
        ),
      ),
    );
    $("guideLine").setAttribute("d", `M${x(i)} 12V${b}`);
    const tip = $("tip");
    tip.hidden = false;
    tip.innerHTML = month(i) + "<b>" + fmt(data[i]) + "</b>";
    tip.style.left = Math.min(w - tip.offsetWidth, x(i) + 10) + "px";
    tip.style.top = Math.max(0, y(data[i]) - 72) + "px";
  };
  $("trend").onpointerleave = () => {
    $("tip").hidden = true;
    $("guideLine").removeAttribute("d");
  };
  $("peak").innerHTML =
    `${["Net sales", "Orders", "Buyer numbers"][metric]} peaked at <b>${fmt(max)}</b> in <b>${month(peak)}</b>. *Dec 2011 covers 9 days.`;
}
function donut() {
  const key = mix ? "sales" : "n",
    base = mix ? gross : buyers;
  let offset = 0;
  const circles = d.groups
    .map((g, i) => {
      const n = (g[key] / base) * 100;
      const arc = `<circle cx="60" cy="60" r="49" pathLength="100" stroke="${colors[i]}" stroke-width="17" fill="none" stroke-dasharray="${Math.max(0.1, n - 0.48)} 100" stroke-dashoffset="-${offset}"><title>${names[i]} · ${mix ? cash(g.sales) : num(g.n)}</title></circle>`;
      offset += n;
      return arc;
    })
    .join("");
  $("donut").innerHTML =
    `<div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true">${circles}</svg><div><strong>${mix ? short(gross) : num(buyers)}</strong>${mix ? "Gross sales" : "Buyers"}</div></div><div class="legend">${d.groups.map((g, i) => `<div class="row">${tag(i)}<b>${pct(g[key], base)}</b></div>`).join("")}</div>`;
  const g = d.groups[0];
  $("takeaway").innerHTML =
    `Champions account for <b>${pct(g.n, buyers)}</b> of buyers and <b>${pct(g.sales, gross)}</b> of gross sales.`;
}
const columns = [
  "Segment",
  "Score",
  "Buyers",
  "Gross sales",
  "Sales share",
  "Orders / buyer",
  "Median days since order",
  "Repeat buyers",
];
const monthly = [
  "Month",
  "Gross sales",
  "Credits",
  "Net sales",
  "Orders",
  "Buyers",
];
const dataRows = () =>
  d.groups.map((g, i) => [
    names[i],
    ranges[i],
    g.n,
    g.sales.toFixed(2),
    pct(g.sales, gross),
    (g.orders / g.n).toFixed(2),
    g.days,
    pct(g.repeat, g.n),
  ]);
const monthlyRows = () =>
  labels.map((_, i) => [
    month(i),
    d.gross[i].toFixed(2),
    d.credit[i].toFixed(2),
    d.net[i].toFixed(2),
    d.orders[i],
    d.buyers[i],
  ]);
function table(id, cols, rows) {
  $(id).innerHTML =
    "<thead><tr>" +
    cols.map((c) => '<th scope="col">' + c + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (row) =>
          "<tr>" + row.map((v) => "<td>" + v + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody>";
}
function breakdown() {
  table(
    "profiles",
    columns,
    dataRows().map((a, i) => [
      tag(i),
      a[1],
      num(a[2]),
      cash(+a[3]),
      a[4] + bar(d.groups[i].sales / gross, colors[i]),
      ...a.slice(5),
    ]),
  );
  table(
    "months",
    monthly,
    monthlyRows().map(([m, ...a]) => [
      m,
      ...a.map((v, i) => (i < 3 ? cash(+v) : num(v))),
    ]),
  );
  const focus = d.groups[2];
  $("action").innerHTML =
    `<b>Retention opportunity</b> · Of the ${num(focus.n)} buyers in Needs attention, ${num(focus.once)} ordered once and ${num(focus.repeat)} ordered more than once. Test a second-order offer with the first group and a reminder with the second. Compare 30-day repurchase rates against a holdout in each group.`;
  const rank = (a, c) =>
    a
      .map(
        ([name, value, title]) =>
          `<div class="rank"><div class="row"><span>${title || name}</span><b>${cash(value)}</b></div>${bar(value / a[0][1], c)}</div>`,
      )
      .join("");
  $("products").innerHTML = rank(d.products, colors[0]);
  const uk = $("market").selectedIndex === 1;
  $("geoTitle").textContent = uk ? "Top UK sales months" : "Top markets";
  $("markets").innerHTML = rank(
    uk
      ? d.net
          .map((v, i) => [month(i), v])
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
      : d.countries,
    colors[1],
  );
  $("reconcile").textContent =
    `For this selection, ${num(d.lines)} purchase lines generated ${cash(gross)} in gross sales. Subtracting ${cash(sum(d.credit))} across ${num(d.creditLines)} credit lines leaves ${cash(total)} in net sales. Figures are rounded to the nearest pound.`;
}
function render() {
  d = retail[$("market").selectedIndex];
  total = sum(d.net);
  gross = sum(d.gross);
  buyers = sum(d.groups.map((g) => g.n));
  orders = sum(d.orders);
  metrics();
  trend();
  donut();
  breakdown();
}
function tabs(id, fn) {
  const btns = [...$(id).children];
  const select = (i) =>
    btns.forEach((el, j) => el.setAttribute("aria-pressed", i === j));
  btns.forEach(
    (b, i) =>
      (b.onclick = () => {
        select(i);
        fn(i);
      }),
  );
  select(0);
}
tabs("metric", (i) => {
  metric = i;
  trend();
});
tabs("mix", (i) => {
  mix = i;
  donut();
});
$("market").onchange = render;
$("method").onclick = () => $("guide").showModal();
$("close").onclick = () => $("guide").close();
$("export").onclick = () => {
  const market = $("market").selectedOptions[0].text;
  const lines = [
    ["Retail analysis", market],
    ["Currency", "GBP"],
    ["Period", "1 Dec 2010 to 9 Dec 2011"],
    [],
    columns,
    ...dataRows(),
    [],
    monthly,
    ...monthlyRows(),
    [],
    ["Product code", "Net sales", "Product", "Purchase invoices"],
    ...d.products,
    [],
    ["Market", "Net sales"],
    ...d.countries,
  ];
  const csv = lines
    .map((r) =>
      r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "Retail-" + market.replaceAll(" ", "-") + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
};
function active() {
  const section =
    $("sales").getBoundingClientRect().top < 130 ||
    window.scrollY + innerHeight >= document.body.offsetHeight - 4
      ? "#sales"
      : $("segments").getBoundingClientRect().top < 130
        ? "#segments"
        : "#overview";
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("on", a.hash === section));
}
window.addEventListener("scroll", active, { passive: true });
render();
active();
new ResizeObserver(trend).observe($("trend"));
