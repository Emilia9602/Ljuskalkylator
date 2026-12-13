import { useEffect, useState } from "react"
import { ChevronDown } from "lucide-react"
import type { RecipePartsSize } from "../../../types/recipe-details.types"
import {
    formatMoney,
    formatNumber,
} from "../../../utils/formatters/recipeDetailsFormatters"
import RecipeDetailsSection from "./RecipeDetailsSection"
import RecipeIngredientTable from "./RecipeIngredientTable"

type RecipePartsSectionProps = {
    sizes: RecipePartsSize[]
    isOpen: boolean
    onToggle: () => void
}

function RecipePartsSection({
    sizes,
    isOpen,
    onToggle,
}: RecipePartsSectionProps) {
    const [openSizes, setOpenSizes] = useState<string[]>([])

    // Öppna alla storlekar på dator, men håll dem stängda på mobil.
    useEffect(() => {
        const mediaQuery = window.matchMedia("(min-width: 768px)")

        const updateOpenSizes = () => {
            setOpenSizes(
                mediaQuery.matches
                    ? sizes.map((size) => size.id)
                    : [],
            )
        }

        updateOpenSizes()
        mediaQuery.addEventListener("change", updateOpenSizes)

        return () => {
            mediaQuery.removeEventListener("change", updateOpenSizes)
        }
    }, [sizes])

    function toggleSize(sizeId: string) {
        setOpenSizes((current) =>
            current.includes(sizeId)
                ? current.filter((id) => id !== sizeId)
                : [...current, sizeId],
        )
    }

    const totalParts = sizes.reduce(
        (total, size) => total + size.parts.length,
        0,
    )

    return (
        <RecipeDetailsSection
            id="recipe-parts"
            number={3}
            title="Lager och dekorationer"
            summary={`${totalParts} delar fördelade på ${sizes.length} storlekar`}
            isOpen={isOpen}
            onToggle={onToggle}
        >
            {/* Förklarande text */}
            <p className="-mt-2 m-0 text-[13px] leading-relaxed text-muted">
                Mängder per ljus och totalt för alla ljus i storleken.
                Doftprocenten anges per ljusstorlek, och doftoljan fördelas
                mellan storlekens delar.
            </p>

            {/* En grupp per ljusstorlek */}
            <div className="flex flex-col gap-3">
                {sizes.map((size) => {
                    const sizeIsOpen = openSizes.includes(size.id)

                    const fragranceSummary =
                        size.fragrancePercentage > 0
                            ? `doft ${formatNumber(size.fragrancePercentage)}%`
                            : "doftfritt"

                    return (
                        <div
                            key={size.id}
                            className="flex flex-col gap-3"
                        >
                            {/* Storleksknapp */}
                            <button
                                type="button"
                                onClick={() => toggleSize(size.id)}
                                aria-expanded={sizeIsOpen}
                                aria-controls={`parts-${size.id}`}
                                className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-border bg-row-hover px-4 py-3 text-left text-foreground transition-colors hover:bg-surface-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                    <span className="text-base font-semibold">
                                        {size.name}
                                    </span>

                                    <span className="flex flex-wrap items-center gap-x-1 text-[13px] leading-snug text-muted">
                                        <span className="whitespace-nowrap">
                                            {size.parts.length}{" "}
                                            {size.parts.length === 1 ? "del" : "delar"}
                                        </span>

                                        <span className="whitespace-nowrap">
                                            · {size.weightPerCandle === null
                                                ? "–"
                                                : formatNumber(size.weightPerCandle)}
                                            g per ljus
                                        </span>

                                        <span className="whitespace-nowrap">
                                            · {formatNumber(size.quantity, 0)} ljus
                                        </span>

                                        <span className="whitespace-nowrap">
                                            · {fragranceSummary}
                                        </span>
                                    </span>
                                </span>

                                <ChevronDown
                                    size={20}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                    className={`shrink-0 text-accent transition-transform duration-200 ${sizeIsOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            {/* Delar för storleken */}
                            {sizeIsOpen && (
                                <div
                                    id={`parts-${size.id}`}
                                    className="flex flex-col gap-3"
                                >
                                    {size.parts.map((part) => (
                                        <div
                                            key={part.id}
                                            className="flex flex-col gap-3 rounded-2xl border border-border-soft bg-surface p-4"
                                        >
                                            {/* Delens rubrik */}
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <span
                                                    className={`rounded-full px-[9px] py-[3px] text-xs font-semibold text-status-pending-text ${part.type === "Lager"
                                                        ? "bg-icon-surface"
                                                        : "bg-status-pending-bg"
                                                        }`}
                                                >
                                                    {part.type}
                                                </span>

                                                <h4 className="m-0 min-w-0 flex-auto text-[15px] font-semibold text-foreground">
                                                    {part.name}
                                                </h4>

                                                <span className="text-sm font-semibold tabular-nums text-foreground">
                                                    {part.weightPerCandle === null
                                                        ? "–"
                                                        : `${formatNumber(part.weightPerCandle)} g`}
                                                    {" · "}
                                                    {part.percentageOfCandle === null
                                                        ? "–"
                                                        : `${formatNumber(part.percentageOfCandle)} %`}
                                                    {" av ljuset"}
                                                </span>
                                            </div>

                                            {/* Mallinformation */}
                                            {part.sourceTemplateName && (
                                                <p className="-mt-1 mb-0 text-xs text-muted">
                                                    Från mallen ”{part.sourceTemplateName}”
                                                </p>
                                            )}

                                            {/* Ingredienser */}
                                            <RecipeIngredientTable
                                                ingredients={part.ingredients}
                                            />

                                            {/* Delens kostnad */}
                                            <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-row-border pt-3 text-sm">
                                                <span className="font-semibold text-foreground">
                                                    Delens kostnad
                                                </span>

                                                {part.costPerCandle === null ||
                                                    part.totalCost === null ? (
                                                    <span className="text-right tabular-nums text-muted">
                                                        –
                                                    </span>
                                                ) : (
                                                    <span
                                                        className={`whitespace-nowrap text-right tabular-nums ${part.costIsComplete
                                                            ? "text-foreground"
                                                            : "text-[#9B6257]"
                                                            }`}
                                                    >
                                                        {part.costIsComplete ? "" : "Minst "}
                                                        {formatMoney(part.costPerCandle)} per ljus
                                                        {" · "}
                                                        <strong>
                                                            {part.costIsComplete ? "" : "minst "}
                                                            {formatMoney(part.totalCost)}
                                                        </strong>
                                                        {" totalt"}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </RecipeDetailsSection>
    )
}

export default RecipePartsSection