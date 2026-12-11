import WhatsAppButton from "@/components/ui/WhatsApp";
import { DEPOSIT_MXN, INSTALLMENTS, PLAN, type Unit } from "@/data/units";
import { money, moneyCents } from "@/lib/format";
import { unitMessage } from "@/lib/whatsapp";

const COLOR: Record<(typeof PLAN)[number]["key"], string> = {
  down: "bg-espresso",
  monthly: "bg-espresso-2",
  month6: "bg-teal",
  month12: "bg-ink-soft",
  delivery: "bg-line",
};

export default function PaymentPlan({ unit }: { unit: Unit }) {
  const amount = (pct: number) => (unit.price * pct) / 100;

  return (
    <div className="grid gap-8 px-4 pt-2 pb-8 md:grid-cols-[1.4fr_1fr] md:px-6">
      <div>
        <table className="w-full text-sm">
          <tbody>
            {PLAN.map((r) => (
              <tr key={r.key} className="border-b border-line/70 align-baseline">
                <td className="py-2.5 pr-3">
                  {r.label} {r.pct}%
                  <span className="block text-xs text-ink-soft sm:ml-2 sm:inline">
                    ({r.key === "monthly" ? `${moneyCents(amount(r.pct) / INSTALLMENTS)} × ${r.note}` : r.note})
                  </span>
                </td>
                <td className="py-2.5 text-right tabular-nums">{money(amount(r.pct))}</td>
              </tr>
            ))}
            <tr className="font-medium">
              <td className="pt-3">Total</td>
              <td className="pt-3 text-right tabular-nums">{money(unit.price)}</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-5 flex h-2 overflow-hidden rounded-full" aria-hidden>
          {PLAN.map((r) => (
            <div key={r.key} className={COLOR[r.key]} style={{ width: `${r.pct}%` }} />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
          {PLAN.map((r) => (
            <li key={r.key} className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${COLOR[r.key]}`} aria-hidden />
              {r.pct}% {r.legend}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col justify-between gap-5 text-sm text-ink-soft">
        <div className="space-y-3">
          <p>Apártalo con {money(DEPOSIT_MXN)} reembolsables; se bloquea la unidad 7 días para firmar contrato.</p>
          {unit.status === "apartado" && <p className="font-medium text-teal">Unidad apartada: pregunta por lista de espera</p>}
        </div>
        <WhatsAppButton message={unitMessage(unit)} source="precios" unit={unit.number}>
          Preguntar por el depto {unit.number}
        </WhatsAppButton>
      </div>
    </div>
  );
}
