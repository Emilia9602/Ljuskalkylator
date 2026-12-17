import { describe, expect, it } from "vitest";
import type {
    CandlePricing,
} from "../../../types/recipe.types";
import type {
    MaterialCost,
    SizeCost,
} from "../calculateCosts";
import { calculatePricing } from "../calculatePricing";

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
    };
}

function createMaterialCost(
    overrides: Partial<MaterialCost> = {},
): MaterialCost {
    return {
        materialId: "wax-1",
        materialName: "Sojavax",
        materialType: "wax",
        amountPerCandle: 50,
        amountTotal: 50,
        unit: "g",
        costPerCandle: 40,
        costTotal: 40,
        status: "complete",
        missingReason: null,
        ...overrides,
    };
}

function createCompleteSizeCost(
    overrides: Partial<SizeCost> = {},
): SizeCost {
    return {
        sizeId: "size-1",
        quantity: 1,
        materials: [],
        parts: [],
        costPerCandle: 100,
        costTotal: 100,
        knownCostPerCandle: 100,
        knownCostTotal: 100,
        status: "complete",
        ...overrides,
    };
}

function createIncompleteSizeCost(): SizeCost {
    return {
        sizeId: "size-1",
        quantity: 1,
        materials: [
            createMaterialCost(),
            createMaterialCost({
                materialId: "fragrance-1",
                materialName: "Doftolja",
                materialType: "fragrance",
                costPerCandle: null,
                costTotal: null,
                status: "incomplete",
                missingReason: "Saknar pris",
            }),
        ],
        parts: [],
        costPerCandle: null,
        costTotal: null,
        knownCostPerCandle: 40,
        knownCostTotal: 40,
        status: "incomplete",
    };
}

