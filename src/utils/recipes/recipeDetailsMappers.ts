import type { CandlePart, CandleSize, SizesRecipe } from "../../types/recipe.types";
import type { RecipeDetailsData } from "../../types/recipe-details.types";
import { getRecipeWithDetails } from "../../services/recipe.service";

type RecipeWithDetails = NonNullable<
    Awaited<ReturnType<typeof getRecipeWithDetails>>
>;

export function toNumberString(
    value: number | string | null | undefined,
): string {
    if (value === null || value === undefined || value === "") {
        return "";
    }

    const number = Number(value);

    return Number.isFinite(number) ? String(number) : "";
}

export function getDensity(
    materialId: string | null,
    currentDensity: number | null,
    snapshots: {
        material_id: string;
        density: number | null;
    }[],
): number | null {
    if (!materialId) return null;

    const snapshot = snapshots.find(
        (item) => item.material_id === materialId,
    );

    return snapshot ? snapshot.density : currentDensity;
}

export function mapRecipeToCalculationInput(
    data: RecipeWithDetails,
): SizesRecipe {
    const sizes: CandleSize[] = data.recipe_sizes.map((size) => {
        const parts: CandlePart[] = size.recipe_parts.map((part) => ({
            id: part.id,
            name: part.name,
            type: part.type === "decoration" ? "decoration" : "layer",
            amount: toNumberString(part.amount),
            unit:
                part.amount_unit === "pct" || part.amount_unit === "g"
                    ? part.amount_unit
                    : "g",
            sourceTemplateId: part.template_id,
            sourceTemplateName: part.template_name,
            fragranceValue: toNumberString(part.fragrance_value),
            fragranceMode:
                part.fragrance_mode === "pct" ||
                    part.fragrance_mode === "g" ||
                    part.fragrance_mode === "ml" ||
                    part.fragrance_mode === "auto"
                    ? part.fragrance_mode
                    : "auto",
            wax: part.recipe_part_waxes.map((wax) => ({
                id: wax.id,
                materialId: wax.wax_material_id,
                ratio: toNumberString(wax.percentage),
            })),
            dyes: part.recipe_part_dyes.map((dye) => ({
                id: dye.id,
                materialId: dye.dye_material_id,
                amount: toNumberString(dye.amount),
                unit:
                    dye.amount_unit === "pct" ||
                        dye.amount_unit === "g" ||
                        dye.amount_unit === "ml"
                        ? dye.amount_unit
                        : "g",
            })),
        }));

        const wicks = size.recipe_size_materials
            .filter((item) => item.material?.type === "wick")
            .map((item) => ({
                id: item.id,
                materialId: item.material_id,
                quantity: toNumberString(item.quantity),
            }));

        return {
            id: size.id,
            name: size.name,
            quantity: toNumberString(size.quantity),
            containerId: size.container_id,
            fillPercentage: toNumberString(size.fill_percentage),
            weightPerCandle: toNumberString(size.weight_per_candle),
            manualWeightTotalMode:
                size.manual_weight_total_mode === null
                    ? null
                    : String(size.manual_weight_total_mode),
            fragrancePercentage: toNumberString(size.fragrance_percentage),
            parts,
            wicks,
            pricing: {
                method:
                    size.pricing_method === "margin" ? "margin" : "markup",
                markup: toNumberString(size.markup),
                margin: toNumberString(size.margin),
                vat: toNumberString(size.vat),
                customPrice: toNumberString(size.custom_price),
                customBasis:
                    size.custom_basis === "exclVat" ? "exclVat" : "inclVat",
            },
        };
    });

    return {
        calculationMode:
            data.calculation_mode === "totalMass" ? "totalMass" : "perCandle",
        totalMass: toNumberString(data.total_mass),
        sizes,
        hasFragrance: data.has_fragrance,
        fragranceMaterialId: data.fragrance_material_id,
    };
}

export function mapRecipeToDetailsData(
    data: RecipeWithDetails,
    currentFragrance?: { name: string } | null,
): RecipeDetailsData {
    const fragranceSnapshot = data.recipe_material_snapshots.find(
        (snapshot) =>
            snapshot.material_id === data.fragrance_material_id,
    );

    const latestSnapshot = [...data.recipe_material_snapshots].sort(
        (a, b) => b.created_at.localeCompare(a.created_at),
    )[0];

    const candleCount = data.recipe_sizes.reduce(
        (total, size) => total + (size.quantity ?? 0),
        0,
    );

    return {
        id: String(data.id),
        name: data.name,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        candleCount,
        fragranceName: data.has_fragrance
            ? fragranceSnapshot?.name ?? currentFragrance?.name ?? ""
            : "",
        fragranceAmount: null,
        notes: data.notes ?? "",
        materialPricesSavedAt:
            latestSnapshot?.created_at ?? data.updated_at,
    };
}
