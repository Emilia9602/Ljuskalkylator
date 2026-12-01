import { ChevronDown } from "lucide-react";
import FragranceBlock from "./ingredients/FragranceBlock";
import PartIngredientPanel from "./ingredients/PartIngredientPanel";
import type {
    CandlePart,
    CandleSize,
    SizesRecipe,
} from "../../types/recipe.types";

interface IngredientsSectionProps {
    recipe: SizesRecipe;
    onRecipeChange: (recipe: SizesRecipe) => void;
    selectedSizeId: string;
    setSelectedSizeId: (sizeId: string) => void;
    openPanels: Record<string, boolean>;
    setOpenPanels: React.Dispatch<
        React.SetStateAction<Record<string, boolean>>
    >;
}

function IngredientsSection({
    recipe,
    onRecipeChange,
    selectedSizeId,
    setSelectedSizeId,
    openPanels,
    setOpenPanels,
}: IngredientsSectionProps) {
    const selectedSize = recipe.sizes.find(
        (size) => size.id === selectedSizeId,
    );

    const updateSize = (
        sizeId: string,
        changes: Partial<CandleSize>,
    ) => {
        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((size) =>
                size.id === sizeId
                    ? { ...size, ...changes }
                    : size,
            ),
        });
    };

    const updatePart = (
        sizeId: string,
        partId: string,
        changes: Partial<CandlePart>,
    ) => {
        const size = recipe.sizes.find(
            (item) => item.id === sizeId,
        );

        if (!size) return;

        updateSize(sizeId, {
            parts: size.parts.map((part) =>
                part.id === partId
                    ? { ...part, ...changes }
                    : part,
            ),
        });
    };

    const togglePanel = (partId: string, isOpen: boolean) => {
        setOpenPanels((current) => ({
            ...current,
            [partId]: isOpen,
        }));
    };

    const renderSizeSelector = () => (
        <div className="flex flex-col gap-2">
            <label
                htmlFor="ingredient-candle-size"
                className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
            >
                Ljusstorlek
            </label>

            {recipe.sizes.length > 3 ? (
                <>
                    <div className="hidden flex-wrap gap-2 lg:flex">
                        {recipe.sizes.map((size) => (
                            <button
                                key={size.id}
                                type="button"
                                onClick={() => setSelectedSizeId(size.id)}
                                aria-pressed={selectedSizeId === size.id}
                                className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${selectedSizeId === size.id
                                        ? "border-[#C8A97E] bg-[#D9BE95] text-[#342D26]"
                                        : "border-[#E6D3B4] bg-[#FAF7F2] text-[#6B625A] hover:bg-[#EFE4D2]"
                                    }`}
                            >
                                {size.name}
                            </button>
                        ))}
                    </div>

                    <div className="relative lg:hidden">
                        <select
                            id="ingredient-candle-size"
                            value={selectedSizeId}
                            onChange={(event) =>
                                setSelectedSizeId(event.target.value)
                            }
                            className="min-h-11 w-full appearance-none rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-4 py-2 pr-10 text-sm text-[#342D26] outline-none focus:border-[#8C6843]"
                        >
                            {recipe.sizes.map((size) => (
                                <option key={size.id} value={size.id}>
                                    {size.name}
                                </option>
                            ))}
                        </select>

                        <span className="pointer-events-none absolute right-3 top-0 flex h-11 items-center text-[#8C6843]">
                            <ChevronDown size={16} strokeWidth={1.8} />
                        </span>
                    </div>
                </>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {recipe.sizes.map((size) => (
                        <button
                            key={size.id}
                            type="button"
                            onClick={() => setSelectedSizeId(size.id)}
                            aria-pressed={selectedSizeId === size.id}
                            className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${selectedSizeId === size.id
                                    ? "border-[#C8A97E] bg-[#D9BE95] text-[#342D26]"
                                    : "border-[#E6D3B4] bg-[#FAF7F2] text-[#6B625A] hover:bg-[#EFE4D2]"
                                }`}
                        >
                            {size.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );

    if (recipe.sizes.length === 0) {
        return (
            <p className="text-sm text-[#6B625A]">
                Lägg till en ljusstorlek i sektion 2 först.
            </p>
        );
    }

    if (!selectedSize) {
        return (
            <p className="text-sm text-[#6B625A]">
                Välj en ljusstorlek för att fortsätta.
            </p>
        );
    }

    const totalParts = recipe.sizes.reduce(
        (total, size) => total + size.parts.length,
        0,
    );

    const fragranceName = recipe.hasFragrance
        ? recipe.fragranceMaterialId
            ? "Doftolja vald"
            : "Ingen doftolja vald"
        : "Doftfritt";

    return (
        <div className="flex flex-col gap-5">
            {/* Hjälptext */}
            <p className="text-sm leading-relaxed text-[#6B625A]">
                Här anger du vilka ingredienser varje lager och dekoration
                består av. Välj vax, eventuella färgämnen och hur doften
                fördelas mellan receptets olika delar.
            </p>

            {/* Doftinställningar för hela receptet */}
            <FragranceBlock
                recipe={recipe}
                onRecipeChange={onRecipeChange}
            />

            {/* Val av ljusstorlek */}
            {renderSizeSelector()}

            {/* Vald storlek */}
            <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#342D26]">
                            {selectedSize.name}
                        </h3>

                        <p className="mt-1 text-xs text-[#6B625A]">
                            {selectedSize.weightPerCandle
                                ? `${selectedSize.weightPerCandle} g per ljus`
                                : "Vikt per ljus: –"}
                            {" · "}
                            {recipe.hasFragrance
                                ? `${selectedSize.fragrancePercentage || "–"} % doft`
                                : "Doftfritt"}
                        </p>
                    </div>

                    {recipe.hasFragrance && (
                        <span className="rounded-full border border-dashed border-[#D9BE95] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#8C6843]">
                            Fördelning: –
                        </span>
                    )}
                </div>

                {/* Ingredienser per del */}
                {selectedSize.parts.length > 0 ? (
                    <div className="flex flex-col gap-3">
                        {selectedSize.parts.map((part, index) => {
                            const isOpen =
                                openPanels[part.id] ?? index === 0;

                            return (
                                <PartIngredientPanel
                                    key={part.id}
                                    part={part}
                                    hasFragrance={recipe.hasFragrance}
                                    isOpen={isOpen}
                                    onToggle={(nextOpen) =>
                                        togglePanel(part.id, nextOpen)
                                    }
                                    onPartChange={(changes) =>
                                        updatePart(
                                            selectedSize.id,
                                            part.id,
                                            changes,
                                        )
                                    }
                                />
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-[#D9BE95] bg-[#FAF7F2] px-4 py-6 text-center">
                        <p className="text-sm font-semibold text-[#342D26]">
                            Inga delar tillagda ännu
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#6B625A]">
                            Lägg först till lager eller dekorationer i
                            sektion 3. Därefter kan du ange ingredienserna
                            för varje del här.
                        </p>
                    </div>
                )}
            </section>

            {/* Sammanfattning */}
            <div className="rounded-xl border border-[#E6D3B4] bg-[#FAF6EE] p-4">
                <h3 className="text-sm font-semibold text-[#342D26]">
                    Sammanfattning
                </h3>

                <div className="mt-3 flex flex-col gap-2 text-sm">
                    <div className="flex justify-between gap-3">
                        <span className="text-[#6B625A]">
                            Doftinställning
                        </span>
                        <span className="text-right font-semibold text-[#342D26]">
                            {fragranceName}
                        </span>
                    </div>

                    <div className="flex justify-between gap-3">
                        <span className="text-[#6B625A]">
                            Antal delar i receptet
                        </span>
                        <span className="font-semibold text-[#342D26]">
                            {totalParts}
                        </span>
                    </div>

                    <div className="flex justify-between gap-3">
                        <span className="text-[#6B625A]">
                            Vald storlek
                        </span>
                        <span className="font-semibold text-[#342D26]">
                            {selectedSize.name}
                        </span>
                    </div>

                    <div className="mt-2 border-t border-[#E6D3B4] pt-3">
                        <div className="flex justify-between gap-3">
                            <span className="font-semibold text-[#342D26]">
                                Beräknad total mängd
                            </span>
                            <span className="font-semibold text-[#8C6843]">
                                –
                            </span>
                        </div>
                    </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#6B625A]">
                    Beräknade mängder och materialkostnader visas när
                    beräkningsfunktionerna byggs i kommande moment.
                </p>
            </div>
        </div>
    );
}

export default IngredientsSection;
