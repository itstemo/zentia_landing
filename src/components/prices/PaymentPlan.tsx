import { DELIVERY, DEPOSIT_MXN, MODELS, paymentPlan, type Unit } from "@/data/units";
import { money, money2 } from "@/lib/format";
import { trackWhatsApp, waLink } from "@/lib/whatsapp";

export default function PaymentPlan({ unit }: { unit: Unit }) {
  const model = MODELS[unit.model];
  const p = paymentPlan(unit.price);
  const rows = [
    { label: "Enganche 10%", note: "a la firma", amount: money(p.down), pct: 10, color: "bg-green" },
    { label: "Mensualidades 10%", note: `${money2(p.monthly)} × ${p.months}, meses 1–${p.months}`, amount: money(p.monthlyTotal), pct: 10, color: "bg-green-2" },
    { label: "Pago extraordinario 5%", note: "mes 6", amount: money(p.month6), pct: 5, color: "bg-clay" },
    { label: "Pago extraordinario 5%", note: "mes 12", amount: money(p.month12), pct: 5, color: "bg-ink-soft" },
    { label: "Contra entrega 70%", note: DELIVERY, amount: money(p.delivery), pct: 70, color: "bg-line" },
  ];
  const message = `Hola, me interesa el depto ${unit.number} (${model.name}, ${model.interiorM2} m²) con precio ${money(unit.price)}. ¿Sigue disponible?`;

  return (
    <div className="px-4 pb-8 pt-2 md:px-6">
      <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <table className="w-full text-sm">
            <tbody>
              {rows.map((r) => (
                <tr key={r.label + r.note} className="border-b border-line/70 align-baseline">
                  <td className="py-2.5 pr-3">
                    <span className="text-ink">{r.label}</span>
                    <span className="block text-xs text-ink-soft sm:ml-2 sm:inline">({r.note})</span>
                  </td>
                  <td className="py-2.5 text-right tabular-nums text-ink">{r.amount}</td>
                </tr>
              ))}
              <tr>
                <td className="pt-3 font-medium text-ink">Total</td>
                <td className="pt-3 text-right font-medium tabular-nums text-ink">{money(unit.price)}</td>
              </tr>
            </tbody>
          </table>

          <div className="mt-5" aria-hidden="true">
            <div className="flex h-2 w-full overflow-hidden rounded-full">
              {rows.map((r) => (
                <div key={r.label + r.note} className={r.color} style={{ width: `${r.pct}%` }} />
              ))}
            </div>
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
            {rows.map((r) => (
              <li key={r.label + r.note} className="flex items-center gap-1.5">
                <span className={`inline-block h-2 w-2 rounded-full ${r.color}`} aria-hidden="true" />
                {r.pct}% {r.note.startsWith("mes ") ? r.note : r.label.replace(/ \d+%/, "").toLowerCase()}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between gap-5">
          <div className="space-y-3 text-sm text-ink-soft">
            <p>
              Apártalo con {money(DEPOSIT_MXN)} reembolsables; se bloquea la unidad 7 días para firmar contrato.
            </p>
            {unit.status === "apartado" && (
              <p className="font-medium text-clay">Unidad apartada: pregunta por lista de espera</p>
            )}
          </div>
          <a
            href={waLink(message)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsApp("precios", unit.number)}
            className="inline-flex items-center justify-center rounded-full bg-green px-6 py-3 text-sm font-medium text-sand transition-colors hover:bg-green-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
          >
            Preguntar por el depto {unit.number}
          </a>
        </div>
      </div>
    </div>
  );
}
