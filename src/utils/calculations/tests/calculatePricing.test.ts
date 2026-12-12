import { describe, expect, it } from "vitest"
import type { CandlePricing } from "../../../types/recipe.types"
import type { SizeCost } from "../calculateCosts"
import { calculatePricing } from "../calculatePricing"

function createPricing(
    overrides: Partial<CandlePricing> = {},
): CandlePricing {
    return {
        method: "markup",
        markup: "50",
        margin: "30",
        vat: "25",
        customPrice: "",
        customBasis: "inclVat",
        ...overrides,
    }
}

function createSizeCost(
    overrides: Partial<SizeCost> = {},
): SizeCost {
    return {
        sizeId: "size-1",
        quantity: 2,
        materials: [],
        parts: [],
        costPerCandle: 40,
        costTotal: 80,
        knownCostPerCandle: 40,
        knownCostTotal: 80,
        status: "complete",
        ...overrides,
    }
}

describe("calculatePricing", () => {
    it("beräknar rekommenderat pris med påslag", () => {
        const result = calculatePricing(
            createPricing({ markup: "50" }),
            createSizeCost(),
        )

        expect(result.status).toBe("complete")
        expect(result.recommendedPriceExclVat).toBe(60)
        expect(result.recommendedPriceInclVat).toBe(75)
    })

    it("beräknar rekommenderat pris med marginal", () => {
        const result = calculatePricing(
            createPricing({
                method: "margin",
                margin: "30",
            }),
            createSizeCost(),
        )

        expect(result.recommendedPriceExclVat).toBeCloseTo(
            40 / 0.7,
        )
        expect(result.recommendedPriceInclVat).toBeCloseTo(
            (40 / 0.7) * 1.25,
        )
    })

    it("beräknar belopp och procent kvar efter materialkostnad", () => {
        const result = calculatePricing(
            createPricing(),
            createSizeCost(),
        )

        expect(result.sellingPriceExclVat).toBe(60)
        expect(result.remainingAmount).toBe(20)
        expect(result.remainingPercentage).toBeCloseTo(
            33.3333333333,
        )
    })

    it("räknar fram pris exklusive moms från manuellt pris inklusive moms", () => {
        const result = calculatePricing(
            createPricing({
                customPrice: "125",
                customBasis: "inclVat",
            }),
            createSizeCost(),
        )

        expect(result.usesCustomPrice).toBe(true)
        expect(result.sellingPriceInclVat).toBe(125)
        expect(result.sellingPriceExclVat).toBe(100)
        expect(result.recommendedPriceExclVat).toBe(60)
    })

    it("räknar fram pris inklusive moms från manuellt pris exklusive moms", () => {
        const result = calculatePricing(
            createPricing({
                customPrice: "100",
                customBasis: "exclVat",
            }),
            createSizeCost(),
        )

        expect(result.sellingPriceExclVat).toBe(100)
        expect(result.sellingPriceInclVat).toBe(125)
    })

    it("använder aktuell moms för manuellt pris", () => {
        const result = calculatePricing(
            createPricing({
                customPrice: "100",
                customBasis: "exclVat",
                vat: "12",
            }),
            createSizeCost(),
        )

        expect(result.sellingPriceExclVat).toBe(100)
        expect(result.sellingPriceInclVat).toBeCloseTo(112)
    })

    it("markerar resultatet som ofullständigt när materialkostnaden är ofullständig", () => {
        const result = calculatePricing(
            createPricing({
                customPrice: "125",
                customBasis: "inclVat",
            }),
            createSizeCost({
                costPerCandle: null,
                costTotal: null,
                knownCostPerCandle: 30,
                knownCostTotal: 60,
                status: "incomplete",
            }),
        )

        expect(result.status).toBe("incomplete")
        expect(result.costPerCandle).toBeNull()
        expect(result.recommendedPriceExclVat).toBeNull()
        expect(result.remainingAmount).toBeNull()
        expect(result.remainingPercentage).toBeNull()

        expect(result.knownRemainingAmount).toBe(70)
        expect(result.knownRemainingPercentage).toBe(70)
        expect(result.remainingIsUpperBound).toBe(true)
    })

    it("markerar ogiltigt påslag som invalid", () => {
        const result = calculatePricing(
            createPricing({ markup: "-1" }),
            createSizeCost(),
        )

        expect(result.status).toBe("invalid")
        expect(result.error).not.toBeNull()
    })

    it("markerar marginal på 100 procent som invalid", () => {
        const result = calculatePricing(
            createPricing({
                method: "margin",
                margin: "100",
            }),
            createSizeCost(),
        )

        expect(result.status).toBe("invalid")
    })

    it("markerar negativ moms som invalid", () => {
        const result = calculatePricing(
            createPricing({ vat: "-1" }),
            createSizeCost(),
        )

        expect(result.status).toBe("invalid")
    })

    it("markerar noll eller negativt manuellt pris som invalid", () => {
        const zeroPrice = calculatePricing(
            createPricing({ customPrice: "0" }),
            createSizeCost(),
        )

        const negativePrice = calculatePricing(
            createPricing({ customPrice: "-10" }),
            createSizeCost(),
        )

        expect(zeroPrice.status).toBe("invalid")
        expect(negativePrice.status).toBe("invalid")
    })

    it("tillåter noll i påslag och moms", () => {
        const result = calculatePricing(
            createPricing({
                markup: "0",
                vat: "0",
            }),
            createSizeCost(),
        )

        expect(result.status).toBe("complete")
        expect(result.recommendedPriceExclVat).toBe(40)
        expect(result.recommendedPriceInclVat).toBe(40)
    })

    it("hanterar decimaler med svenskt kommatecken", () => {
        const result = calculatePricing(
            createPricing({
                markup: "12,5",
                vat: "25",
            }),
            createSizeCost(),
        )

        expect(result.recommendedPriceExclVat).toBe(45)
        expect(result.recommendedPriceInclVat).toBe(56.25)
    })
})