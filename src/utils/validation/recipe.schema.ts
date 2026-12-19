import { z } from "zod";
import type { Material } from "../../types/material.types";
import { calculatePartFinishedWeights } from "../calculations/calculatePartFinishedWeights";
import { calculateSizeWeights } from "../calculations/calculateSizeWeights";
import { calculateFullRecipe } from "../calculations/calculateFullRecipe";
import {
    calculateFragranceDistribution,
} from "../calculations/calculateFragranceDistribution";
import type { MaterialDensities } from "../calculations/calculatePartWaxWeights";

// Grundläggande hjälp för numeriska formulärvärden.
// Värdena sparas fortfarande som strängar i receptet.
function getNumber(value: string): number | null {
    if (!value.trim()) return null;

    const number = Number(value);

    return Number.isFinite(number) ? number : null;
}

function isPositive(value: string): boolean {
    const number = getNumber(value);
    return number !== null && number > 0;
}

function isNonNegative(value: string): boolean {
    const number = getNumber(value);
    return number !== null && number >= 0;
}

function isValidDensity(density: number | null): boolean {
    return (
        density !== null &&
        Number.isFinite(density) &&
        density > 0
    );
}

function addIssue(
    ctx: z.RefinementCtx,
    path: (string | number)[],
    message: string,
) {
    ctx.addIssue({
        code: "custom",
        path,
        message,
    });
}

// Grundstruktur för receptets olika delar.

const pricingSchema = z.object({
    method: z.enum(["markup", "margin"]),
    markup: z.string(),
    margin: z.string(),
    vat: z.string(),
    customPrice: z.string(),
    customBasis: z.enum(["inclVat", "exclVat"]),
});

const waxSchema = z.object({
    id: z.string(),
    materialId: z.string().nullable(),
    ratio: z.string(),
});

const dyeSchema = z.object({
    id: z.string(),
    materialId: z.string().nullable(),
    amount: z.string(),
    unit: z.enum(["pct", "g", "ml"]),
});

const partSchema = z.object({
    id: z.string(),
    name: z.string(),
    type: z.enum(["layer", "decoration"]),
    amount: z.string(),
    unit: z.enum(["pct", "g"]),
    sourceTemplateId: z.string().nullable(),
    sourceTemplateName: z.string().nullable(),
    wax: z.array(waxSchema),
    dyes: z.array(dyeSchema),
    fragranceValue: z.string(),
    fragranceMode: z.enum(["pct", "g", "ml", "auto"]),
});

const wickSchema = z.object({
    id: z.string(),
    materialId: z.string().nullable(),
    quantity: z.string(),
});

const sizeSchema = z.object({
    id: z.string(),
    name: z.string(),
    quantity: z.string(),
    containerId: z.string().nullable(),
    fillPercentage: z.string(),
    weightPerCandle: z.string(),
    manualWeightTotalMode: z.string().nullable(),
    fragrancePercentage: z.string(),
    parts: z.array(partSchema),
    wicks: z.array(wickSchema),
    pricing: pricingSchema,
});

const recipeStructureSchema = z.object({
    calculationMode: z.enum(["perCandle", "totalMass"]),
    totalMass: z.string(),
    sizes: z.array(sizeSchema),
    hasFragrance: z.boolean(),
    fragranceMaterialId: z.string().nullable(),
});

// Material som används vid valideringen.
// Listorna hämtas från samma materialregister som formuläret använder.
export type RecipeValidationMaterials = {
    containers: (
        Pick<Material, "id"> & {
            volume: Material["container_volume"];
        }
    )[];
    dyes: Material[];
    fragrances: Material[];
    waxes: Material[];
    wicks: Material[];

    // Separat beräkningsunderlag.
    // I redigeringsläget hämtas dessa värden från receptets snapshots.
    calculationContainers?: (
        Pick<Material, "id"> & {
            volume: Material["container_volume"];
        }
    )[];
    calculationDensities?: MaterialDensities;
};

