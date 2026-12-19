import type {
    CalculatedCandleSizeIngredients,
    CalculatedIngredientSummary,
} from "./calculateCandleSizeIngredients"
import type { CalculatedPartWeight } from "./calculatePartWaxWeights"
import type {
    CandlePart,
    CandleSize,
} from "../../types/recipe.types"

export type CostStatus = "complete" | "incomplete"

export interface MaterialCostSource {
    material_id: string
    name: string
    type: string
    price_per_unit: number | null
    purchase_price: number | null
    purchase_quantity: number | null
    purchase_unit: string | null
    density: number | null
}

export interface MaterialCost {
    materialId: string
    materialName: string
    materialType: string
    amountPerCandle: number | null
    amountTotal: number | null
    unit: "g" | "ml" | "pcs"
    costPerCandle: number | null
    costTotal: number | null
    status: CostStatus
    missingReason: string | null
}

export interface PartCost {
    partId: string
    partName: string
    costPerCandle: number | null
    costTotal: number | null
    status: CostStatus
    materials: MaterialCost[]
}

export interface SizeCost {
    sizeId: string
    quantity: number
    materials: MaterialCost[]
    parts: PartCost[]
    costPerCandle: number | null
    costTotal: number | null
    knownCostPerCandle: number
    knownCostTotal: number
    status: CostStatus
}

export interface RecipeCost {
    sizes: SizeCost[]
    materials: MaterialCost[]
    costTotal: number | null
    knownCostTotal: number
    status: CostStatus
}

interface MaterialUsage {
    materialId: string | null
    gramsPerCandle: number | null
    volumePerCandle: number | null
    quantityPerCandle?: number | null
}

interface CostCalculation {
    costPerCandle: number | null
    costTotal: number | null
    knownCostPerCandle: number
    knownCostTotal: number
    status: CostStatus
    material: MaterialCost
}

function isValidPositiveNumber(
    value: number | null | undefined,
): value is number {
    return (
        value !== null &&
        value !== undefined &&
        Number.isFinite(value) &&
        value > 0
    )
}

function isValidNonNegativeNumber(
    value: number | null | undefined,
): value is number {
    return (
        value !== null &&
        value !== undefined &&
        Number.isFinite(value) &&
        value >= 0
    )
}

function getPricePerUnit(
    material: MaterialCostSource,
): number | null {
    if (isValidNonNegativeNumber(material.price_per_unit)) {
        return material.price_per_unit
    }

    if (
        isValidNonNegativeNumber(material.purchase_price) &&
        isValidPositiveNumber(material.purchase_quantity)
    ) {
        return (
            material.purchase_price /
            material.purchase_quantity
        )
    }

    return null
}

function getUsageAmount(
    usage: MaterialUsage,
    material: MaterialCostSource,
): {
    amount: number | null
    unit: "g" | "ml" | "pcs"
    reason: string | null
} {
    if (material.purchase_unit === "pcs") {
        const amount = usage.quantityPerCandle

        if (!isValidNonNegativeNumber(amount)) {
            return {
                amount: null,
                unit: "pcs",
                reason: "Mängden kan inte beräknas.",
            }
        }

        return {
            amount,
            unit: "pcs",
            reason: null,
        }
    }

    if (material.purchase_unit === "ml") {
        if (isValidNonNegativeNumber(usage.volumePerCandle)) {
            return {
                amount: usage.volumePerCandle,
                unit: "ml",
                reason: null,
            }
        }

        if (
            isValidNonNegativeNumber(usage.gramsPerCandle) &&
            isValidPositiveNumber(material.density)
        ) {
            return {
                amount:
                    usage.gramsPerCandle /
                    material.density,
                unit: "ml",
                reason: null,
            }
        }

        return {
            amount: null,
            unit: "ml",
            reason: "Volym eller densitet saknas.",
        }
    }

    if (material.purchase_unit === "g") {
        const amount = usage.gramsPerCandle

        if (!isValidNonNegativeNumber(amount)) {
            return {
                amount: null,
                unit: "g",
                reason: "Vikten kan inte beräknas.",
            }
        }

        return {
            amount,
            unit: "g",
            reason: null,
        }
    }

    return {
        amount: null,
        unit: "g",
        reason: "Materialets inköpsenhet är ogiltig.",
    }
}

function createMissingCost(
    materialName: string,
    materialType: string,
    reason: string,
): CostCalculation {
    const material: MaterialCost = {
        materialId: "",
        materialName,
        materialType,
        amountPerCandle: null,
        amountTotal: null,
        unit: "g",
        costPerCandle: null,
        costTotal: null,
        status: "incomplete",
        missingReason: reason,
    }

    return {
        costPerCandle: null,
        costTotal: null,
        knownCostPerCandle: 0,
        knownCostTotal: 0,
        status: "incomplete",
        material,
    }
}

