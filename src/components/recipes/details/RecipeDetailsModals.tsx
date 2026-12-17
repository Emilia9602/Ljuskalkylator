import { AlertTriangle, X, RefreshCw } from "lucide-react";
import Button from "../../ui/Button";
import type {
    CandleSize,
} from "../../../types/recipe.types";
import type { ModalType } from "../../../types/recipe-details.types";
import type {
    MaterialCost,
    RecipeCost,
} from "../../../utils/calculations/calculateCosts";
import type { RecipePriceComparison } from "../../../utils/calculations/calculateRecipePriceComparison";
import { calculatePricing } from "../../../utils/calculations/calculatePricing";
import {
    formatMoney,
} from "../../../utils/formatters/recipeDetailsFormatters";

type ActionModalType = Exclude<ModalType, null | "prices">;

type ModalContent = {
    title: string;
    description: string;
    confirmLabel: string;
    variant: "primary" | "destructive";
};

type CostCategory = {
    key: string;
    label: string;
    materialTypes: string[];
};

type RecipeDetailsModalsProps = {
    modalType: ModalType;
    recipeName: string;
    copyName: string;
    onCopyNameChange: (value: string) => void;
    onClose: () => void;
    onApprove: () => void;
    onArchive: () => void;
    onRestore: () => void;
    onDelete: () => void;
    onCopy: () => void;

    priceComparison: RecipePriceComparison | null;
    sizes: CandleSize[];
    isUpdatingPrices: boolean;
    updatePricesError: string | null;
    onUpdatePrices: () => void;
};

const modalContent: Record<ActionModalType, ModalContent> = {
    approve: {
        title: "Godkänn receptet?",
        description:
            "Receptet markeras som godkänt. Du kan alltid ändra status igen senare.",
        confirmLabel: "Markera som godkänt",
        variant: "primary",
    },
    archive: {
        title: "Arkivera receptet?",
        description:
            "Receptet flyttas till arkivet. Du kan återställa det när du vill.",
        confirmLabel: "Arkivera recept",
        variant: "primary",
    },
    restore: {
        title: "Återställ receptet?",
        description:
            "Receptet flyttas tillbaka till dina aktiva recept.",
        confirmLabel: "Återställ recept",
        variant: "primary",
    },
    delete: {
        title: "Ta bort receptet permanent?",
        description:
            "Receptet kommer att tas bort permanent och kan inte återställas. Är du säker på att du vill fortsätta?",
        confirmLabel: "Ta bort permanent",
        variant: "destructive",
    },
    copy: {
        title: "Kopiera recept",
        description:
            "En ny kopia skapas som ett utkast. Du kan ändra receptet utan att påverka originalet.",
        confirmLabel: "Skapa kopia",
        variant: "primary",
    },
};

const COST_CATEGORIES: CostCategory[] = [
    {
        key: "wax",
        label: "Vax",
        materialTypes: ["wax"],
    },
    {
        key: "fragrance",
        label: "Doftolja",
        materialTypes: ["fragrance"],
    },
    {
        key: "dye",
        label: "Färgämnen",
        materialTypes: ["dye"],
    },
    {
        key: "wick",
        label: "Vekar",
        materialTypes: ["wick"],
    },
    {
        key: "container",
        label: "Behållare",
        materialTypes: ["container"],
    },
];

function getCategoryCost(
    materials: MaterialCost[],
    category: CostCategory,
) {
    const matchingMaterials = materials.filter((material) =>
        category.materialTypes.includes(material.materialType),
    );

    const knownCost = matchingMaterials.reduce(
        (total, material) => total + (material.costTotal ?? 0),
        0,
    );

    const isIncomplete = matchingMaterials.some(
        (material) =>
            material.status === "incomplete" ||
            material.costTotal === null,
    );

    return {
        knownCost,
        isIncomplete,
    };
}

