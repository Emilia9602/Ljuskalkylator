import { useState } from "react";
import { Trash2 } from "lucide-react";
import { mockFragrances } from "../../../data/mockMaterials";
import type { SizesRecipe } from "../../../types/recipe.types";
import ModalAlert, { type ModalAlertData } from "../../ui/ModalAlert";

interface FragranceBlockProps {
    recipe: SizesRecipe;
    onRecipeChange: (recipe: SizesRecipe) => void;
}

function FragranceBlock({
    recipe,
    onRecipeChange,
}: FragranceBlockProps) {
    const [modal, setModal] = useState<ModalAlertData | null>(null);

    const availableFragrances = mockFragrances.filter(
        (fragrance) =>
            !fragrance.archived ||
            fragrance.id === recipe.fragranceMaterialId
    );

    const updateFragranceMaterial = (materialId: string) => {
        onRecipeChange({
            ...recipe,
            fragranceMaterialId: materialId || null,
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
            message: "Doftoljan tas bort från receptet. Dina inställda doftprocent per storlek behålls.",
            confirmText: "Ta bort",
            onConfirm: () => {
                updateFragranceMaterial("");
                setModal(null);
            },
        });
    };

    return (
        <div className="space-y-5 rounded-2xl border border-[#E6D3B4] bg-[#FAF6EE] p-4 sm:p-5">
            <div>
                <h3 className="text-sm font-semibold text-[#342D26]">
                    Doft i receptet
                </h3>
                <p className="mt-1 text-sm text-[#6B625A]">
                    Välj om receptet ska innehålla doftolja.
                </p>
            </div>

            <div
                className="flex gap-1.5 rounded-xl border border-[#E6D3B4] bg-[#EFE4D2] p-1.5 lg:inline-flex lg:self-start"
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
                    className={`min-h-11 flex-1 rounded-[9px] border px-2.5 py-1.5 text-sm font-semibold leading-tight text-[#342D26] transition-colors lg:flex-none lg:px-3.5 ${!recipe.hasFragrance
                            ? "border-[#C8A97E] bg-[#D9BE95]"
                            : "border-[#EADBC2] bg-[#F8F4EC] hover:border-[#D9BE95] hover:bg-[#FAF7F2]"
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
                    className={`min-h-11 flex-1 rounded-[9px] border px-2.5 py-1.5 text-sm font-semibold leading-tight text-[#342D26] transition-colors lg:flex-none lg:px-3.5 ${recipe.hasFragrance
                            ? "border-[#C8A97E] bg-[#D9BE95]"
                            : "border-[#EADBC2] bg-[#F8F4EC] hover:border-[#D9BE95] hover:bg-[#FAF7F2]"
                        }`}
                >
                    Med doft
                </button>
            </div>

            {!recipe.hasFragrance ? (
                <p className="rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] p-3 text-sm text-[#6B625A]">
                    Receptet är doftfritt. Dina tidigare doftinställningar
                    sparas om du väljer att aktivera doft igen.
                </p>
            ) : (
                <div className="space-y-5">
                    <div>
                        <label
                            htmlFor="fragrance-material"
                            className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                        >
                            Doftolja
                        </label>

                        <div className="flex items-center gap-2">
                            <select
                                id="fragrance-material"
                                value={recipe.fragranceMaterialId ?? ""}
                                onChange={(event) =>
                                    updateFragranceMaterial(event.target.value)
                                }
                                className="min-h-11 min-w-0 flex-1 appearance-none rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 pr-10 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                            >
                                <option value="">Välj doftolja</option>

                                {availableFragrances.map((fragrance) => (
                                    <option
                                        key={fragrance.id}
                                        value={fragrance.id}
                                    >
                                        {fragrance.name}
                                        {fragrance.archived
                                            ? " (arkiverad)"
                                            : ""}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="button"
                                onClick={confirmRemoveFragrance}
                                disabled={!recipe.fragranceMaterialId}
                                aria-label="Ta bort vald doftolja"
                                title="Ta bort doftolja"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] text-[#9B6257] transition hover:border-[#D9BE95] hover:bg-[#F3E3DE] focus-visible:outline-2 focus-visible:outline-[#9B6257] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Trash2 size={17} />
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div>
                            <h4 className="text-sm font-semibold text-[#342D26]">
                                Doftprocent per storlek
                            </h4>
                            <p className="mt-1 text-xs text-[#6B625A]">
                                Ange önskad doftprocent för varje storlek.
                            </p>
                        </div>

                        {recipe.sizes.map((size) => (
                            <div
                                key={size.id}
                                className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] p-3 sm:grid-cols-[1fr_120px_100px] sm:items-end"
                            >
                                <div>
                                    <p className="text-sm font-medium text-[#342D26]">
                                        {size.name}
                                    </p>
                                    {size.weightPerCandle && (
                                        <p className="mt-1 text-xs text-[#6B625A]">
                                            {size.weightPerCandle} g per ljus
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor={`fragrance-${size.id}`}
                                        className="mb-1 block text-xs font-semibold text-[#8C6843]"
                                    >
                                        Doftprocent
                                    </label>
                                    <div className="relative">
                                        <input
                                            id={`fragrance-${size.id}`}
                                            type="number"
                                            inputMode="decimal"
                                            min="0"
                                            value={size.fragrancePercentage}
                                            onChange={(event) =>
                                                updateSizeFragrance(
                                                    size.id,
                                                    event.target.value
                                                )
                                            }
                                            className="min-h-11 w-full rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 pr-8 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                                        />
                                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#6B625A]">
                                            %
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-1 text-xs font-semibold text-[#8C6843]">
                                        Beräknad mängd
                                    </p>
                                    <p className="flex min-h-11 items-center rounded-xl border border-dashed border-[#D9BE95] bg-[#FAF7F2] px-3 text-sm text-[#6B625A]">
                                        – g
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-[#E6D3B4] pt-4">
                        <span className="text-sm font-semibold text-[#342D26]">
                            Total doftolja i receptet
                        </span>
                        <span className="text-sm font-semibold text-[#8C6843]">
                            – g
                        </span>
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