// Hämtar densiteter från materialregistret till beräkningarna.
function getMaterialDensities(
    materials: RecipeValidationMaterials,
    fragranceMaterialId: string | null,
): MaterialDensities {
    const fragrance = materials.fragrances.find(
        (material) => material.id === fragranceMaterialId,
    );

    return {
        fragrance: fragrance?.density ?? null,

        dyes: Object.fromEntries(
            materials.dyes.map((material) => [
                material.id,
                material.density,
            ]),
        ),

        waxes: Object.fromEntries(
            materials.waxes.map((material) => [
                material.id,
                material.density,
            ]),
        ),
    };
}

// Skapar validering för kompletta recept.
export function createCompleteRecipeSchema(
    materials: RecipeValidationMaterials,
) {
    return recipeStructureSchema.superRefine((recipe, ctx) => {
        // Använd snapshots för beräkningar när ett separat
        // beräkningsunderlag har skickats in.
        const calculationContainers =
            materials.calculationContainers ?? materials.containers;

        const densities =
            materials.calculationDensities ??
            getMaterialDensities(
                materials,
                recipe.fragranceMaterialId,
            );

        // Beräknade storleksvikter använder samma behållarlista
        // som den övriga beräkningen.
        const calculatedSizes = calculateSizeWeights(
            recipe,
            calculationContainers,
        );

        // Receptet måste innehålla minst en storlek.
        if (recipe.sizes.length === 0) {
            addIssue(
                ctx,
                ["sizes"],
                "Lägg till minst en ljusstorlek.",
            );
        }

        // Totalvikt används endast i läget totalMass.
        if (
            recipe.calculationMode === "totalMass" &&
            !isPositive(recipe.totalMass)
        ) {
            addIssue(
                ctx,
                ["totalMass"],
                "Ange en totalvikt som är större än 0 gram.",
            );
        }

        // Doftinställningar för hela receptet.
        const fragrance = recipe.hasFragrance
            ? materials.fragrances.find(
                (material) =>
                    material.id === recipe.fragranceMaterialId,
            )
            : undefined;

        if (recipe.hasFragrance && !fragrance) {
            addIssue(
                ctx,
                ["fragranceMaterialId"],
                "Välj en giltig doftolja.",
            );
        }

        recipe.sizes.forEach((size, sizeIndex) => {
            const sizePath = ["sizes", sizeIndex];

            // Antal ljus måste vara ett positivt heltal.
            const quantity = getNumber(size.quantity);

            if (
                quantity === null ||
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {
                addIssue(
                    ctx,
                    [...sizePath, "quantity"],
                    "Ange ett positivt heltal.",
                );
            }

            // Behållaren måste fortfarande finnas i materialregistret.
            const container = materials.containers.find(
                (material) => material.id === size.containerId,
            );

            if (!container) {
                addIssue(
                    ctx,
                    [...sizePath, "containerId"],
                    "Välj en giltig behållare.",
                );
            }

            // Volymen hämtas från beräkningsunderlaget.
            // Om snapshots används och en snapshot saknas
            // ska vi inte tyst falla tillbaka till aktuell volym.
            const calculationContainer = materials.calculationContainers
                ? materials.calculationContainers.find(
                    (material) => material.id === size.containerId,
                )
                : container;

            // Behållarens volym behövs vid automatisk fördelning
            // av totalvikten mellan ljusstorlekarna.
            const usesAutomaticWeight =
                recipe.calculationMode === "totalMass" &&
                (
                    size.manualWeightTotalMode === null ||
                    size.manualWeightTotalMode.trim() === ""
                );

            if (
                usesAutomaticWeight &&
                (!calculationContainer ||
                    calculationContainer.volume === null ||
                    !Number.isFinite(calculationContainer.volume) ||
                    calculationContainer.volume <= 0)
            ) {
                addIssue(
                    ctx,
                    [...sizePath, "containerId"],
                    "Behållaren måste ha en giltig volym för automatisk viktfördelning.",
                );
            }

            // Fyllnadsgrad behövs bara vid automatisk viktfördelning.
            if (usesAutomaticWeight) {
                const fillPercentage = getNumber(size.fillPercentage);

                if (
                    fillPercentage === null ||
                    fillPercentage <= 0 ||
                    fillPercentage > 100
                ) {
                    addIssue(
                        ctx,
                        [...sizePath, "fillPercentage"],
                        "Fyllnadsgraden måste vara större än 0 och högst 100 %.",
                    );
                }
            }

            // Vikt per ljus används endast i läget perCandle.
            if (
                recipe.calculationMode === "perCandle" &&
                !isPositive(size.weightPerCandle)
            ) {
                addIssue(
                    ctx,
                    [...sizePath, "weightPerCandle"],
                    "Ange en vikt per ljus som är större än 0 gram.",
                );
            }

            // Manuell vikt är valfri i läget totalMass.
            if (
                recipe.calculationMode === "totalMass" &&
                size.manualWeightTotalMode !== null &&
                size.manualWeightTotalMode.trim() !== "" &&
                !isPositive(size.manualWeightTotalMode)
            ) {
                addIssue(
                    ctx,
                    [...sizePath, "manualWeightTotalMode"],
                    "Den manuella vikten måste vara större än 0 gram.",
                );
            }

            // Doftprocent kontrolleras endast för doftsatta recept.
            if (recipe.hasFragrance) {
                if (!isNonNegative(size.fragrancePercentage)) {
                    addIssue(
                        ctx,
                        [...sizePath, "fragrancePercentage"],
                        "Ange en giltig doftprocent som inte är negativ.",
                    );
                }

                if (
                    fragrance &&
                    size.parts.some(
                        (part) => part.fragranceMode === "ml",
                    ) &&
                    !isValidDensity(densities.fragrance)
                ) {
                    addIssue(
                        ctx,
                        ["fragranceMaterialId"],
                        "Doftoljan måste ha en giltig densitet när mängden anges i ml.",
                    );
                }
            }

            // Varje storlek måste ha minst en del.
            if (size.parts.length === 0) {
                addIssue(
                    ctx,
                    [...sizePath, "parts"],
                    "Lägg till minst en del.",
                );
            }

            size.parts.forEach((part, partIndex) => {
                const partPath = [
                    ...sizePath,
                    "parts",
                    partIndex,
                ];

                // Delens färdiga vikt måste vara större än 0.
                if (!isPositive(part.amount)) {
                    addIssue(
                        ctx,
                        [...partPath, "amount"],
                        "Ange en mängd som är större än 0.",
                    );
                }

                // Varje del måste innehålla minst en vaxtyp.
                if (part.wax.length === 0) {
                    addIssue(
                        ctx,
                        [...partPath, "wax"],
                        "Lägg till minst en vaxtyp.",
                    );
                }

                let totalWaxRatio = 0;

                part.wax.forEach((wax, waxIndex) => {
                    const waxPath = [
                        ...partPath,
                        "wax",
                        waxIndex,
                    ];

                    const selectedWax = materials.waxes.find(
                        (material) => material.id === wax.materialId,
                    );

                    if (!selectedWax) {
                        addIssue(
                            ctx,
                            [...waxPath, "materialId"],
                            "Välj ett giltigt vax.",
                        );
                    }

                    const ratio = getNumber(wax.ratio);

                    if (ratio === null || ratio <= 0) {
                        addIssue(
                            ctx,
                            [...waxPath, "ratio"],
                            "Ange en andel som är större än 0.",
                        );
                    } else {
                        totalWaxRatio += ratio;
                    }
                });

                if (
                    part.wax.length > 0 &&
                    Math.abs(totalWaxRatio - 100) > 0.0001
                ) {
                    addIssue(
                        ctx,
                        [...partPath, "wax"],
                        "Vaxandelarna måste tillsammans bli 100 %.",
                    );
                }

                // Färgämnen måste ha material och en giltig mängd.
                part.dyes.forEach((dye, dyeIndex) => {
                    const dyePath = [
                        ...partPath,
                        "dyes",
                        dyeIndex,
                    ];

                    const selectedDye = materials.dyes.find(
                        (material) => material.id === dye.materialId,
                    );

                    if (!selectedDye) {
                        addIssue(
                            ctx,
                            [...dyePath, "materialId"],
                            "Välj ett giltigt färgämne.",
                        );
                    }

                    if (!isNonNegative(dye.amount)) {
                        addIssue(
                            ctx,
                            [...dyePath, "amount"],
                            "Mängden färgämne får inte vara negativ.",
                        );
                    }

                    if (
                        dye.unit === "ml" &&
                        selectedDye &&
                        !isValidDensity(
                            densities.dyes[selectedDye.id] ?? null,
                        )
                    ) {
                        addIssue(
                            ctx,
                            [...dyePath, "materialId"],
                            "Färgämnet måste ha en giltig densitet när mängden anges i ml.",
                        );
                    }
                });

                // Doftfördelning ignoreras helt i doftfria recept.
                if (recipe.hasFragrance) {
                    if (
                        part.fragranceMode !== "auto" &&
                        !isNonNegative(part.fragranceValue)
                    ) {
                        addIssue(
                            ctx,
                            [...partPath, "fragranceValue"],
                            "Ange en giltig mängd doft.",
                        );
                    }
                }
            });

            // Delarnas sammanlagda färdiga vikt måste motsvara
            // 100 % av ljusets vikt.
            const calculatedSize = calculatedSizes?.find(
                (item) => item.sizeId === size.id,
            );

            if (
                calculatedSize &&
                calculatedSize.finishedWeightPerCandle > 0 &&
                size.parts.length > 0
            ) {
                const calculatedParts = calculatePartFinishedWeights(
                    size.parts.map((part) => ({
                        part,
                        totalFinishedWeight:
                            calculatedSize.finishedWeightPerCandle,
                    })),
                );

                if (!calculatedParts) {
                    addIssue(
                        ctx,
                        [...sizePath, "parts"],
                        "Delarnas vikter kunde inte beräknas. Kontrollera mängderna.",
                    );
                } else {
                    const totalPercentage =
                        (
                            calculatedParts.reduce(
                                (total, part) =>
                                    total + part.finishedWeight,
                                0,
                            ) / calculatedSize.finishedWeightPerCandle
                        ) * 100;

                    if (
                        !Number.isFinite(totalPercentage) ||
                        Math.abs(totalPercentage - 100) >= 0.005
                    ) {
                        addIssue(
                            ctx,
                            [...sizePath, "parts"],
                            "Delarnas sammanlagda vikt måste motsvara 100 % av ljusets vikt.",
                        );
                    }
                }
            }

            // En vektyp per storlek, med ett positivt heltalsantal.
            const wick = size.wicks[0];

            if (!wick) {
                addIssue(
                    ctx,
                    [...sizePath, "wicks"],
                    "Välj en veke.",
                );
            } else {
                const selectedWick = materials.wicks.find(
                    (material) => material.id === wick.materialId,
                );

                if (!selectedWick) {
                    addIssue(
                        ctx,
                        [...sizePath, "wicks", 0, "materialId"],
                        "Välj en giltig vektyp.",
                    );
                }

                const wickQuantity = getNumber(wick.quantity);

                if (
                    wickQuantity === null ||
                    !Number.isInteger(wickQuantity) ||
                    wickQuantity < 1
                ) {
                    addIssue(
                        ctx,
                        [...sizePath, "wicks", 0, "quantity"],
                        "Ange ett positivt heltal för antal vekar per ljus.",
                    );
                }
            }
        });

        // Kontroll av manuella vikter mot receptets totalvikt.
        if (
            recipe.calculationMode === "totalMass" &&
            recipe.sizes.length > 0
        ) {
            const totalMass = getNumber(recipe.totalMass);

            const allQuantitiesValid = recipe.sizes.every((size) => {
                const quantity = getNumber(size.quantity);

                return (
                    quantity !== null &&
                    Number.isInteger(quantity) &&
                    quantity >= 1
                );
            });

            const allManualWeightsValid = recipe.sizes.every((size) => {
                const manualWeight = size.manualWeightTotalMode?.trim();

                return (
                    !manualWeight ||
                    isPositive(manualWeight)
                );
            });

            if (
                totalMass !== null &&
                totalMass > 0 &&
                allQuantitiesValid &&
                allManualWeightsValid
            ) {
                const manualSizes = recipe.sizes.filter(
                    (size) =>
                        size.manualWeightTotalMode !== null &&
                        size.manualWeightTotalMode.trim() !== "",
                );

                const automaticSizes = recipe.sizes.filter(
                    (size) =>
                        size.manualWeightTotalMode === null ||
                        size.manualWeightTotalMode.trim() === "",
                );

                const manualTotal = manualSizes.reduce(
                    (total, size) => {
                        const manualWeight = getNumber(
                            size.manualWeightTotalMode ?? "",
                        );
                        const quantity = getNumber(size.quantity);

                        if (manualWeight === null || quantity === null) {
                            return total;
                        }

                        return total + manualWeight * quantity;
                    },
                    0,
                );

                if (!Number.isFinite(manualTotal)) {
                    addIssue(
                        ctx,
                        ["totalMass"],
                        "De manuella vikterna är för stora för att beräknas.",
                    );
                } else {
                    if (
                        automaticSizes.length > 0 &&
                        manualTotal >= totalMass
                    ) {
                        addIssue(
                            ctx,
                            ["totalMass"],
                            "Det måste finnas totalvikt kvar att fördela automatiskt.",
                        );
                    }

                    if (
                        automaticSizes.length === 0 &&
                        Math.abs(manualTotal - totalMass) > 0.0001
                    ) {
                        addIssue(
                            ctx,
                            ["totalMass"],
                            "De manuella vikterna måste tillsammans motsvara receptets totalvikt.",
                        );
                    }
                }
            }
        }

        // Om storleksvikterna inte går att beräkna
        // kan receptet inte vara komplett.
        if (recipe.sizes.length > 0 && !calculatedSizes) {
            addIssue(
                ctx,
                ["sizes"],
                "Storleksvikterna kunde inte beräknas. Kontrollera antal, vikter och behållare.",
            );
        }

        // Kontrollera hela ingrediensberäkningen.
        // Detta fångar även fel som inte upptäcks av enskilda fältkontroller.
        if (calculatedSizes) {
            const calculatedRecipe = calculateFullRecipe(
                recipe,
                densities,
                calculationContainers,
            );

            if (!calculatedRecipe) {
                addIssue(
                    ctx,
                    ["sizes"],
                    "Ingrediensberäkningen kunde inte genomföras. Kontrollera vax, doft, färgämnen och mängder.",
                );
            } else if (recipe.hasFragrance) {
                // Kontrollera att delarnas faktiska doftmängd
                // motsvarar storlekens totala doftbehov.
                recipe.sizes.forEach((size, sizeIndex) => {
                    const calculatedSize = calculatedRecipe.sizes.find(
                        (item) => item.sizeId === size.id,
                    );

                    const distribution = calculateFragranceDistribution(
                        size.fragrancePercentage,
                        calculatedSize?.parts ?? null,
                        size.parts.length,
                    );

                    if (
                        !distribution ||
                        distribution.status === "complete"
                    ) {
                        return;
                    }

                    const differenceText =
                        distribution.difference.toLocaleString(
                            "sv-SE",
                            {
                                minimumFractionDigits: 1,
                                maximumFractionDigits: 1,
                            },
                        );

                    const errorText =
                        distribution.status === "under"
                            ? `${differenceText} g kvar att fördela`
                            : `${differenceText} g för mycket`;

                    addIssue(
                        ctx,
                        [
                            "sizes",
                            sizeIndex,
                            "fragrancePercentage",
                        ],
                        `${size.name}: doftfördelningen går inte ihop (${errorText}).`,
                    );
                });
            }
        }
    });
}