function getSignedDifference(difference: number): string {
    if (difference > 0) {
        return `+${formatMoney(difference)}`;
    }

    if (difference < 0) {
        return `−${formatMoney(Math.abs(difference))}`;
    }

    return formatMoney(0);
}

function getCostLabel(
    cost: ReturnType<typeof getCategoryCost>,
): string {
    if (cost.isIncomplete) {
        return `Minst ${formatMoney(cost.knownCost)}`;
    }

    return formatMoney(cost.knownCost);
}

function getRecipeCostDifference(
    savedCosts: RecipeCost,
    currentCosts: RecipeCost,
): number | null {
    if (
        savedCosts.status !== "complete" ||
        currentCosts.status !== "complete" ||
        savedCosts.costTotal === null ||
        currentCosts.costTotal === null
    ) {
        return null;
    }

    return currentCosts.costTotal - savedCosts.costTotal;
}

function PriceComparisonContent({
    comparison,
    sizes,
}: {
    comparison: RecipePriceComparison;
    sizes: CandleSize[];
}) {
    const hasChanges = getRecipeCostDifference(
        comparison.savedCosts,
        comparison.currentCosts,
    ) !== 0;

    return (
        <div className="mt-5 flex flex-col gap-5">
            <section>
                <h3 className="text-sm font-semibold text-foreground">
                    Materialkostnader
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                    Jämförelsen visar receptets sparade materialpriser mot
                    materialregistrets aktuella priser.
                </p>

                <div className="mt-3 overflow-hidden rounded-xl border border-border">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] gap-2 bg-background px-3 py-2.5 text-[11px] font-semibold text-muted sm:px-4">
                        <span>Material</span>
                        <span className="text-right">Nuvarande</span>
                        <span className="text-right">Nytt</span>
                        <span className="text-right">Skillnad</span>
                    </div>

                    {COST_CATEGORIES.map((category) => {
                        const saved = getCategoryCost(
                            comparison.savedCosts.materials,
                            category,
                        );

                        const current = getCategoryCost(
                            comparison.currentCosts.materials,
                            category,
                        );

                        const difference =
                            !saved.isIncomplete && !current.isIncomplete
                                ? current.knownCost - saved.knownCost
                                : null;

                        return (
                            <div
                                key={category.key}
                                className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-2 border-t border-row-border px-3 py-3 text-xs sm:px-4 sm:text-sm"
                            >
                                <span className="font-medium text-foreground">
                                    {category.label}
                                </span>

                                <span className="whitespace-nowrap text-right tabular-nums text-muted">
                                    {getCostLabel(saved)}
                                </span>

                                <span className="whitespace-nowrap text-right tabular-nums text-foreground">
                                    {getCostLabel(current)}
                                </span>

                                <span className="whitespace-nowrap text-right tabular-nums">
                                    {difference === null ? (
                                        <span className="text-muted">–</span>
                                    ) : (
                                        <span
                                            className={
                                                difference > 0
                                                    ? "text-danger"
                                                    : difference < 0
                                                        ? "text-status-success-text"
                                                        : "text-muted"
                                            }
                                        >
                                            {getSignedDifference(difference)}
                                        </span>
                                    )}
                                </span>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-3 flex flex-col gap-2 rounded-xl bg-background p-3">
                    <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-muted">
                            Nuvarande materialkostnad
                        </span>
                        <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">
                            {comparison.savedCosts.status === "complete"
                                ? formatMoney(comparison.savedCosts.costTotal!)
                                : `Minst ${formatMoney(comparison.savedCosts.knownCostTotal)}`}
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-muted">
                            Ny materialkostnad
                        </span>
                        <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">
                            {comparison.currentCosts.status === "complete"
                                ? formatMoney(comparison.currentCosts.costTotal!)
                                : `Minst ${formatMoney(comparison.currentCosts.knownCostTotal)}`}
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-row-border pt-2 text-sm">
                        <span className="font-semibold text-foreground">
                            Total skillnad
                        </span>
                        <span className="whitespace-nowrap font-bold tabular-nums text-foreground">
                            {getRecipeCostDifference(
                                comparison.savedCosts,
                                comparison.currentCosts,
                            ) === null
                                ? "Kan inte jämföras"
                                : getSignedDifference(
                                    getRecipeCostDifference(
                                        comparison.savedCosts,
                                        comparison.currentCosts,
                                    )!,
                                )}
                        </span>
                    </div>
                </div>
            </section>

            <section>
                <h3 className="text-sm font-semibold text-foreground">
                    Nya rekommenderade försäljningspriser
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                    Prisförslagen beräknas med de aktuella materialpriserna
                    och respektive storleks sparade prisinställningar.
                </p>

                <div className="mt-3 flex flex-col gap-2">
                    {sizes.map((size) => {
                        const sizeCost = comparison.currentCosts.sizes.find(
                            (item) => item.sizeId === size.id,
                        );

                        if (!sizeCost) {
                            return (
                                <div
                                    key={size.id}
                                    className="rounded-xl border border-border p-3"
                                >
                                    <p className="text-sm font-semibold text-foreground">
                                        {size.name}
                                    </p>
                                    <p className="mt-1 text-xs text-muted">
                                        Kostnadsunderlaget saknas.
                                    </p>
                                </div>
                            );
                        }

                        const pricing = calculatePricing(
                            size.pricing,
                            sizeCost,
                        );

                        return (
                            <div
                                key={size.id}
                                className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-foreground">
                                        {size.name}
                                    </p>
                                    <p className="mt-1 text-xs text-muted">
                                        {sizeCost.status === "complete"
                                            ? `${formatMoney(sizeCost.costPerCandle ?? 0)} per ljus i material`
                                            : `Minst ${formatMoney(sizeCost.knownCostPerCandle)} per ljus i material`}
                                    </p>
                                </div>

                                <div className="shrink-0 text-right">
                                    {pricing.recommendedPriceInclVat !== null ? (
                                        <>
                                            <p className="text-lg font-bold tabular-nums text-accent">
                                                {formatMoney(
                                                    pricing.recommendedPriceInclVat,
                                                )}
                                            </p>
                                            <p className="text-xs text-muted">
                                                Inklusive moms
                                            </p>
                                        </>
                                    ) : (
                                        <p className="text-xs text-muted">
                                            Kan inte beräknas
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {!hasChanges && (
                <p className="rounded-xl bg-background p-3 text-sm text-muted">
                    Materialpriserna verkar redan vara aktuella.
                </p>
            )}

            {(comparison.savedCosts.status === "incomplete" ||
                comparison.currentCosts.status === "incomplete") && (
                    <p className="text-xs leading-relaxed text-muted">
                        Vissa materialkostnader är ofullständiga. Belopp som visas
                        som ”Minst” omfattar endast de kostnader som kunnat
                        beräknas. Skillnaden kan därför inte fastställas säkert.
                    </p>
                )}
        </div>
    );
}

function RecipeDetailsModals({
    modalType,
    recipeName,
    copyName,
    onCopyNameChange,
    onClose,
    onApprove,
    onArchive,
    onRestore,
    onDelete,
    onCopy,
    priceComparison,
    sizes,
    isUpdatingPrices,
    updatePricesError,
    onUpdatePrices,
}: RecipeDetailsModalsProps) {
    if (!modalType) return null;

    if (modalType === "prices") {
        return (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
                onMouseDown={(event) => {
                    if (event.target === event.currentTarget && !isUpdatingPrices) {
                        onClose();
                    }
                }}
            >
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="recipe-price-modal-title"
                    className="max-h-[90vh] w-full max-w-[620px] overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-6"
                >
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                            <h2
                                id="recipe-price-modal-title"
                                className="text-xl font-semibold text-foreground"
                            >
                                Uppdatera materialpriser
                            </h2>

                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Granska hur materialkostnaderna och de
                                rekommenderade försäljningspriserna påverkas
                                innan du sparar de nya priserna.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isUpdatingPrices}
                            aria-label="Stäng"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-row-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <X size={20} aria-hidden="true" />
                        </button>
                    </div>

                    <div className="mt-4">
                        <p className="text-sm font-semibold text-foreground">
                            {recipeName || "Namnlöst recept"}
                        </p>
                    </div>

                    {priceComparison ? (
                        <PriceComparisonContent
                            comparison={priceComparison}
                            sizes={sizes}
                        />
                    ) : (
                        <p className="mt-5 rounded-xl bg-background p-4 text-sm leading-relaxed text-muted">
                            Prisjämförelsen kunde inte beräknas. Kontrollera
                            att receptets material och beräkningsunderlag
                            finns tillgängliga.
                        </p>
                    )}

                    {updatePricesError && (
                        <div
                            role="alert"
                            className="mt-4 rounded-xl border border-danger-border bg-danger-bg p-3 text-sm leading-relaxed text-danger"
                        >
                            {updatePricesError}
                        </div>
                    )}

                    <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button
                            variant="secondary"
                            onClick={onClose}
                            disabled={isUpdatingPrices}
                            className="w-full sm:w-auto"
                        >
                            Avbryt
                        </Button>

                        <Button
                            variant="primary"
                            onClick={onUpdatePrices}
                            disabled={
                                isUpdatingPrices ||
                                !priceComparison ||
                                !(
                                    priceComparison.savedCosts.status === "complete" &&
                                    priceComparison.currentCosts.status === "complete"
                                )
                            }
                            className="w-full sm:w-auto"
                        >
                            {isUpdatingPrices ? (
                                <>
                                    <RefreshCw
                                        size={16}
                                        className="mr-2 animate-spin"
                                        aria-hidden="true"
                                    />
                                    Uppdaterar priser...
                                </>
                            ) : (
                                "Uppdatera priser"
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    const content = modalContent[modalType];

    const actions: Record<ActionModalType, () => void> = {
        approve: onApprove,
        archive: onArchive,
        restore: onRestore,
        delete: onDelete,
        copy: onCopy,
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="recipe-modal-title"
                className="max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h2
                            id="recipe-modal-title"
                            className="text-xl font-semibold text-foreground"
                        >
                            {content.title}
                        </h2>

                        <p className="mt-2 text-[15px] leading-relaxed text-muted">
                            {content.description}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Stäng"
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-row-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-4">
                    <p className="text-sm font-semibold text-foreground">
                        {recipeName || "Namnlöst recept"}
                    </p>
                </div>

                {modalType === "delete" && (
                    <div className="mt-4 flex gap-3 rounded-[14px] border border-danger-border bg-danger-bg px-4 py-3">
                        <AlertTriangle
                            size={20}
                            className="shrink-0 text-danger"
                            aria-hidden="true"
                        />

                        <p className="text-sm leading-relaxed text-danger">
                            Den här åtgärden går inte att ångra.
                        </p>
                    </div>
                )}

                {modalType === "copy" && (
                    <div className="mt-4">
                        <label
                            htmlFor="copy-recipe-name"
                            className="block text-sm font-semibold text-foreground"
                        >
                            Namn på kopian
                        </label>

                        <input
                            id="copy-recipe-name"
                            type="text"
                            value={copyName}
                            onChange={(event) =>
                                onCopyNameChange(event.target.value)
                            }
                            maxLength={100}
                            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-border bg-background px-3.5 py-2 text-[15px] text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
                            placeholder="Ange namn på kopian"
                        />
                    </div>
                )}

                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                        variant="secondary"
                        onClick={onClose}
                        className="w-full sm:w-auto"
                    >
                        Avbryt
                    </Button>

                    <Button
                        variant={content.variant}
                        onClick={actions[modalType]}
                        disabled={
                            modalType === "copy" && !copyName.trim()
                        }
                        className="w-full sm:w-auto"
                    >
                        {content.confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default RecipeDetailsModals;
