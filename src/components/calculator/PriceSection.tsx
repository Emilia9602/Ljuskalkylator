import { useEffect, useMemo } from "react";
import MaterialOverview from "./pricing/MaterialOverview";
import SizeCostCards from "./pricing/SizeCostCards";
import SizePricingCard from "./pricing/SizePricingCard";
import type {
    CandlePricing,
    SizesRecipe,
} from "../../types/recipe.types";
import type { Material } from "../../types/material.types";
import type { CalculatedRecipeIngredients } from "../../utils/calculations/calculateRecipeIngredients";
import {
    calculateCosts,
    type MaterialCostSource,
} from "../../utils/calculations/calculateCosts";
import { formatDate } from "../../utils/formatters/recipeDetailsFormatters";

interface PriceSectionProps {
    recipe: SizesRecipe;
    onRecipeChange: (recipe: SizesRecipe) => void;
    calculatedRecipe: CalculatedRecipeIngredients | null;
    materials: Material[];
    materialSnapshots?: MaterialCostSource[];
    // När materialpriserna senast sparades med receptet.
    materialPricesSavedAt?: string | null;
    isEditMode?: boolean;
}

function PriceSection({
    recipe,
    onRecipeChange,
    calculatedRecipe,
    materials,
    materialSnapshots = [],
    materialPricesSavedAt = null,
    isEditMode = false,
}: PriceSectionProps) {
    const updateSizePricing = (
        sizeId: string,
        pricing: CandlePricing,
    ) => {
        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((size) =>
                size.id === sizeId
                    ? { ...size, pricing }
                    : size,
            ),
        });
    };

    const materialCostSources = useMemo<MaterialCostSource[]>(
        () => {
            if (!isEditMode) {
                return materials.map((material) => ({
                    material_id: material.id,
                    name: material.name,
                    type: material.type,
                    price_per_unit: material.price_per_unit,
                    purchase_price: material.purchase_price,
                    purchase_quantity: material.purchase_quantity,
                    purchase_unit: material.purchase_unit,
                    density: material.density,
                }));
            }

            const snapshotIds = new Set(
                materialSnapshots.map(
                    (material) => material.material_id,
                ),
            );

            const missingMaterials = materials
                .filter(
                    (material) => !snapshotIds.has(material.id),
                )
                .map((material) => ({
                    material_id: material.id,
                    name: material.name,
                    type: material.type,
                    price_per_unit: material.price_per_unit,
                    purchase_price: material.purchase_price,
                    purchase_quantity: material.purchase_quantity,
                    purchase_unit: material.purchase_unit,
                    density: material.density,
                }));

            return [
                ...materialSnapshots,
                ...missingMaterials,
            ];
        },
        [isEditMode, materialSnapshots, materials],
    );

    const recipeCosts = useMemo(() => {
        if (!calculatedRecipe) return null;

        return calculateCosts(
            recipe.sizes,
            calculatedRecipe.sizes,
            materialCostSources,
            recipe.fragranceMaterialId,
        );
    }, [
        recipe.sizes,
        recipe.fragranceMaterialId,
        calculatedRecipe,
        materialCostSources,
    ]);

    // Tillfällig felsökning av materialkostnader.
    useEffect(() => {
        console.group("Felsökning – materialkostnader");

        console.log("1. Materialuppgifter");

        console.table(
            materialCostSources.map((material) => ({
                id: material.material_id,
                namn: material.name,
                typ: material.type,
                inköpsenhet: material.purchase_unit,
                inköpspris: material.purchase_price,
                inköpsmängd: material.purchase_quantity,
                prisPerEnhet: material.price_per_unit,
                densitet: material.density,
            })),
        );

        console.log("2. Beräknade ingrediensmängder");

        if (calculatedRecipe) {
            const ingredientRows = calculatedRecipe.sizes.flatMap(
                (size) => [
                    ...size.wax.map((item) => ({
                        storlek: size.sizeId,
                        typ: "Vax",
                        materialId: item.materialId,
                        gramPerLjus: item.amountPerCandle,
                        mlPerLjus: item.volumePerCandle,
                    })),
                    ...(size.fragrance
                        ? [{
                            storlek: size.sizeId,
                            typ: "Doftolja",
                            materialId: size.fragrance.materialId,
                            gramPerLjus: size.fragrance.amountPerCandle,
                            mlPerLjus: size.fragrance.volumePerCandle,
                        }]
                        : []),
                    ...size.dyes.map((item) => ({
                        storlek: size.sizeId,
                        typ: "Färgämne",
                        materialId: item.materialId,
                        gramPerLjus: item.amountPerCandle,
                        mlPerLjus: item.volumePerCandle,
                    })),
                ],
            );

            console.table(ingredientRows);
        } else {
            console.warn("Receptets ingrediensberäkning saknas.");
        }

        console.log("3. Kostnadsberäkning");

        if (recipeCosts) {
            console.log("Hela kostnadsresultatet:", recipeCosts);

            const costRows = recipeCosts.sizes.flatMap((size) => [
                ...size.materials.map((material) => ({
                    storlek: size.sizeId,
                    material: material.materialName,
                    typ: material.materialType,
                    mängd: material.amountPerCandle,
                    enhet: material.unit,
                    kostnad: material.costPerCandle,
                    status: material.status,
                    orsak: material.missingReason,
                })),
                ...size.parts.flatMap((part) =>
                    part.materials.map((material) => ({
                        storlek: size.sizeId,
                        material: material.materialName,
                        typ: material.materialType,
                        mängd: material.amountPerCandle,
                        enhet: material.unit,
                        kostnad: material.costPerCandle,
                        status: material.status,
                        orsak: material.missingReason,
                    })),
                ),
            ]);

            console.table(costRows);
        } else {
            console.warn("Kostnadsberäkningen saknas.");
        }

        console.groupEnd();
    }, [materialCostSources, calculatedRecipe, recipeCosts]);

    return (
        <div className="flex min-w-0 flex-col gap-4">
            {/* Hjälptext */}
            <p className="text-sm leading-relaxed text-muted">
                Mängder och kostnader räknas fram från sektion 2–5.
                Prisinställningarna gäller per ljusstorlek.
            </p>

            {/* Information om sparade materialpriser */}
            {isEditMode && (
                <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="text-sm leading-relaxed text-muted">
                        {materialPricesSavedAt
                            ? `Materialpriserna är sparade priser från ${formatDate(materialPricesSavedAt)}.`
                            : "Materialpriserna är sparade med receptet."}{" "}
                        De uppdateras endast via ”Uppdatera materialpriser”
                        på receptets detaljsida, inte när materialregistret
                        ändras.
                    </p>
                </div>
            )}

            {/* Materialöversikt */}
            <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[#EADBC2] bg-background p-4">
                <MaterialOverview
                    recipe={recipe}
                    calculatedRecipe={calculatedRecipe}
                    materials={materialCostSources}
                    recipeCosts={recipeCosts}
                />
            </section>

            {/* Kostnader per ljusstorlek */}
            <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[#EADBC2] bg-background p-4">
                <SizeCostCards
                    recipe={recipe}
                    recipeCosts={recipeCosts}
                />
            </section>

            {/* Prissättning per ljusstorlek */}
            <section className="flex w-full min-w-0 flex-col gap-3 rounded-2xl border border-[#EADBC2] bg-background p-3.5 sm:gap-3.5 sm:p-4">
                <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-base font-semibold text-foreground">
                        Prissättning per ljusstorlek
                    </h3>

                    <p className="text-sm leading-relaxed text-muted">
                        Förifyllt från Inställningar. Ändringar gäller bara
                        den storleken. Ditt eget försäljningspris behålls
                        när moms eller prismetod ändras – det motsvarande
                        priset inklusive eller exklusive moms räknas om.
                    </p>
                </div>

                {recipe.sizes.length > 0 ? (
                    <div className="grid min-w-0 grid-cols-1 gap-3">
                        {recipe.sizes.map((size) => (
                            <SizePricingCard
                                key={size.id}
                                size={size}
                                sizeCost={
                                    recipeCosts?.sizes.find(
                                        (cost) => cost.sizeId === size.id,
                                    ) ?? null
                                }
                                onPricingChange={(pricing) =>
                                    updateSizePricing(size.id, pricing)
                                }
                            />
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-muted">
                        Lägg till en ljusstorlek i sektion 2 först.
                    </p>
                )}

                <p className="text-xs leading-relaxed text-muted">
                    Belopp kvar efter materialkostnad är inte nettovinst –
                    arbetstid och andra kostnader ingår inte. Avrundade
                    delsummor summerar inte alltid exakt till den avrundade
                    totalsumman.
                </p>
            </section>
        </div>
    );
}

export default PriceSection;