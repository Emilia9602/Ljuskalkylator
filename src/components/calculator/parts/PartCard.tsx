import {
    ChevronDown,
    Trash2,
} from "lucide-react"
import FormField from "../../ui/FormField"
import type {
    CandlePart,
    PartType,
    PartUnit,
} from "../../../types/recipe.types"

interface PartCardProps {
    part: CandlePart
    isOpen: boolean
    isOnlyPart: boolean
    calculatedWeight: string
    partPercentage: string
    selectedSizeId: string
    onToggle: (partId: string) => void
    onUpdate: (
        partId: string,
        changes: Partial<CandlePart>,
    ) => void
    onRemove: (part: CandlePart) => void
    onSaveAsTemplate: (part: CandlePart) => void
    openIngredients: (sizeId: string, partId: string) => void
}

function PartCard({
    part,
    isOpen,
    isOnlyPart,
    calculatedWeight,
    partPercentage,
    selectedSizeId,
    onToggle,
    onUpdate,
    onRemove,
    onSaveAsTemplate,
    openIngredients,
}: PartCardProps) {
    const isLastPartMessage =
        "Den sista delen i en storlek kan inte tas bort."

    const deleteLabel = isOnlyPart
        ? "Den sista delen i en storlek kan inte tas bort"
        : `Ta bort ${part.name}`

    const deleteButtonClassName =
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-danger transition hover:border-accent-light hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:bg-surface"

    const mobileDeleteButtonClassName =
        "flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-transparent px-4 text-sm font-semibold text-danger transition hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"

    return (
        <article className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4">
            <div className="flex flex-wrap items-center gap-2.5">
                <span
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${part.type === "layer"
                        ? "bg-icon-default-bg text-accent"
                        : "bg-status-draft-bg text-accent"
                        }`}
                >
                    {part.type === "layer" ? "Lager" : "Dekoration"}
                </span>

                <button
                    type="button"
                    onClick={() => onToggle(part.id)}
                    aria-expanded={isOpen}
                    className="flex min-w-0 flex-auto items-center gap-2 text-left"
                >
                    <span className="truncate text-[15px] font-semibold text-foreground">
                        {part.name || "Namnlös del"}
                    </span>

                    <ChevronDown
                        size={18}
                        className={`shrink-0 text-accent transition-transform ${isOpen ? "rotate-180" : ""
                            }`}
                    />
                </button>

                <div className="hidden items-center gap-2.5 lg:flex">
                    <button
                        type="button"
                        onClick={() =>
                            openIngredients(selectedSizeId, part.id)
                        }
                        className="min-h-11 whitespace-nowrap rounded-[10px] border border-accent-light bg-surface px-2.5 text-[13px] font-semibold text-accent hover:bg-icon-default-bg"
                    >
                        Ingredienser →
                    </button>

                    <button
                        type="button"
                        onClick={() => onSaveAsTemplate(part)}
                        className="min-h-11 whitespace-nowrap rounded-[10px] border border-accent-light bg-surface px-2.5 text-[13px] font-semibold text-accent hover:bg-icon-default-bg"
                    >
                        Spara som mall
                    </button>

                    <button
                        type="button"
                        onClick={() => onRemove(part)}
                        disabled={isOnlyPart}
                        aria-label={deleteLabel}
                        title={deleteLabel}
                        className={deleteButtonClassName}
                    >
                        <Trash2
                            size={17}
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </div>

            {isOpen && (
                <div className="flex flex-col gap-4">
                    {part.sourceTemplateName && (
                        <p className="text-xs text-muted">
                            Baserad på mallen: {part.sourceTemplateName}
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormField
                            id={`part-name-${part.id}`}
                            label="Namn"
                        >
                            <input
                                id={`part-name-${part.id}`}
                                value={part.name}
                                onChange={(event) =>
                                    onUpdate(part.id, {
                                        name: event.target.value,
                                    })
                                }
                                className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                            />
                        </FormField>

                        <FormField
                            id={`part-type-${part.id}`}
                            label="Typ"
                        >
                            <div className="relative">
                                <select
                                    id={`part-type-${part.id}`}
                                    value={part.type}
                                    onChange={(event) => {
                                        const newType =
                                            event.target.value as PartType

                                        const defaultNames = [
                                            "Nytt lager",
                                            "Ny dekoration",
                                        ]

                                        const shouldUpdateName =
                                            defaultNames.includes(part.name)

                                        onUpdate(part.id, {
                                            type: newType,
                                            ...(shouldUpdateName && {
                                                name:
                                                    newType === "layer"
                                                        ? "Nytt lager"
                                                        : "Ny dekoration",
                                            }),
                                        })
                                    }}
                                    className="min-h-11 w-full appearance-none rounded-xl border border-accent-light/50 bg-surface px-4 py-2 pr-10 text-sm text-foreground outline-none focus:border-accent"
                                >
                                    <option value="layer">Lager</option>
                                    <option value="decoration">
                                        Dekoration
                                    </option>
                                </select>

                                <span className="pointer-events-none absolute right-3 top-0 flex h-11 items-center text-accent">
                                    <ChevronDown
                                        size={16}
                                        strokeWidth={1.8}
                                    />
                                </span>
                            </div>
                        </FormField>

                        <FormField
                            id={`part-amount-${part.id}`}
                            label="Mängd"
                        >
                            <input
                                id={`part-amount-${part.id}`}
                                type="number"
                                min="0"
                                value={part.amount}
                                onChange={(event) =>
                                    onUpdate(part.id, {
                                        amount: event.target.value,
                                    })
                                }
                                placeholder="Ange mängd"
                                className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                            />
                        </FormField>

                        <FormField
                            id={`part-unit-${part.id}`}
                            label="Enhet"
                        >
                            <div className="relative">
                                <select
                                    id={`part-unit-${part.id}`}
                                    value={part.unit}
                                    onChange={(event) =>
                                        onUpdate(part.id, {
                                            unit: event.target.value as PartUnit,
                                        })
                                    }
                                    className="min-h-11 w-full appearance-none rounded-xl border border-accent-light/50 bg-surface px-4 py-2 pr-10 text-sm text-foreground outline-none focus:border-accent"
                                >
                                    <option value="pct">
                                        Procent (%)
                                    </option>
                                    <option value="g">Gram (g)</option>
                                </select>

                                <span className="pointer-events-none absolute right-3 top-0 flex h-11 items-center text-accent">
                                    <ChevronDown
                                        size={16}
                                        strokeWidth={1.8}
                                    />
                                </span>
                            </div>
                        </FormField>
                    </div>

                    <div className="rounded-xl border border-dashed border-accent-light bg-row-hover p-3">
                        <div className="flex flex-wrap justify-between gap-2 text-xs text-muted">
                            <span>Beräknad mängd</span>
                            <span className="font-semibold text-foreground tabular-nums">
                                {calculatedWeight} g
                            </span>
                        </div>

                        <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted">
                            <span>Andel av ljuset</span>
                            <span className="font-semibold text-foreground tabular-nums">
                                {partPercentage} %
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-border pt-3 lg:hidden">
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    openIngredients(selectedSizeId, part.id)
                                }
                                className="min-h-11 whitespace-nowrap rounded-[10px] border border-accent-light bg-surface px-2.5 text-[13px] font-semibold text-accent hover:bg-icon-default-bg"
                            >
                                Ingredienser →
                            </button>

                            <button
                                type="button"
                                onClick={() => onSaveAsTemplate(part)}
                                className="min-h-11 whitespace-nowrap rounded-[10px] border border-accent-light bg-surface px-2.5 text-[13px] font-semibold text-accent hover:bg-icon-default-bg"
                            >
                                Spara som mall
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => onRemove(part)}
                            disabled={isOnlyPart}
                            aria-label={deleteLabel}
                            title={deleteLabel}
                            className={mobileDeleteButtonClassName}
                        >
                            <Trash2
                                size={17}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                            Ta bort delen
                        </button>

                        {isOnlyPart && (
                            <p className="text-center text-xs text-muted">
                                {isLastPartMessage}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </article>
    )
}

export default PartCard