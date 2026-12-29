/**
 * The little shop every SQL step runs against.
 *
 * Small enough to read on a phone and to hold in your head, and shaped so each
 * step has an obviously right answer: eight products in three categories, and
 * sales that do not cover every product, so a join has something to teach.
 *
 * The data lives here rather than in the lesson JSON because the tests check
 * real rows against it. If the two could drift, a correct answer would start
 * failing, which is the one thing a code lesson must never do.
 */
export const shopSchema = `
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL
);
CREATE TABLE sales (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL
);
`;

export interface Product {
  readonly id: number;
  readonly name: string;
  readonly category: string;
  readonly price: number;
}

export const products: readonly Product[] = [
  { id: 1, name: "Notebook", category: "stationery", price: 40 },
  { id: 2, name: "Pencil box", category: "stationery", price: 85 },
  { id: 3, name: "Ink pen", category: "stationery", price: 120 },
  { id: 4, name: "Steel bottle", category: "kitchen", price: 350 },
  { id: 5, name: "Tea strainer", category: "kitchen", price: 60 },
  { id: 6, name: "Phone charger", category: "electronics", price: 450 },
  { id: 7, name: "Earphones", category: "electronics", price: 299 },
  { id: 8, name: "Table lamp", category: "electronics", price: 700 },
];

export interface Sale {
  readonly id: number;
  readonly product_id: number;
  readonly quantity: number;
}

export const sales: readonly Sale[] = [
  { id: 1, product_id: 1, quantity: 12 },
  { id: 2, product_id: 1, quantity: 5 },
  { id: 3, product_id: 3, quantity: 2 },
  { id: 4, product_id: 4, quantity: 1 },
  { id: 5, product_id: 6, quantity: 7 },
  { id: 6, product_id: 7, quantity: 3 },
];

function values(rows: readonly Record<string, string | number>[], columns: readonly string[]): string {
  return rows
    .map((row) => `(${columns.map((c) => (typeof row[c] === "number" ? row[c] : `'${String(row[c])}'`)).join(", ")})`)
    .join(",\n  ");
}

/** The whole database as one script, so the worker builds it in one call. */
export const shopDatabaseSql = `${shopSchema}
INSERT INTO products (id, name, category, price) VALUES
  ${values(products as unknown as Record<string, string | number>[], ["id", "name", "category", "price"])};
INSERT INTO sales (id, product_id, quantity) VALUES
  ${values(sales as unknown as Record<string, string | number>[], ["id", "product_id", "quantity"])};
`;
