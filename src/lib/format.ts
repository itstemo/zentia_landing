const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const mxnCents = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2 });
const millionsFmt = new Intl.NumberFormat("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money = (n: number) => mxn.format(n);
export const moneyCents = (n: number) => mxnCents.format(n);
export const millions = (n: number) => `$${millionsFmt.format(n / 1_000_000)}\u00a0M`;
export const num = (n: number) => n.toLocaleString("es-MX");
