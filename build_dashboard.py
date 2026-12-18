"""Rebuild the aggregate-only Netlify dashboard from the original workbook."""

from pathlib import Path
import json
import pandas as pd

ROOT = Path(__file__).resolve().parent
DEST = ROOT / "My_Portfolio_Project"
MONTHS = pd.period_range("2010-12", "2011-12", freq="M")


def prepare(raw):
    # Use original notebook rules and keep credits separately for reconciliation.
    valid = raw[raw.CustomerID.notna() & (raw.UnitPrice > 0)].copy()
    valid["amount"] = valid.Quantity * valid.UnitPrice
    valid["month"] = valid.InvoiceDate.dt.to_period("M")
    orders = valid[valid.Quantity > 0]
    ref = orders.InvoiceDate.max() + pd.Timedelta(days=1)
    rfm = orders.groupby("CustomerID").agg(
        last=("InvoiceDate", "max"),
        orders=("InvoiceNo", "nunique"),
        sales=("amount", "sum"),
    )
    rfm["days"] = (ref - rfm["last"]).dt.days
    score = sum(
        pd.qcut(rfm[col].rank(method="first"), 4, labels=labels).astype(int)
        for col, labels in [
            ("days", [4, 3, 2, 1]),
            ("orders", [1, 2, 3, 4]),
            ("sales", [1, 2, 3, 4]),
        ]
    )
    rfm["group"] = pd.cut(score, [2, 4, 7, 9, 12], labels=[3, 2, 1, 0]).astype(int)
    valid["group"] = valid.CustomerID.map(rfm["group"])
    return valid


def report(df):
    buys = df[df.Quantity > 0]
    credits = df[df.Quantity < 0]
    ref = pd.Timestamp("2011-12-10 12:50")

    def series(d, key="amount", op="sum"):
        return (
            d.groupby("month")[key]
            .agg(op)
            .reindex(MONTHS, fill_value=0)
            .round(3)
            .tolist()
        )

    customers = buys.groupby("CustomerID").agg(
        last=("InvoiceDate", "max"),
        orders=("InvoiceNo", "nunique"),
        sales=("amount", "sum"),
        segment=("group", "first"),
    )
    customers["days"] = (ref - customers["last"]).dt.days
    groups = []
    for i in range(4):
        s = customers[customers.segment == i]
        groups.append(
            dict(
                n=len(s),
                sales=round(s.sales.sum(), 3),
                orders=int(s.orders.sum()),
                days=float(s.days.median()),
                repeat=int((s.orders > 1).sum()),
                spend=round(s.sales.median(), 2),
                once=int((s.orders == 1).sum()),
            )
        )

    def ranking(d, col):
        amount = d.groupby(col).amount.sum().nlargest(6)
        return [[str(k), round(v, 3)] for k, v in amount.items() if v > 0]

    # Numeric merchandise codes with optional suffixes, excluding fees/adjustments.
    items = df[df.StockCode.astype(str).str.match(r"^\d{5}[A-Za-z]*$")]
    ranked = ranking(items, "StockCode")
    for row in ranked:
        sku = items[items.StockCode.astype(str) == row[0]]
        row.append(sku.Description.mode().iloc[0].strip().title())
        row.append(int(sku[sku.Quantity > 0].InvoiceNo.nunique()))
    assert sum(g["n"] for g in groups) == buys.CustomerID.nunique()
    assert abs(sum(g["sales"] for g in groups) - buys.amount.sum()) < 0.01
    assert buys.InvoiceNo.nunique() == sum(g["orders"] for g in groups)
    return dict(
        net=series(df),
        gross=series(buys),
        credit=[-v for v in series(credits)],
        orders=series(buys, "InvoiceNo", "nunique"),
        buyers=series(buys, "CustomerID", "nunique"),
        groups=groups,
        products=ranked,
        countries=ranking(df, "Country"),
        lines=len(buys),
        creditLines=len(credits),
        markets=buys.Country.nunique(),
    )


def build(raw):
    d = prepare(raw)
    uk = d.Country == "United Kingdom"
    data = [report(d), report(d[uk]), report(d[~uk])]
    assert len(raw) == 541909 and data[0]["lines"] == 397884
    assert sum(g["n"] for g in data[0]["groups"]) == 4338
    for scope in data:
        for n, g, c in zip(scope["net"], scope["gross"], scope["credit"]):
            assert abs(n - g + c) < 0.001
    for name in ["net", "gross", "orders", "credit"]:
        assert abs(sum(data[0][name]) - sum(data[1][name]) - sum(data[2][name])) < 0.001
    (DEST / "data.js").write_text(
        "const retail = " + json.dumps(data, separators=(",", ":")) + ";\n"
    )


if __name__ == "__main__":
    build(pd.read_excel(ROOT / "Online Retail.xlsx", sheet_name="Online Retail"))
