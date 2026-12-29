/**
 * Forty eight labelled spreadsheet views for the budget lesson, described here
 * and rendered by make-budget-screens.ts.
 *
 * We made these ourselves. They are not photographs of anybody's real sheet,
 * so they test whether the checker can tell a finished step from a listed
 * mistake, and nothing else. The results page says so.
 *
 * Each one is labelled before it is rendered, and never relabelled afterwards.
 */
export interface Cell {
  readonly text: string;
  /** Numbers sit right in a sheet. Text sits left. The checker reads this. */
  readonly align?: "left" | "right";
  readonly head?: boolean;
}

export interface SheetView {
  readonly stepNumber: number;
  readonly stepId: string;
  /** "right", or the id of the listed mistake. */
  readonly label: string;
  readonly split: "tune" | "test";
  /** Rows of cells, starting at row 1. Short rows are padded with blanks. */
  readonly rows: readonly (readonly Cell[])[];
  /** The cell the cursor is in, such as B8, and what the formula bar shows. */
  readonly selected: string;
  readonly formula: string;
  /** A red circular reference note, as Sheets shows it. */
  readonly warning?: string;
  /** Bars drawn to the right of the grid, as a chart would be. */
  readonly chart?: { readonly title: string; readonly bars: readonly { readonly label: string; readonly value: number }[] };
}

const n = (text: string): Cell => ({ text, align: "right" });
const t = (text: string): Cell => ({ text, align: "left" });
const h = (text: string): Cell => ({ text, align: "left", head: true });

/** The five costs every finished sheet is built on. */
const costs: readonly (readonly [string, number])[] = [
  ["Rent", 7000],
  ["Food", 4200],
  ["Travel", 1500],
  ["Phone", 399],
  ["Books", 900],
];
const totalValue = costs.reduce((sum, [, amount]) => sum + amount, 0);
const income = 18000;

const costRows = (): Cell[][] => costs.map(([name, amount]) => [t(name), n(String(amount))]);

const chartOfCosts = {
  title: "Monthly costs",
  bars: costs.map(([label, value]) => ({ label, value })),
};

