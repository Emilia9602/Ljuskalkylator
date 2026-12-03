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
                className="min-h-11 w-full appearance-none rounded-xl border border-border bg-surface px-3 pr-9 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            >
                <option value="pct">% av vax</option>
                <option value="g">Gram</option>
                <option value="ml">Milliliter</option>
            </select>

            <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-accent"
            />
        </div>
    );
}

export default UnitSelect;