import { ChevronDown } from "lucide-react";
import type { IngredientUnit } from "../../../types/recipe.types";

interface UnitSelectProps {
    id: string;
    value: IngredientUnit;
    onChange: (value: IngredientUnit) => void;
}

function UnitSelect({ id, value, onChange }: UnitSelectProps) {
    return (
        <div className="relative">
            <select
                id={id}
                value={value}
                onChange={(event) =>
                    onChange(event.target.value as IngredientUnit)
                }
                aria-label="Välj enhet för färgämnets mängd"
                className="min-h-11 w-full appearance-none rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 pr-9 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
            >
                <option value="pct">% av vax</option>
                <option value="g">Gram</option>
                <option value="ml">Milliliter</option>
            </select>

            <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6843]"
            />
        </div>
    );
}

export default UnitSelect;