export const budgetSheets: readonly SheetView[] = [
  // Step 1: two headers in row 1.
  {
    stepNumber: 1, stepId: "headers", label: "right", split: "tune",
    rows: [[h("Cost"), h("Amount")], [t("Rent"), n("7000")]],
    selected: "B1", formula: "Amount",
  },
  {
    stepNumber: 1, stepId: "headers", label: "right", split: "tune",
    rows: [[h("What I spend on"), h("Rupees")], [t("Rent"), n("7000")], [t("Food"), n("4200")]],
    selected: "A1", formula: "What I spend on",
  },
  {
    stepNumber: 1, stepId: "headers", label: "right", split: "test",
    rows: [[h("Item"), h("Cost")], [t("Rent"), n("7000")]],
    selected: "B1", formula: "Cost",
  },
  {
    stepNumber: 1, stepId: "headers", label: "right", split: "test",
    rows: [[h("Expense"), h("Amount in rupees")], [t("Rent"), n("7000")], [t("Food"), n("4200")]],
    selected: "B1", formula: "Amount in rupees",
  },
  {
    stepNumber: 1, stepId: "headers", label: "one-header", split: "tune",
    rows: [[h("Cost"), t("")], [t("Rent"), n("7000")]],
    selected: "B1", formula: "",
  },
  {
    stepNumber: 1, stepId: "headers", label: "one-header", split: "test",
    rows: [[h("Expense"), t("")], [t("Rent"), n("7000")], [t("Food"), n("4200")]],
    selected: "B1", formula: "",
  },
  {
    stepNumber: 1, stepId: "headers", label: "headers-wrong-row", split: "tune",
    rows: [[t(""), t("")], [t(""), t("")], [h("Cost"), h("Amount")], [t("Rent"), n("7000")]],
    selected: "A3", formula: "Cost",
  },
  {
    stepNumber: 1, stepId: "headers", label: "headers-one-cell", split: "test",
    rows: [[h("Cost Amount"), t("")], [t("Rent"), n("7000")]],
    selected: "A1", formula: "Cost Amount",
  },

  // Step 2: five cost rows, amounts read as numbers.
  {
    stepNumber: 2, stepId: "five-costs", label: "right", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costRows()],
    selected: "B6", formula: "900",
  },
  {
    stepNumber: 2, stepId: "five-costs", label: "right", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Bus pass"), n("600")]],
    selected: "B7", formula: "600",
  },
  {
    stepNumber: 2, stepId: "five-costs", label: "right", split: "test",
    rows: [[h("Expense"), h("Rupees")], ...costRows()],
    selected: "B2", formula: "7000",
  },
  {
    stepNumber: 2, stepId: "five-costs", label: "right", split: "test",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Internet"), n("750")], [t("Medicines"), n("320")]],
    selected: "B8", formula: "320",
  },
  {
    stepNumber: 2, stepId: "five-costs", label: "numbers-as-text", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costs.map(([name, amount]) => [t(name), t(String(amount))])],
    selected: "B2", formula: "7000",
  },
  {
    stepNumber: 2, stepId: "five-costs", label: "numbers-as-text", split: "test",
    rows: [[h("Cost"), h("Amount")], ...costs.map(([name, amount]) => [t(name), t(`${amount} `)])],
    selected: "B3", formula: "4200 ",
  },
  {
    stepNumber: 2, stepId: "five-costs", label: "too-few-rows", split: "tune",
    rows: [[h("Cost"), h("Amount")], [t("Rent"), n("7000")], [t("Food"), n("4200")], [t("Travel"), n("1500")]],
    selected: "B4", formula: "1500",
  },
  {
    stepNumber: 2, stepId: "five-costs", label: "gap-in-rows", split: "test",
    rows: [
      [h("Cost"), h("Amount")], [t("Rent"), n("7000")], [t("Food"), n("4200")],
      [t(""), t("")], [t("Phone"), n("399")], [t("Books"), n("900")],
    ],
    selected: "A4", formula: "",
  },
  {
    stepNumber: 2, stepId: "five-costs", label: "amounts-wrong-column", split: "test",
    rows: [[h("Cost"), h("Amount"), h("")], ...costs.map(([name, amount]) => [t(name), t(""), n(String(amount))])],
    selected: "C2", formula: "7000",
  },

  // Step 3: a total, made by a formula.
  {
    stepNumber: 3, stepId: "total", label: "right", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "B7", formula: "=SUM(B2:B6)",
  },
  {
    stepNumber: 3, stepId: "total", label: "right", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t(""), t("")], [t("Total spend"), n(String(totalValue))]],
    selected: "B8", formula: "=SUM(B2:B6)",
  },
  {
    stepNumber: 3, stepId: "total", label: "right", split: "test",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "B7", formula: "=B2+B3+B4+B5+B6",
  },
  {
    stepNumber: 3, stepId: "total", label: "right", split: "test",
    rows: [[h("Expense"), h("Rupees")], ...costRows(), [t("All together"), n(String(totalValue))]],
    selected: "B7", formula: "=SUM(B2:B6)",
  },
  {
    stepNumber: 3, stepId: "total", label: "typed-by-hand", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "B7", formula: "13999",
  },
  {
    stepNumber: 3, stepId: "total", label: "no-equals", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), t("SUM(B2:B6)")]],
    selected: "B7", formula: "SUM(B2:B6)",
  },
  {
    stepNumber: 3, stepId: "total", label: "wrong-range", split: "test",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue - 900))]],
    selected: "B7", formula: "=SUM(B2:B5)",
  },
  {
    stepNumber: 3, stepId: "total", label: "sum-includes-itself", split: "test",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n("#REF!")]],
    selected: "B7", formula: "=SUM(B2:B7)",
    warning: "Circular dependency detected. To resolve with iterative calculation, see File > Settings.",
  },

  // Step 4: income, and what is left.
  {
    stepNumber: 4, stepId: "whats-left", label: "right", split: "tune",
    rows: [
      [h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))],
      [t(""), t("")], [t("Income"), n(String(income))], [t("What is left"), n(String(income - totalValue))],
    ],
    selected: "B10", formula: "=B9-B7",
  },
  {
    stepNumber: 4, stepId: "whats-left", label: "right", split: "tune",
    rows: [
      [h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))],
      [t("Income this month"), n(String(income))], [t("Left over"), n(String(income - totalValue))],
    ],
    selected: "B9", formula: "=B8-B7",
  },
  {
    stepNumber: 4, stepId: "whats-left", label: "right", split: "test",
    rows: [
      [h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))],
      [t("Income"), n(String(income))], [t("Remaining"), n(String(income - totalValue))],
    ],
    selected: "B9", formula: "=B8-SUM(B2:B6)",
  },
  {
    stepNumber: 4, stepId: "whats-left", label: "right", split: "test",
    rows: [
      [h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))],
      [t(""), t("")], [t("Income"), n("20000")], [t("What is left"), n("6001")],
    ],
    selected: "B10", formula: "=B9-B7",
  },
  {
    stepNumber: 4, stepId: "whats-left", label: "left-typed-by-hand", split: "tune",
    rows: [
      [h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))],
      [t("Income"), n(String(income))], [t("What is left"), n(String(income - totalValue))],
    ],
    selected: "B9", formula: "4001",
  },
  {
    stepNumber: 4, stepId: "whats-left", label: "added-not-subtracted", split: "tune",
    rows: [
      [h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))],
      [t("Income"), n(String(income))], [t("What is left"), n(String(income + totalValue))],
    ],
    selected: "B9", formula: "=B8+B7",
  },
  {
    stepNumber: 4, stepId: "whats-left", label: "no-income", split: "test",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))], [t("What is left"), n("0")]],
    selected: "B8", formula: "=B7-B7",
  },
  {
    stepNumber: 4, stepId: "whats-left", label: "added-not-subtracted", split: "test",
    rows: [
      [h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))],
      [t("Income"), n("20000")], [t("Left"), n("33999")],
    ],
    selected: "B9", formula: "=B8+B7",
  },

  // Step 5: a percentage column, made by formulas.
  {
    stepNumber: 5, stepId: "percent", label: "right", split: "tune",
    rows: [
      [h("Cost"), h("Amount"), h("Share")],
      ...costs.map(([name, amount]) => [t(name), n(String(amount)), n(`${Math.round((amount / income) * 100)}%`)]),
      [t("Total"), n(String(totalValue)), t("")], [t("Income"), n(String(income)), t("")],
    ],
    selected: "C2", formula: "=B2/$B$8",
  },
  {
    stepNumber: 5, stepId: "percent", label: "right", split: "tune",
    rows: [
      [h("Cost"), h("Amount"), h("Percent of income")],
      ...costs.map(([name, amount]) => [t(name), n(String(amount)), n(`${((amount / income) * 100).toFixed(1)}%`)]),
      [t("Total"), n(String(totalValue)), t("")], [t("Income"), n(String(income)), t("")],
    ],
    selected: "C4", formula: "=B4/$B$8",
  },
  {
    stepNumber: 5, stepId: "percent", label: "right", split: "test",
    rows: [
      [h("Cost"), h("Amount"), h("Share")],
      ...costs.map(([name, amount]) => [t(name), n(String(amount)), n(`${Math.round((amount / income) * 100)}%`)]),
      [t("Total"), n(String(totalValue)), t("")], [t("Income"), n(String(income)), t("")],
    ],
    selected: "C6", formula: "=B6/$B$8",
  },
  {
    stepNumber: 5, stepId: "percent", label: "right", split: "test",
    rows: [
      [h("Cost"), h("Amount"), h("Share of income")],
      ...costs.map(([name, amount]) => [t(name), n(String(amount)), n(`${Math.round((amount / income) * 100)}%`)]),
      [t("Total"), n(String(totalValue)), t("")], [t("Income"), n(String(income)), t("")],
    ],
    selected: "C3", formula: "=B3/INCOME",
  },
  {
    stepNumber: 5, stepId: "percent", label: "percent-typed", split: "tune",
    rows: [
      [h("Cost"), h("Amount"), h("Share")],
      ...costs.map(([name, amount]) => [t(name), n(String(amount)), n(`${Math.round((amount / income) * 100)}%`)]),
      [t("Total"), n(String(totalValue)), t("")], [t("Income"), n(String(income)), t("")],
    ],
    selected: "C2", formula: "39%",
  },
  {
    stepNumber: 5, stepId: "percent", label: "reference-slides", split: "tune",
    rows: [
      [h("Cost"), h("Amount"), h("Share")],
      [t("Rent"), n("7000"), n("39%")],
      [t("Food"), n("4200"), n("#DIV/0!")],
      [t("Travel"), n("1500"), n("#DIV/0!")],
      [t("Phone"), n("399"), n("#DIV/0!")],
      [t("Books"), n("900"), n("#DIV/0!")],
      [t("Total"), n(String(totalValue)), t("")], [t("Income"), n(String(income)), t("")],
    ],
    selected: "C3", formula: "=B3/B9",
  },
  {
    stepNumber: 5, stepId: "percent", label: "divided-wrong-way", split: "test",
    rows: [
      [h("Cost"), h("Amount"), h("Share")],
      ...costs.map(([name, amount]) => [t(name), n(String(amount)), n(`${Math.round((income / amount) * 100)}%`)]),
      [t("Total"), n(String(totalValue)), t("")], [t("Income"), n(String(income)), t("")],
    ],
    selected: "C2", formula: "=$B$8/B2",
  },
  {
    stepNumber: 5, stepId: "percent", label: "not-formatted", split: "test",
    rows: [
      [h("Cost"), h("Amount"), h("Share")],
      ...costs.map(([name, amount]) => [t(name), n(String(amount)), n((amount / income).toFixed(4))]),
      [t("Total"), n(String(totalValue)), t("")], [t("Income"), n(String(income)), t("")],
    ],
    selected: "C2", formula: "=B2/$B$8",
  },

  // Step 6: a chart of the costs.
  {
    stepNumber: 6, stepId: "chart", label: "right", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "A1", formula: "Cost", chart: chartOfCosts,
  },
  {
    stepNumber: 6, stepId: "chart", label: "right", split: "tune",
    rows: [[h("Expense"), h("Rupees")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "B2", formula: "7000",
    chart: { title: "Where the money goes", bars: chartOfCosts.bars },
  },
  {
    stepNumber: 6, stepId: "chart", label: "right", split: "test",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "A3", formula: "Food", chart: chartOfCosts,
  },
  {
    stepNumber: 6, stepId: "chart", label: "right", split: "test",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))], [t("Income"), n(String(income))]],
    selected: "A1", formula: "Cost",
    chart: { title: "Monthly costs", bars: chartOfCosts.bars },
  },
  {
    stepNumber: 6, stepId: "chart", label: "chart-wrong-data", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "A1", formula: "Cost",
    chart: { title: "Chart", bars: [
      { label: "Row 1", value: 1 }, { label: "Row 2", value: 1 },
      { label: "Row 3", value: 1 }, { label: "Row 4", value: 1 }, { label: "Row 5", value: 1 },
    ] },
  },
  {
    stepNumber: 6, stepId: "chart", label: "chart-includes-total", split: "tune",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "A1", formula: "Cost",
    chart: { title: "Monthly costs", bars: [...chartOfCosts.bars, { label: "Total", value: totalValue }] },
  },
  {
    stepNumber: 6, stepId: "chart", label: "no-chart", split: "test",
    rows: [[h("Cost"), h("Amount")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "B7", formula: "=SUM(B2:B6)",
  },
  {
    stepNumber: 6, stepId: "chart", label: "chart-includes-total", split: "test",
    rows: [[h("Expense"), h("Rupees")], ...costRows(), [t("Total"), n(String(totalValue))]],
    selected: "A1", formula: "Expense",
    chart: { title: "Spending", bars: [...chartOfCosts.bars, { label: "Total", value: totalValue }] },
  },
];