describe("calculatePricing", () => {
    describe("Rekommenderat försäljningspris", () => {
        it("beräknar rekommenderat pris med påslag", () => {
            const result = calculatePricing(
                createPricing(),
                createCompleteSizeCost(),
            );

            expect(result.recommendedPriceExclVat).toBe(150);
            expect(result.recommendedPriceInclVat).toBe(187.5);
            expect(result.status).toBe("complete");
        });

        it("beräknar rekommenderat pris med marginal", () => {
            const result = calculatePricing(
                createPricing({
                    method: "margin",
                    margin: "25",
                }),
                createCompleteSizeCost(),
            );

            expect(result.recommendedPriceExclVat).toBeCloseTo(
                133.333333,
            );
            expect(result.recommendedPriceInclVat).toBeCloseTo(
                166.666667,
            );
        });

        it("tillåter noll procent påslag", () => {
            const result = calculatePricing(
                createPricing({ markup: "0" }),
                createCompleteSizeCost(),
            );

            expect(result.recommendedPriceExclVat).toBe(100);
        });

        it("tolkar decimalkomma korrekt", () => {
            const result = calculatePricing(
                createPricing({ markup: "12,5" }),
                createCompleteSizeCost(),
            );

            expect(result.recommendedPriceExclVat).toBe(112.5);
        });
    });

    describe("Manuellt försäljningspris", () => {
        it("använder manuellt pris inklusive moms", () => {
            const result = calculatePricing(
                createPricing({
                    customPrice: "250",
                    customBasis: "inclVat",
                }),
                createCompleteSizeCost(),
            );

            expect(result.usesCustomPrice).toBe(true);
            expect(result.sellingPriceInclVat).toBe(250);
            expect(result.sellingPriceExclVat).toBe(200);

            expect(result.recommendedPriceExclVat).toBe(150);
        });

        it("använder manuellt pris exklusive moms", () => {
            const result = calculatePricing(
                createPricing({
                    customPrice: "200",
                    customBasis: "exclVat",
                }),
                createCompleteSizeCost(),
            );

            expect(result.usesCustomPrice).toBe(true);
            expect(result.sellingPriceExclVat).toBe(200);
            expect(result.sellingPriceInclVat).toBe(250);
        });

        it("använder rekommenderat pris när manuellt pris saknas", () => {
            const result = calculatePricing(
                createPricing({ customPrice: "" }),
                createCompleteSizeCost(),
            );

            expect(result.usesCustomPrice).toBe(false);
            expect(result.sellingPriceExclVat).toBe(150);
        });

        it("markerar noll som ogiltigt manuellt pris", () => {
            const result = calculatePricing(
                createPricing({ customPrice: "0" }),
                createCompleteSizeCost(),
            );

            expect(result.status).toBe("invalid");
            expect(result.error).toBe(
                "Det manuella försäljningspriset måste vara större än 0.",
            );
            expect(result.usesCustomPrice).toBe(false);
        });

        it("markerar negativt manuellt pris som ogiltigt", () => {
            const result = calculatePricing(
                createPricing({ customPrice: "-10" }),
                createCompleteSizeCost(),
            );

            expect(result.status).toBe("invalid");
            expect(result.usesCustomPrice).toBe(false);
        });
    });

    describe("Moms", () => {
        it("beräknar pris inklusive moms korrekt", () => {
            const result = calculatePricing(
                createPricing({ vat: "25" }),
                createCompleteSizeCost(),
            );

            expect(result.recommendedPriceInclVat).toBe(187.5);
        });

        it("tillåter noll procent moms", () => {
            const result = calculatePricing(
                createPricing({ vat: "0" }),
                createCompleteSizeCost(),
            );

            expect(result.recommendedPriceInclVat).toBe(150);
        });

        it("markerar negativ moms som ogiltig", () => {
            const result = calculatePricing(
                createPricing({ vat: "-25" }),
                createCompleteSizeCost(),
            );

            expect(result.status).toBe("invalid");
            expect(result.error).toBe(
                "Momsen måste vara ett giltigt, icke-negativt tal.",
            );
            expect(result.recommendedPriceInclVat).toBeNull();
        });
    });

    describe("Validering av påslag och marginal", () => {
        it("markerar negativt påslag som ogiltigt", () => {
            const result = calculatePricing(
                createPricing({ markup: "-10" }),
                createCompleteSizeCost(),
            );

            expect(result.status).toBe("invalid");
            expect(result.error).toBe(
                "Påslaget måste vara ett giltigt, icke-negativt tal.",
            );
            expect(result.recommendedPriceExclVat).toBeNull();
        });

        it("markerar marginal på 100 procent som ogiltig", () => {
            const result = calculatePricing(
                createPricing({
                    method: "margin",
                    margin: "100",
                }),
                createCompleteSizeCost(),
            );

            expect(result.status).toBe("invalid");
            expect(result.error).toBe(
                "Marginalen måste vara ett giltigt tal mellan 0 och 100 %.",
            );
            expect(result.recommendedPriceExclVat).toBeNull();
        });

        it("markerar negativ marginal som ogiltig", () => {
            const result = calculatePricing(
                createPricing({
                    method: "margin",
                    margin: "-5",
                }),
                createCompleteSizeCost(),
            );

            expect(result.status).toBe("invalid");
        });

        it("markerar tomt påslag som ofullständigt prisunderlag, inte ogiltigt", () => {
            const result = calculatePricing(
                createPricing({ markup: "" }),
                createCompleteSizeCost(),
            );

            expect(result.status).toBe("complete");
            expect(result.error).toBeNull();
            expect(result.recommendedPriceExclVat).toBeNull();
        });
    });

    describe("Ofullständiga kostnader", () => {
        it("beräknar rekommenderat pris utifrån kända kostnader", () => {
            const result = calculatePricing(
                createPricing(),
                createIncompleteSizeCost(),
            );

            expect(result.status).toBe("incomplete");
            expect(result.incomplete).toBe(true);
            expect(result.costPerCandle).toBeNull();

            expect(result.recommendedPriceExclVat).toBe(60);
            expect(result.recommendedPriceInclVat).toBe(75);

            expect(result.knownRemainingAmount).toBe(20);
            expect(result.knownRemainingPercentage).toBeCloseTo(
                33.333333,
            );

            expect(result.remainingAmount).toBeNull();
            expect(result.remainingIsUpperBound).toBe(true);
        });

        it("returnerar null när inga materialkostnader är kända", () => {
            const sizeCost = createIncompleteSizeCost();

            sizeCost.materials = [
                createMaterialCost({
                    costPerCandle: null,
                    costTotal: null,
                    status: "incomplete",
                }),
            ];

            sizeCost.knownCostPerCandle = 0;
            sizeCost.knownCostTotal = 0;

            const result = calculatePricing(
                createPricing(),
                sizeCost,
            );

            expect(result.status).toBe("incomplete");
            expect(result.recommendedPriceExclVat).toBeNull();
            expect(result.knownRemainingAmount).toBeNull();
        });
    });

    describe("Täckningsbidrag", () => {
        it("beräknar täckningsbidrag och procent korrekt", () => {
            const result = calculatePricing(
                createPricing(),
                createCompleteSizeCost(),
            );

            expect(result.remainingAmount).toBe(50);
            expect(result.remainingPercentage).toBeCloseTo(
                33.333333,
            );
        });

        it("använder rekommenderat pris när manuellt pris är ogiltigt", () => {
            const result = calculatePricing(
                createPricing({
                    customPrice: "0",
                }),
                createCompleteSizeCost(),
            );

            expect(result.status).toBe("invalid");
            expect(result.usesCustomPrice).toBe(false);
            expect(result.sellingPriceExclVat).toBe(150);
            expect(result.remainingAmount).toBe(50);
            expect(result.remainingPercentage).toBeCloseTo(
                33.333333,
            );
        });
    });
});
