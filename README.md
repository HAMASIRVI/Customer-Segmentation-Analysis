# Customer segmentation and retail sales

[Explore the dashboard](https://ganesh-sirvi-portfolio.netlify.app/retail/) · [View the analysis](build_dashboard.py)

I used the Online Retail workbook to investigate two questions. Which customers account for the most sales? Which buyers would be worth contacting again?

## Findings

- **Customer concentration.** The 1,261 Champions made up 29.1% of buyers and contributed 76.7% of gross sales.
- **Repeat purchases.** Of 1,427 buyers in Needs attention, 707 placed one order and 720 placed more than one. A second-order offer and a reactivation reminder target different behaviours. I would test each against a separate holdout and measure 30-day repurchase rates.
- **Credits.** Gross purchases of £8.91 million became £8.30 million after £611,342 in recorded credits. A single £168,469.60 paper craft purchase was reversed 12 minutes later. Ranking merchandise on net sales puts the Regency three-tier cake stand first.

## Scope and assumptions

The workbook spans 1 December 2010 to 9 December 2011. The last month is partial. Of 541,909 lines, 135,080 lacked customer IDs and another 40 had nonpositive prices. The dashboard includes 397,884 positive purchase lines and 8,905 credit lines. Identical lines are retained because there is no unique line identifier. The totals describe identified customers only.

I kept the [original notebook](analysis.ipynb) scoring rules. Recency uses whole days since the last purchase, frequency counts distinct invoices, and monetary value uses gross purchases. Each metric scores 1–4 by quartile, with ties ranked in customer ID order. The sum determines the segment. Champions score 10–12, Loyal 8–9, Needs attention 5–7 and At risk 3–4. Labels describe past behaviour and do not establish churn.

The market filter keeps global segment assignments fixed and recalculates metrics for purchases in the selected geography. Net sales include recorded credits even when there is no corresponding positive order in the period. Merchandise rankings exclude non-product adjustments. The methodology panel explains the measures and CSV export includes the selected summary tables.

## Reproduce the dashboard

From the repository root, with Python 3.12 installed, run

```sh
python -m pip install pandas==2.2.3 openpyxl
python build_dashboard.py
python -m http.server 8000 --directory My_Portfolio_Project
```

Open [localhost on port 8000](http://localhost:8000). The script validates the segment and sales totals before writing aggregate figures to data.js. The browser renders the charts locally using JavaScript and SVG. Netlify publishes only My_Portfolio_Project.

Analysis by [Ganesh Sirvi](https://ganesh-sirvi-portfolio.netlify.app/).
