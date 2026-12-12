
import { describe, expect, it } from "vitest"
import type {
    CandlePart,
    CandleSize,
    RecipeMaterialSnapshot,
} from "../../../types/recipe.types"
import {
    calculateCosts,
} from "../calculateCosts"
import type {
    CalculatedCandleSizeIngredients,
} from "../calculateCandleSizeIngredients"

function createMaterial(
    overrides: Partial<RecipeMaterialSnapshot> = {},
): RecipeMaterialSnapshot {
    return {
        recipe_id: 1,
        material_id: "wax-1",
        name: "Sojavax",
        type: "wax",
        price_per_unit: 0.02,
        purchase_price: 20,
        purchase_quantity: 1000,
        purchase_unit: "g",
        density: null,
        container_volume: null,
        ...overrides,
    } as RecipeMaterialSnapshot
}

function createPart(
    overrides: Partial<CandlePart> = {},
): CandlePart {
    return {
        id: "part-1",
        name: "Helt ljus",
        type: "layer",
        amount: "100",
        unit: "g",
        sourceTemplateId: null,
        sourceTemplateName: null,
        wax: [],
        dyes: [],
        fragranceValue: "",
        fragranceMode: "auto",
        ...overrides,
    }
}

function createSize(
    overrides: Partial<CandleSize> = {},
): CandleSize {
    return {
        id: "size-1",
        name: "Litet ljus",
        quantity: "2",
        containerId: null,
        fillPercentage: "100",
        weightPerCandle: "100",
        manualWeightTotalMode: null,
        fragrancePercentage: "0",
        parts: [createPart()],
        wicks: [],
        pricing: {
            method: "markup",
            markup: "50",
            margin: "30",
            vat: "25",
            customPrice: "",
            customBasis: "inclVat",
        },
        ...overrides,
    } as CandleSize
}

function createCalculatedSize(
    overrides: Partial<CalculatedCandleSizeIngredients> = {},
): CalculatedCandleSizeIngredients {
    return {
        sizeId: "size-1",
        quantity: 2,
        finishedWeightPerCandle: 100,
        finishedWeightTotal: 200,
        parts: [],
        wax: [],
        fragrance: null,
        dyes: [],
        ...overrides,
    } as CalculatedCandleSizeIngredients
}

function createSummary(
    materialId: string,
    amountPerCandle: number | null,
    volumePerCandle: number | null = null,
) {
    return {
        materialId,
        amountPerCandle,
        amountTotal:
            amountPerCandle === null
                ? null
                : amountPerCandle * 2,
        volumePerCandle,
        volumeTotal:
            volumePerCandle === null
                ? null
                : volumePerCandle * 2,
    }
}