function calculateMaterialCost(
    usage: MaterialUsage,
    material: MaterialCostSource | undefined,
    quantity: number,
): CostCalculation {
    if (!usage.materialId || !material) {
        return createMissingCost(
            "Material saknas",
            "unknown",
            "Materialuppgifter saknas.",
        )
    }

    const usageAmount = getUsageAmount(usage, material)
    const pricePerUnit = getPricePerUnit(material)

    const amountPerCandle = usageAmount.amount
    const amountTotal =
        amountPerCandle === null
            ? null
            : amountPerCandle * quantity

    const costPerCandle =
        amountPerCandle !== null && pricePerUnit !== null
            ? amountPerCandle * pricePerUnit
            : null

    const costTotal =
        amountTotal !== null && pricePerUnit !== null
            ? amountTotal * pricePerUnit
            : null

    const missingReason =
        usageAmount.reason ??
        (pricePerUnit === null
            ? "Inköpspris saknas."
            : null)

    const status: CostStatus = missingReason
        ? "incomplete"
        : "complete"

    const knownCostPerCandle = costPerCandle ?? 0
    const knownCostTotal = costTotal ?? 0

    return {
        costPerCandle,
        costTotal,
        knownCostPerCandle,
        knownCostTotal,
        status,
        material: {
            materialId: material.material_id,
            materialName: material.name,
            materialType: material.type,
            amountPerCandle,
            amountTotal,
            unit: usageAmount.unit,
            costPerCandle,
            costTotal,
            status,
            missingReason,
        },
    }
}

function createIngredientUsage(
    summary: CalculatedIngredientSummary,
): MaterialUsage {
    return {
        materialId: summary.materialId,
        gramsPerCandle: summary.amountPerCandle,
        volumePerCandle: summary.volumePerCandle,
    }
}

function createPartCosts(
    part: CandlePart,
    calculatedPart: CalculatedPartWeight,
    fragranceMaterialId: string | null,
    materialsById: Map<string, MaterialCostSource>,
    quantity: number,
): PartCost {
    const usages: MaterialUsage[] = [
        ...calculatedPart.waxAmounts.map((wax) => ({
            materialId: wax.materialId,
            gramsPerCandle: wax.amount,
            volumePerCandle: wax.volume,
        })),
        ...calculatedPart.dyeAmounts.map((dye) => ({
            materialId: dye.materialId,
            gramsPerCandle: dye.weight,
            volumePerCandle: dye.volume,
        })),
    ]

    if (calculatedPart.fragranceWeight > 0) {
        usages.push({
            materialId: fragranceMaterialId,
            gramsPerCandle: calculatedPart.fragranceWeight,
            volumePerCandle: calculatedPart.fragranceVolume,
        })
    }

    const costs = usages.map((usage) =>
        calculateMaterialCost(
            usage,
            usage.materialId
                ? materialsById.get(usage.materialId)
                : undefined,
            quantity,
        ),
    )

    const complete = costs.every(
        (cost) => cost.status === "complete",
    )

    const knownCostPerCandle = costs.reduce(
        (total, cost) => total + cost.knownCostPerCandle,
        0,
    )

    const knownCostTotal = costs.reduce(
        (total, cost) => total + cost.knownCostTotal,
        0,
    )

    return {
        partId: part.id,
        partName: part.name,
        costPerCandle: complete
            ? knownCostPerCandle
            : null,
        costTotal: complete
            ? knownCostTotal
            : null,
        status: complete ? "complete" : "incomplete",
        materials: costs.map((cost) => cost.material),
    }
}

