import { ChevronDown } from "lucide-react";

interface UnitOption<T extends string> {
    value: T;
    label: string;
}

interface UnitSelectProps<T extends string> {
    id: string;
    value: T;
    amount: string;
    options: UnitOption<T>[];
    onAmountChange: (value: string) => void;
    onChange: (value: T) => void;
    amountPlaceholder?: string;
    amountAriaLabel: string;
    amountDisabled?: boolean;
}

function UnitSelect<T extends string>({
    id,
    value,
    amount,
    options,
    onAmountChange,
    onChange,
    amountPlaceholder = "0",
    amountAriaLabel,
    amountDisabled = false,
}: UnitSelectProps<T>) {
    return (
        <div className="flex min-h-11 w-full min-w-0 items-center overflow-hidden rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] transition-colors focus-within:border-[#8C6843]">
            <input
                id={`${id}-amount`}
                type="number"
                inputMode="decimal"
                min="0"
                value={amountDisabled ? "" : amount}
                onChange={(event) => onAmountChange(event.target.value)}
                placeholder={amountPlaceholder}
                aria-label={amountAriaLabel}
                disabled={amountDisabled}
                className="min-h-11 min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:ring-0 disabled:cursor-not-allowed"
            />

            <div className="relative h-11 shrink-0 border-l border-[#EADBC2]">
                <select
                    id={id}
                    value={value}
                    onChange={(event) => onChange(event.target.value as T)}
                    aria-label="Enhet för färgämne"
                    className="min-h-11 w-full appearance-none bg-transparent py-0 pl-2.5 pr-7 text-[13px] font-semibold text-[#5C4630] outline-none"
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                <ChevronDown
                    size={14}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#8C6843]"
                />
            </div>
        </div>
    );
}

export default UnitSelect;