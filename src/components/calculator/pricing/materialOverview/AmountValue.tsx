import type { DisplayAmount } from "./materialOverview.types";

interface AmountValueProps {
    amount: DisplayAmount;
}

function AmountValue({ amount }: AmountValueProps) {
    const isUnavailable = amount.value === "ml ej tillgänglig";

    return (
        <div className="flex min-w-0 flex-col items-end text-right tabular-nums">
            <span
                className={`whitespace-nowrap text-[13px] leading-5 ${isUnavailable ? "text-muted" : "text-foreground"
                    }`}
            >
                {amount.value}
            </span>

            {amount.extra && (
                <span className="whitespace-nowrap text-xs leading-4 text-muted">
                    {amount.extra}
                </span>
            )}

            {amount.hint && (
                <span className="max-w-40 whitespace-normal text-right text-[11px] leading-4 text-muted">
                    {amount.hint}
                </span>
            )}
        </div>
    );
}

export default AmountValue;