function createSizeCosts(
    size: CandleSize,
    calculatedSize: CalculatedCandleSizeIngredients,
    partsById: Map<string, CandlePart>,
    materialsById: Map<string, MaterialCostSource>,
    fragranceMaterialId: string | null,
): SizeCost {
    const partCosts = calculatedSize.parts.map(
        (calculatedPart) => {
            const part = partsById.get(calculatedPart.partId)

            if (!part) {
                return {
                    partId: calculatedPart.partId,
                    partName: "Okänd del",
                    costPerCandle: null,
                    costTotal: null,
                    status: "incomplete" as const,
                    materials: [],
                }
            }

            return createPartCosts(
                part,
                calculatedPart,
                fragranceMaterialId,
                materialsById,
                calculatedSize.quantity,
            )
        },
    )

    const materialUsages: MaterialUsage[] = [
        ...calculatedSize.wax.map(createIngredientUsage),
        ...(calculatedSize.fragrance
            ? [createIngredientUsage(calculatedSize.fragrance)]
            : []),
        ...calculatedSize.dyes.map(createIngredientUsage),
    ]

    const ingredientCosts = materialUsages.map((usage) =>
        calculateMaterialCost(
            usage,
            usage.materialId
                ? materialsById.get(usage.materialId)
                : undefined,
            calculatedSize.quantity,
        ),
    )

    const wickCosts = size.wicks.map((wick) =>
        calculateMaterialCost(
            {
                materialId: wick.materialId,
                gramsPerCandle: null,
                volumePerCandle: null,
                quantityPerCandle:
                    wick.quantity.trim() === ""
                        ? null
                        : Number(wick.quantity),
            },
            wick.materialId
                ? materialsById.get(wick.materialId)
                : undefined,
            calculatedSize.quantity,
        ),
    )

    const containerCosts = size.containerId
        ? [
            calculateMaterialCost(
                {
                    materialId: size.containerId,
                    gramsPerCandle: null,
                    volumePerCandle: null,
                    quantityPerCandle: 1,
                },
                materialsById.get(size.containerId),
                calculatedSize.quantity,
            ),
        ]
        : []

    const allCosts = [
        ...ingredientCosts,
        ...wickCosts,
        ...containerCosts,
    ]

    const complete =
        allCosts.every((cost) => cost.status === "complete") &&
        partCosts.every((part) => part.status === "complete")

    const knownCostPerCandle = allCosts.reduce(
        (total, cost) => total + cost.knownCostPerCandle,
        0,
    )

    const knownCostTotal = allCosts.reduce(
        (total, cost) => total + cost.knownCostTotal,
        0,
    )

    return {
        sizeId: size.id,
        quantity: calculatedSize.quantity,
        materials: allCosts.map((cost) => cost.material),
        parts: partCosts,
        costPerCandle: complete
            ? knownCostPerCandle
            : null,
        costTotal: complete
            ? knownCostTotal
            : null,
        knownCostPerCandle,
        knownCostTotal,
        status: complete ? "complete" : "incomplete",
    }
}

export function calculateCosts(
    sizes: CandleSize[],
    calculatedSizes: CalculatedCandleSizeIngredients[],
    materialSources: MaterialCostSource[],
    fragranceMaterialId: string | null,
): RecipeCost | null {
    if (sizes.length === 0 || calculatedSizes.length !== sizes.length) {
        return null
    }

    const materialsById = new Map(
        materialSources.map((material) => [
            material.material_id,
            material,
        ]),
    )

    const calculatedSizesById = new Map(
        calculatedSizes.map((size) => [
            size.sizeId,
            size,
        ]),
    )

    const sizeCosts = sizes.map((size) => {
        const calculatedSize = calculatedSizesById.get(size.id)

        if (!calculatedSize) return null

        const partsById = new Map(
            size.parts.map((part) => [part.id, part]),
        )

        return createSizeCosts(
            size,
            calculatedSize,
            partsById,
            materialsById,
            fragranceMaterialId,
        )
    })

    if (sizeCosts.some((cost) => cost === null)) {
        return null
    }

    const validSizeCosts = sizeCosts.filter(
        (cost): cost is SizeCost => cost !== null,
    )

    const materialTotals = new Map<string, MaterialCost>()

    for (const sizeCost of validSizeCosts) {
        for (const material of sizeCost.materials) {
            if (!material.materialId) continue

            const existing = materialTotals.get(material.materialId)

            if (!existing) {
                materialTotals.set(material.materialId, {
                    ...material,
                })
                continue
            }

            existing.amountPerCandle = null
            existing.amountTotal =
                existing.amountTotal === null ||
                    material.amountTotal === null
                    ? null
                    : existing.amountTotal + material.amountTotal

            existing.costPerCandle = null
            existing.costTotal =
                existing.costTotal === null ||
                    material.costTotal === null
                    ? null
                    : existing.costTotal + material.costTotal

            if (material.status === "incomplete") {
                existing.status = "incomplete"
                existing.missingReason =
                    existing.missingReason ??
                    material.missingReason
            }
        }
    }

    const complete = validSizeCosts.every(
        (sizeCost) => sizeCost.status === "complete",
    )

    const knownCostTotal = validSizeCosts.reduce(
        (total, sizeCost) => total + sizeCost.knownCostTotal,
        0,
    )

    return {
        sizes: validSizeCosts,
        materials: Array.from(materialTotals.values()),
        costTotal: complete ? knownCostTotal : null,
        knownCostTotal,
        status: complete ? "complete" : "incomplete",
    }
}
