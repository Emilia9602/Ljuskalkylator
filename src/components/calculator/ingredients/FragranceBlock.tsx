import { useState } from "react";
import { Trash2 } from "lucide-react";
import { mockMaterials } from "../../../data/mockMaterials";
import type { SizesRecipe } from "../../../types/recipe.types";
import type { CalculatedRecipeIngredients } from "../../../utils/calculations/calculateRecipeIngredients";
import ModalAlert, { type ModalAlertData } from "../../ui/ModalAlert";
import MaterialSelect from "../shared/MaterialSelect";

// Hämta doftoljor från den gemensamma materiallistan.
const mockFragrances = mockMaterials
    .filter((material) => material.type === "fragrance")
    .map((material) => ({
        ...material,
        archived: material.is_archived,
    }));

interface FragranceBlockProps {
    recipe: SizesRecipe;
    calculatedRecipe: CalculatedRecipeIngredients | null;
    onRecipeChange: (recipe: SizesRecipe) => void;
}

function formatAmount(value: number | null): string | null {
    if (value === null) return null;

    return value.toLocaleString("sv-SE", {
        maximumFractionDigits: 2,
    });
}

function FragranceBlock({
    recipe,
    calculatedRecipe,
    onRecipeChange,
}: FragranceBlockProps) {
    const [modal, setModal] = useState<ModalAlertData | null>(null);

    const availableFragrances = mockFragrances
        .filter(
            (fragrance) =>
                !fragrance.archived ||
                fragrance.id === recipe.fragranceMaterialId
        )
        .map((fragrance) => ({
            ...fragrance,
            disabled:
                fragrance.archived &&
                fragrance.id === recipe.fragranceMaterialId,
        }));

    const selectedFragrance = mockFragrances.find(
        (fragrance) => fragrance.id === recipe.fragranceMaterialId
    );

    const updateFragranceMaterial = (materialId: string | null) => {
        onRecipeChange({
            ...recipe,
            fragranceMaterialId: materialId,
        });
    };

    const updateSizeFragrance = (
        sizeId: string,
        fragrancePercentage: string
    ) => {
        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((size) =>
                size.id === sizeId
                    ? { ...size, fragrancePercentage }
                    : size
            ),
        });
    };

    const confirmRemoveFragrance = () => {
        setModal({
            type: "confirm",
            title: "Ta bort doftolja?",
            message:
                "Doftoljan tas bort från receptet. Dina inställda doftprocent per storlek behålls.",
            confirmText: "Ta bort",
            onConfirm: () => {
                updateFragranceMaterial(null);
                setModal(null);
            },
        });
    };

    const totalFragrance = calculatedRecipe?.fragrance;

    const totalAmount = formatAmount(
        totalFragrance?.amountTotal ?? null
    );

    const totalVolume = formatAmount(
        totalFragrance?.volumeTotal ?? null
    );

    const hasSelectedFragrance = Boolean(recipe.fragranceMaterialId);

    const totalFragranceText =
        totalAmount === null
            ? "–"
            : !hasSelectedFragrance
                ? `${totalAmount} g`
                : `${totalAmount} g · ${totalVolume !== null
                    ? `${totalVolume} ml`
                    : "ml ej tillgänglig"
                }`;

    const totalFragranceNote = hasSelectedFragrance
        ? `Summan för alla ljusstorlekar med ${selectedFragrance?.name ?? "vald doftolja"}. Varje storlek har egen doftprocent och fördelning.`
        : "Välj en doftolja för att se ml och kostnad. Varje storlek har egen doftprocent och fördelning.";

    return (
        <div className="space-y-3 rounded-[14px] border border-border bg-background p-[14px] sm:rounded-2xl sm:p-4">
            <div>
                <h3 className="text-[15px] font-semibold text-foreground">
                    Doftolja för receptet
                </h3>
                <p className="mt-1 text-sm text-muted">
                    Välj om receptet ska innehålla doftolja.
                </p>
            </div>

            <div
                className="flex gap-1.5 rounded-xl border border-border bg-icon-default-bg p-1.5 lg:inline-flex lg:self-start"
                role="group"
                aria-label="Välj om receptet ska ha doft"
            >
                <button
                    type="button"
                    aria-pressed={!recipe.hasFragrance}
                    onClick={() =>
                        onRecipeChange({
                            ...recipe,
                            hasFragrance: false,
                        })
                    }
                    className={`min-h-11 flex-1 rounded-[9px] border px-2.5 py-1.5 text-sm font-semibold leading-tight text-foreground transition-colors lg:flex-none lg:px-3.5 ${!recipe.hasFragrance
                        ? "border-[#C8A97E] bg-accent-light"
                        : "border-border bg-[#F8F4EC] hover:border-accent-light hover:bg-surface"
                        }`}
                >
                    Doftfritt
                </button>

                <button
                    type="button"
                    aria-pressed={recipe.hasFragrance}
                    onClick={() =>
                        onRecipeChange({
                            ...recipe,
                            hasFragrance: true,
                        })
                    }
                    className={`min-h-11 flex-1 rounded-[9px] border px-2.5 py-1.5 text-sm font-semibold leading-tight text-foreground transition-colors lg:flex-none lg:px-3.5 ${recipe.hasFragrance
                        ? "border-[#C8A97E] bg-accent-light"
                        : "border-border bg-[#F8F4EC] hover:border-accent-light hover:bg-surface"
                        }`}
                >
                    Med doft
                </button>
            </div>

            {!recipe.hasFragrance ? (
                <p className="rounded-xl border border-border bg-surface p-3 text-sm text-muted">
                    Receptet är doftfritt, så ingen doftolja räknas med och
                    doftprocenten behöver inte fyllas i. Dina doftinställningar
                    sparas och kommer tillbaka om du väljer Med doft igen.
                </p>
            ) : (
                <div className="space-y-3">
                    <div className="flex max-w-[420px] items-end gap-2">
                        <div className="min-w-0 flex-1">
                            <MaterialSelect
                                id="fragrance-material"
                                label="Doftolja *"
                                value={recipe.fragranceMaterialId}
                                materials={availableFragrances}
                                placeholder="Välj doftolja"
                                onChange={updateFragranceMaterial}
                                labelClassName="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-accent"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={confirmRemoveFragrance}
                            disabled={!recipe.fragranceMaterialId}
                            aria-label="Ta bort vald doftolja"
                            title="Ta bort doftolja"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-danger transition hover:border-accent-light hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Trash2 size={17} />
                        </button>
                    </div>

                    <section className="space-y-3 border-t border-border pt-5">
                        <div>
                            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                                Doftprocent per ljusstorlek{" "}
                                <span className="font-bold text-danger">*</span>
                            </h4>
                            <p className="mt-1 mb-5 text-xs text-muted">
                                Förifylld från Inställningar. Räknas på
                                storlekens totala vaxmängd.
                            </p>
                        </div>

                        <div>
                            {recipe.sizes.map((size) => {
                                const calculatedSize =
                                    calculatedRecipe?.sizes.find(
                                        (item) => item.sizeId === size.id
                                    );

                                const fragrance =
                                    calculatedSize?.fragrance;

                                const amountPerCandle = formatAmount(
                                    fragrance?.amountPerCandle ?? null
                                );

                                const amountTotal = formatAmount(
                                    fragrance?.amountTotal ?? null
                                );

                                const resultText = fragrance
                                    ? `= ${amountPerCandle ?? "–"} g doftolja per ljus · ${amountTotal ?? "–"} g för ${calculatedSize.quantity} ljus`
                                    : "Beräknas när vikterna är kända";

                                return (
                                    <div
                                        key={size.id}
                                        className="grid grid-cols-[minmax(0,1fr)_120px] items-center gap-x-[10px] gap-y-1 border-t border-border py-2 sm:grid-cols-[minmax(0,1fr)_150px_minmax(0,1.4fr)] sm:gap-y-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-foreground">
                                                {size.name}
                                            </p>

                                            <p className="mt-0.5 text-xs font-normal text-muted sm:hidden">
                                                {resultText}
                                            </p>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor={`fragrance-${size.id}`}
                                                className="sr-only"
                                            >
                                                Doftprocent {size.name}
                                            </label>

                                            <div className="flex min-h-11 items-center overflow-hidden rounded-xl border border-border bg-surface focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
                                                <input
                                                    id={`fragrance-${size.id}`}
                                                    type="number"
                                                    inputMode="decimal"
                                                    min="0"
                                                    max="10"
                                                    value={size.fragrancePercentage}
                                                    onChange={(event) =>
                                                        updateSizeFragrance(
                                                            size.id,
                                                            event.target.value
                                                        )
                                                    }
                                                    className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-[15px] text-foreground outline-none focus:ring-0 sm:text-sm"
                                                />

                                                <span className="px-3 text-sm text-muted sm:hidden">
                                                    %
                                                </span>

                                                <span className="hidden whitespace-nowrap px-3 text-[13px] text-muted sm:inline">
                                                    % av vaxet
                                                </span>
                                            </div>
                                        </div>

                                        <p className="hidden text-xs font-normal text-muted sm:block">
                                            {resultText}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <div className="flex flex-col gap-1.5 rounded-xl border border-[#EADBC2] bg-[#F6EFE3] px-3.5 py-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
                            <span className="font-semibold text-[#342D26]">
                                Total doftåtgång
                            </span>

                            <span className="ml-auto text-right font-bold tabular-nums text-[#342D26]">
                                {totalFragranceText}
                            </span>
                        </div>

                        <p className="m-0 text-xs text-[#6B625A]">
                            {totalFragranceNote}
                        </p>
                    </div>
                </div>
            )}

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </div>
    );
}

export default FragranceBlock;