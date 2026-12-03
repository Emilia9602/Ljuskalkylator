import { describe, expect, it } from "vitest";
import { calculateCandleSizeIngredients } from "../../calculateCandleSizeIngredients";
import type { CandleSize } from "../../../../types/recipe.types";

const createPart = (
    overrides: Partial<CandleSize["parts"][number]> = {},
): CandleSize["parts"][number] => ({
    id: "part-1",
    name: "Helt ljus",
    type: "layer",
    amount: "100",
    unit: "pct",
    sourceTemplateId: null,
    sourceTemplateName: null,
    wax: [
        {
            id: "wax-1",
            materialId: "sojavax",
            ratio: "100",
        },
    ],
    dyes: [],
    fragranceValue: "",
    fragranceMode: "auto",
    ...overrides,
});

const createSize = (
    overrides: Partial<CandleSize> = {},
): CandleSize => ({
    id: "size-1",
    name: "Storlek A",
    quantity: "10",
    containerId: null,
    fillPercentage: "90",
    weightPerCandle: "100",
    manualWeightTotalMode: null,
    fragrancePercentage: "8",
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
});

describe("sammanställning av doft", () => {
    it("sammanställer doftmängden för hela storleken", () => {
        const result = calculateCandleSizeIngredients(
            createSize(),
            10,
            100,
            true,
            { fragrance: 0.9, dyes: {} },
            "golden-amber",
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();
        expect(result!.fragrance!.materialId).toBe("golden-amber");
        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(7.4074);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(74.074);
        expect(result!.fragrance!.volumePerCandle).toBeCloseTo(8.2305);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo(82.305);
    });

    it("slår ihop doftmängden från flera lager för hela storleken", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "60",
                }),
                createPart({
                    id: "bottom",
                    amount: "40",
                }),
            ],
            fragrancePercentage: "10",
        });

        const result = calculateCandleSizeIngredients(
            size,
            10,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();
        expect(result!.fragrance!.materialId).toBe("golden-amber");
        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(9.0909);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(90.9091);
        expect(result!.fragrance!.volumePerCandle).toBeCloseTo(10.1010);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo(101.0101);

        const totalPartFragrance = result!.parts.reduce(
            (total, part) => total + part.fragranceWeight,
            0,
        );

        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(
            totalPartFragrance,
        );
    });

    it("returnerar null volym för doftolja när densiteten saknas", () => {
        const result = calculateCandleSizeIngredients(
            createSize(),
            10,
            100,
            true,
            {
                fragrance: null,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();
        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(7.4074);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(74.074);
        expect(result!.fragrance!.volumePerCandle).toBeNull();
        expect(result!.fragrance!.volumeTotal).toBeNull();
    });

    it("multiplicerar doftmängden med antalet ljus", () => {
        const result = calculateCandleSizeIngredients(
            createSize(),
            5,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(7.4074);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(37.037);
        expect(result!.fragrance!.volumePerCandle).toBeCloseTo(8.2305);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo(41.1525);
    });

    it("beräknar doftmängd även när inget doftmaterial har valts", () => {
        const size = createSize({
            fragrancePercentage: "10",
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            null,
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();
        expect(result!.fragrance!.materialId).toBeNull();
        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(9.0909);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(45.4545);
        expect(result!.fragrance!.volumePerCandle).toBeCloseTo(10.1010);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo(50.5050);
    });

    it("returnerar ingen doftsammanställning för ett doftfritt ljus", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "1",
                            unit: "g",
                        },
                    ],
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            false,
            {
                fragrance: 0.9,
                dyes: {
                    rosa: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance).toBeNull();
        expect(result!.wax[0].amountPerCandle).toBeCloseTo(99);
        expect(result!.wax[0].amountTotal).toBeCloseTo(495);
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(1);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(5);
    });
});

describe("fördelning av doft", () => {
    it("summerar doft från gram, procent och automatisk fördelning", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    id: "top",
                    amount: "40",
                    fragranceValue: "2",
                    fragranceMode: "g",
                }),
                createPart({
                    id: "middle",
                    amount: "30",
                    fragranceValue: "25",
                    fragranceMode: "pct",
                }),
                createPart({
                    id: "bottom",
                    amount: "30",
                    fragranceMode: "auto",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();

        // Total doftmängd är 10 % av den totala vaxmängden.
        const expectedFragrance = 100 / 11;

        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(expectedFragrance);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(expectedFragrance * 5);
        expect(result!.fragrance!.volumePerCandle).toBeCloseTo(expectedFragrance / 0.9);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo((expectedFragrance / 0.9) * 5);

        const fragranceFromParts = result!.parts.reduce(
            (total, part) => total + part.fragranceWeight,
            0,
        );

        expect(fragranceFromParts).toBeCloseTo(expectedFragrance);
    });

    it("summerar doft angiven i ml och automatiskt fördelad doft", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    id: "top",
                    amount: "50",
                    fragranceValue: "2",
                    fragranceMode: "ml",
                }),
                createPart({
                    id: "bottom",
                    amount: "50",
                    fragranceMode: "auto",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance).not.toBeNull();

        // 2 ml × 0,9 g/ml = 1,8 g fast doft.
        // Total doft = 100 / 11 g.
        const expectedTotal = 100 / 11;
        const expectedRemaining = expectedTotal - 1.8;

        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(expectedTotal);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(expectedTotal * 5);
        expect(result!.fragrance!.volumePerCandle).toBeCloseTo(expectedTotal / 0.9);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo((expectedTotal / 0.9) * 5);

        expect(result!.parts[0].fragranceWeight).toBeCloseTo(1.8);
        expect(result!.parts[1].fragranceWeight).toBeCloseTo(expectedRemaining);
    });

    it("fördelar automatisk doft proportionellt efter delarnas färdiga vikt", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    id: "top",
                    amount: "60",
                    fragranceMode: "auto",
                }),
                createPart({
                    id: "bottom",
                    amount: "40",
                    fragranceMode: "auto",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();

        const totalFragrance = 100 / 11;

        expect(result!.parts[0].fragranceWeight).toBeCloseTo(totalFragrance * 0.6);
        expect(result!.parts[1].fragranceWeight).toBeCloseTo(totalFragrance * 0.4);

        expect(
            result!.parts.reduce(
                (total, part) => total + part.fragranceWeight,
                0,
            ),
        ).toBeCloseTo(totalFragrance);
    });

    it("fördelar återstående doft mellan flera automatiska delar efter fast mängd", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    id: "top",
                    amount: "20",
                    fragranceValue: "2",
                    fragranceMode: "g",
                }),
                createPart({
                    id: "middle",
                    amount: "60",
                    fragranceMode: "auto",
                }),
                createPart({
                    id: "bottom",
                    amount: "20",
                    fragranceMode: "auto",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();

        const totalFragrance = 100 / 11;
        const remainingFragrance = totalFragrance - 2;

        expect(result!.parts[0].fragranceWeight).toBeCloseTo(2);
        expect(result!.parts[1].fragranceWeight).toBeCloseTo(
            remainingFragrance * 0.75,
        );
        expect(result!.parts[2].fragranceWeight).toBeCloseTo(
            remainingFragrance * 0.25,
        );

        expect(
            result!.parts.reduce(
                (total, part) => total + part.fragranceWeight,
                0,
            ),
        ).toBeCloseTo(totalFragrance);
    });

    it("fördelar återstående doft efter procentuell fördelning mellan automatiska delar", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    id: "top",
                    amount: "20",
                    fragranceValue: "25",
                    fragranceMode: "pct",
                }),
                createPart({
                    id: "middle",
                    amount: "60",
                    fragranceMode: "auto",
                }),
                createPart({
                    id: "bottom",
                    amount: "20",
                    fragranceMode: "auto",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();

        const totalFragrance = 100 / 11;
        const remainingFragrance = totalFragrance * 0.75;

        expect(result!.parts[0].fragranceWeight).toBeCloseTo(
            totalFragrance * 0.25,
        );
        expect(result!.parts[1].fragranceWeight).toBeCloseTo(
            remainingFragrance * 0.75,
        );
        expect(result!.parts[2].fragranceWeight).toBeCloseTo(
            remainingFragrance * 0.25,
        );

        expect(
            result!.parts.reduce(
                (total, part) => total + part.fragranceWeight,
                0,
            ),
        ).toBeCloseTo(totalFragrance);
    });

    it("summerar doft när alla delar har fasta mängder", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    id: "top",
                    amount: "50",
                    fragranceValue: "4",
                    fragranceMode: "g",
                }),
                createPart({
                    id: "bottom",
                    amount: "50",
                    fragranceValue: "6",
                    fragranceMode: "g",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(10);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(50);
        expect(result!.fragrance!.volumePerCandle).toBeCloseTo(10 / 0.9);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo(50 / 0.9);
        expect(result!.parts[0].fragranceWeight).toBeCloseTo(4);
        expect(result!.parts[1].fragranceWeight).toBeCloseTo(6);
    });

    it("summerar flera procentuellt fördelade doftmängder", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    id: "top",
                    amount: "60",
                    fragranceValue: "30",
                    fragranceMode: "pct",
                }),
                createPart({
                    id: "bottom",
                    amount: "40",
                    fragranceValue: "70",
                    fragranceMode: "pct",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).not.toBeNull();

        const totalFragrance = 100 / 11;

        expect(result!.parts[0].fragranceWeight).toBeCloseTo(
            totalFragrance * 0.3,
        );
        expect(result!.parts[1].fragranceWeight).toBeCloseTo(
            totalFragrance * 0.7,
        );

        expect(result!.fragrance!.amountPerCandle).toBeCloseTo(totalFragrance);
        expect(result!.fragrance!.amountTotal).toBeCloseTo(totalFragrance * 5);
        expect(result!.fragrance!.volumePerCandle).toBeCloseTo(totalFragrance / 0.9);
        expect(result!.fragrance!.volumeTotal).toBeCloseTo(
            (totalFragrance / 0.9) * 5,
        );
    });
});

describe("validering av doft", () => {
    it("returnerar null när doft anges i ml men doftoljans densitet saknas", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    amount: "100",
                    fragranceValue: "5",
                    fragranceMode: "ml",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: null,
                dyes: {},
            },
            "golden-amber",
        );

        expect(result).toBeNull();
    });

    it("returnerar null när doft anges i ml utan valt doftmaterial", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    amount: "100",
                    fragranceValue: "5",
                    fragranceMode: "ml",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            true,
            {
                fragrance: null,
                dyes: {},
            },
            null,
        );

        expect(result).toBeNull();
    });

    it("ignorerar gamla doftinställningar när receptet är doftfritt", () => {
        const size = createSize({
            fragrancePercentage: "10",
            parts: [
                createPart({
                    amount: "100",
                    fragranceValue: "5",
                    fragranceMode: "ml",
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            5,
            100,
            false,
            {
                fragrance: null,
                dyes: {},
            },
            null,
        );

        expect(result).not.toBeNull();
        expect(result!.fragrance).toBeNull();
        expect(result!.parts[0].fragranceWeight).toBe(0);
        expect(result!.parts[0].waxWeight).toBeGreaterThan(0);
    });
});