describe("calculateCosts", () => {
    it("beräknar kostnad för material som köps i gram", () => {
        const result = calculateCosts(
            [createSize()],
            [
                createCalculatedSize({
                    wax: [createSummary("wax-1", 100)],
                }),
            ],
            [createMaterial()],
            null,
        )

        expect(result).not.toBeNull()
        expect(result?.status).toBe("complete")
        expect(result?.sizes[0].costPerCandle).toBeCloseTo(2)
        expect(result?.sizes[0].costTotal).toBeCloseTo(4)
        expect(result?.costTotal).toBeCloseTo(4)
    })

    it("beräknar kostnad för material som köps i ml", () => {
        const result = calculateCosts(
            [createSize()],
            [
                createCalculatedSize({
                    fragrance: {
                        ...createSummary("fragrance-1", 10, 10),
                    },
                }),
            ],
            [
                createMaterial({
                    material_id: "fragrance-1",
                    name: "Doftolja",
                    type: "fragrance",
                    purchase_unit: "ml",
                    price_per_unit: 0.1,
                    density: 1,
                }),
            ],
            "fragrance-1",
        )

        expect(result).not.toBeNull()
        expect(result?.status).toBe("complete")
        expect(result?.sizes[0].costPerCandle).toBeCloseTo(1)
        expect(result?.sizes[0].costTotal).toBeCloseTo(2)
    })

    it("markerar kostnaden som ofullständig när ml-mängd och densitet saknas", () => {
        const result = calculateCosts(
            [createSize()],
            [
                createCalculatedSize({
                    fragrance: {
                        ...createSummary("fragrance-1", 10, null),
                    },
                }),
            ],
            [
                createMaterial({
                    material_id: "fragrance-1",
                    name: "Doftolja",
                    type: "fragrance",
                    purchase_unit: "ml",
                    price_per_unit: 0.1,
                    density: null,
                }),
            ],
            "fragrance-1",
        )

        expect(result).not.toBeNull()
        expect(result?.status).toBe("incomplete")
        expect(result?.costTotal).toBeNull()
        expect(result?.knownCostTotal).toBe(0)
        expect(result?.sizes[0].materials[0].missingReason)
            .toBe("Volym eller densitet saknas.")
    })

    it("visar kända kostnader som minimum när ett material saknar pris", () => {
        const result = calculateCosts(
            [createSize()],
            [
                createCalculatedSize({
                    wax: [
                        createSummary("wax-1", 100),
                        createSummary("wax-2", 50),
                    ],
                }),
            ],
            [
                createMaterial({
                    material_id: "wax-1",
                    price_per_unit: 0.02,
                }),
                createMaterial({
                    material_id: "wax-2",
                    price_per_unit: null,
                    purchase_price: null,
                    purchase_quantity: null,
                    name: "Paraffin",
                }),
            ],
            null,
        )

        expect(result).not.toBeNull()
        expect(result?.status).toBe("incomplete")
        expect(result?.costTotal).toBeNull()
        expect(result?.knownCostTotal).toBeCloseTo(4)
    })

    it("räknar inte delkostnader en gång till i storlekens totalkostnad", () => {
        const part = createPart({
            wax: [
                {
                    id: "wax-part-1",
                    materialId: "wax-1",
                    ratio: "100",
                },
            ],
        })

        const size = createSize({
            parts: [part],
        })

        const result = calculateCosts(
            [size],
            [
                createCalculatedSize({
                    parts: [
                        {
                            partId: "part-1",
                            finishedWeight: 100,
                            waxWeight: 100,
                            waxAmounts: [
                                {
                                    id: "wax-part-1",
                                    materialId: "wax-1",
                                    ratio: 100,
                                    amount: 100,
                                    volume: null,
                                },
                            ],
                            fragranceWeight: 0,
                            fragranceVolume: null,
                            dyeWeight: 0,
                            dyeAmounts: [],
                        },
                    ],
                    wax: [createSummary("wax-1", 100)],
                }),
            ],
            [createMaterial()],
            null,
        )

        expect(result).not.toBeNull()
        expect(result?.sizes[0].parts[0].costPerCandle)
            .toBeCloseTo(2)

        // Delkostnaden ingår redan i ingredienskostnaden.
        expect(result?.sizes[0].costPerCandle).toBeCloseTo(2)
        expect(result?.sizes[0].costTotal).toBeCloseTo(4)
        expect(result?.costTotal).toBeCloseTo(4)
    })

    it("summerar samma material korrekt över flera ljusstorlekar", () => {
        const firstSize = createSize({
            id: "size-1",
            quantity: "2",
        })

        const secondSize = createSize({
            id: "size-2",
            name: "Stort ljus",
            quantity: "3",
        })

        const result = calculateCosts(
            [firstSize, secondSize],
            [
                createCalculatedSize({
                    sizeId: "size-1",
                    quantity: 2,
                    wax: [createSummary("wax-1", 100)],
                }),
                createCalculatedSize({
                    sizeId: "size-2",
                    quantity: 3,
                    wax: [
                        {
                            materialId: "wax-1",
                            amountPerCandle: 200,
                            amountTotal: 600,
                            volumePerCandle: null,
                            volumeTotal: null,
                        },
                    ],
                }),
            ],
            [createMaterial()],
            null,
        )

        expect(result).not.toBeNull()
        expect(result?.status).toBe("complete")
        expect(result?.costTotal).toBeCloseTo(16)
        expect(result?.materials).toHaveLength(1)
        expect(result?.materials[0].amountTotal).toBeCloseTo(800)
        expect(result?.materials[0].costTotal).toBeCloseTo(16)
    })

    it("returnerar null när en storlek saknar beräkningsresultat", () => {
        const result = calculateCosts(
            [createSize()],
            [],
            [createMaterial()],
            null,
        )

        expect(result).toBeNull()
    })
})
