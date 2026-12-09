export const money = (v: number) => "$" + Math.round(v / 1000).toLocaleString() + "K";
export const one = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) + "%" : "0%");
