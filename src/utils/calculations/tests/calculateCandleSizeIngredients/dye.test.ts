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

describe("sammanställning av färgämnen", () => {
    it("sammanställer färgämnen per material", () => {
        const size = createSize({
            parts: [
                createPart({
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "2",
                            unit: "g",
                        },
                    ],
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            10,
            100,
            false,
            {
                fragrance: null,
                dyes: { rosa: 0.8 },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);
        expect(result!.dyes[0].materialId).toBe("rosa");
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(2);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(20);
        expect(result!.dyes[0].volumePerCandle).toBeCloseTo(2.5);
        expect(result!.dyes[0].volumeTotal).toBeCloseTo(25);
    });

    it("slår ihop samma färgämne från flera delar", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "50",
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "1",
                            unit: "g",
                        },
                    ],
                }),
                createPart({
                    id: "bottom",
                    amount: "50",
                    dyes: [
                        {
                            id: "dye-2",
                            materialId: "rosa",
                            amount: "2",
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
        );

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(3);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(15);
    });

    it("returnerar null volym för färgämne när densiteten saknas", () => {
        const size = createSize({
            parts: [
                createPart({
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "2",
                            unit: "g",
                        },
                    ],
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            10,
            100,
            false,
            {
                fragrance: null,
                dyes: {
                    rosa: null,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(2);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(20);
        expect(result!.dyes[0].volumePerCandle).toBeNull();
        expect(result!.dyes[0].volumeTotal).toBeNull();
    });

    it("multiplicerar färgmängden med antalet ljus", () => {
        const size = createSize({
            parts: [
                createPart({
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "2",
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
                fragrance: null,
                dyes: {
                    rosa: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(2);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(10);
        expect(result!.dyes[0].volumePerCandle).toBeCloseTo(2.5);
        expect(result!.dyes[0].volumeTotal).toBeCloseTo(12.5);
    });

    it("beräknar flera färgämnen med olika enheter och densiteter", () => {
        const size = createSize({
            parts: [
                createPart({
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "1",
                            unit: "g",
                        },
                        {
                            id: "dye-2",
                            materialId: "bla",
                            amount: "2",
                            unit: "ml",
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
                fragrance: null,
                dyes: {
                    rosa: 0.8,
                    bla: 0.5,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(2);

        // Rosa: 1 g med densitet 0,8 = 1,25 ml
        expect(result!.dyes[0].materialId).toBe("rosa");
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(1);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(5);
        expect(result!.dyes[0].volumePerCandle).toBeCloseTo(1.25);
        expect(result!.dyes[0].volumeTotal).toBeCloseTo(6.25);

        // Blå: 2 ml med densitet 0,5 = 1 g
        expect(result!.dyes[1].materialId).toBe("bla");
        expect(result!.dyes[1].amountPerCandle).toBeCloseTo(1);
        expect(result!.dyes[1].amountTotal).toBeCloseTo(5);
        expect(result!.dyes[1].volumePerCandle).toBeCloseTo(2);
        expect(result!.dyes[1].volumeTotal).toBeCloseTo(10);
    });

    it("beräknar procentbaserat färgämne utifrån vaxvikten", () => {
        const size = createSize({
            parts: [
                createPart({
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "1",
                            unit: "pct",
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
                fragrance: null,
                dyes: {
                    rosa: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();

        // 100 g färdig vikt fördelas mellan vax och 1 % färgämne av vaxvikten.
        const expectedWax = 100 / 1.01;
        const expectedDye = expectedWax * 0.01;

        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(expectedDye);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(expectedDye * 5);
        expect(result!.dyes[0].volumePerCandle).toBeCloseTo(expectedDye / 0.8);
        expect(result!.dyes[0].volumeTotal).toBeCloseTo((expectedDye / 0.8) * 5);
    });

    it("beräknar flera procentbaserade färgämnen på samma vaxvikt", () => {
        const size = createSize({
            parts: [
                createPart({
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "1",
                            unit: "pct",
                        },
                        {
                            id: "dye-2",
                            materialId: "bla",
                            amount: "2",
                            unit: "pct",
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
                fragrance: null,
                dyes: {
                    rosa: 0.8,
                    bla: 0.5,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(2);

        // Färdig vikt = vax + 1 % rosa + 2 % blått.
        const expectedWax = 100 / 1.03;
        const expectedRosa = expectedWax * 0.01;
        const expectedBla = expectedWax * 0.02;

        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(expectedRosa);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(expectedRosa * 5);
        expect(result!.dyes[0].volumePerCandle).toBeCloseTo(expectedRosa / 0.8);

        expect(result!.dyes[1].amountPerCandle).toBeCloseTo(expectedBla);
        expect(result!.dyes[1].amountTotal).toBeCloseTo(expectedBla * 5);
        expect(result!.dyes[1].volumePerCandle).toBeCloseTo(expectedBla / 0.5);
    });

    it("beräknar samma procentbaserade färgämne separat per del och summerar", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "60",
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "1",
                            unit: "pct",
                        },
                    ],
                }),
                createPart({
                    id: "bottom",
                    amount: "40",
                    dyes: [
                        {
                            id: "dye-2",
                            materialId: "rosa",
                            amount: "2",
                            unit: "pct",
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
                fragrance: null,
                dyes: {
                    rosa: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);

        // Varje dels färdiga vikt inkluderar färgämnet.
        const topWax = 60 / 1.01;
        const bottomWax = 40 / 1.02;
        const expectedDye = topWax * 0.01 + bottomWax * 0.02;

        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(expectedDye);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(expectedDye * 5);
        expect(result!.dyes[0].volumePerCandle).toBeCloseTo(expectedDye / 0.8);
        expect(result!.dyes[0].volumeTotal).toBeCloseTo((expectedDye / 0.8) * 5);
    });

    it("kombinerar fast mängd och procent för samma färgämne", () => {
        const size = createSize({
            parts: [
                createPart({
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "1",
                            unit: "g",
                        },
                        {
                            id: "dye-2",
                            materialId: "rosa",
                            amount: "1",
                            unit: "pct",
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
                fragrance: null,
                dyes: {
                    rosa: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(1);

        // Färdig vikt = vax + 1 g färgämne + 1 % av vaxvikten.
        // Vaxvikten blir därför (100 - 1) / 1,01.
        const expectedWax = 99 / 1.01;
        const expectedDye = 1 + expectedWax * 0.01;

        expect(result!.dyes[0].materialId).toBe("rosa");
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(expectedDye);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(expectedDye * 5);
        expect(result!.dyes[0].volumePerCandle).toBeCloseTo(expectedDye / 0.8);
        expect(result!.dyes[0].volumeTotal).toBeCloseTo((expectedDye / 0.8) * 5);
    });

    it("summerar samma färgämne från olika delar med gram och ml", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "50",
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "2",
                            unit: "g",
                        },
                    ],
                }),
                createPart({
                    id: "bottom",
                    amount: "50",
                    dyes: [
                        {
                            id: "dye-2",
                            materialId: "rosa",
                            amount: "3",
                            unit: "ml",
                        },
                    ],
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            4,
            100,
            false,
            {
                fragrance: null,
                dyes: {
                    rosa: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();

        // 2 g + (3 ml × 0,8 g/ml) = 4,4 g
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(4.4);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(17.6);

        // 2 g / 0,8 + 3 ml = 5,5 ml
        expect(result!.dyes[0].volumePerCandle).toBeCloseTo(5.5);
        expect(result!.dyes[0].volumeTotal).toBeCloseTo(22);
    });

    it("omvandlar procentbaserat färgämne till ml med känd densitet", () => {
        const size = createSize({
            parts: [
                createPart({
                    amount: "100",
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "2",
                            unit: "pct",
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
                fragrance: null,
                dyes: {
                    rosa: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();

        // 2 % av 100 g färdig vikt ger inte 2 g färgämne,
        // eftersom procenten beräknas på delens vaxvikt.
        const dyeWeight = result!.parts[0].dyeWeight;

        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(dyeWeight);
        expect(result!.dyes[0].volumePerCandle).toBeCloseTo(dyeWeight / 0.8);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(dyeWeight * 5);
        expect(result!.dyes[0].volumeTotal).toBeCloseTo((dyeWeight / 0.8) * 5);
    });

    it("summerar gram för samma färgämne men lämnar ml tomt när densiteten saknas", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "50",
                    dyes: [
                        {
                            id: "dye-1",
                            materialId: "rosa",
                            amount: "2",
                            unit: "g",
                        },
                    ],
                }),
                createPart({
                    id: "bottom",
                    amount: "50",
                    dyes: [
                        {
                            id: "dye-2",
                            materialId: "rosa",
                            amount: "3",
                            unit: "g",
                        },
                    ],
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            4,
            100,
            false,
            {
                fragrance: null,
                dyes: {
                    rosa: null,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(5);
        expect(result!.dyes[0].amountTotal).toBeCloseTo(20);
        expect(result!.dyes[0].volumePerCandle).toBeNull();
        expect(result!.dyes[0].volumeTotal).toBeNull();
    });

    it("håller färgämnen utan material-ID separerade mellan olika delar", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "50",
                    dyes: [
                        {
                            id: "dye-top",
                            materialId: null,
                            amount: "1",
                            unit: "g",
                        },
                    ],
                }),
                createPart({
                    id: "bottom",
                    amount: "50",
                    dyes: [
                        {
                            id: "dye-bottom",
                            materialId: null,
                            amount: "2",
                            unit: "g",
                        },
                    ],
                }),
            ],
        });

        const result = calculateCandleSizeIngredients(
            size,
            10,
            100,
            false,
        );

        expect(result).not.toBeNull();
        expect(result!.dyes).toHaveLength(2);
        expect(result!.dyes[0].materialId).toBeNull();
        expect(result!.dyes[0].amountPerCandle).toBeCloseTo(1);
        expect(result!.dyes[1].materialId).toBeNull();
        expect(result!.dyes[1].amountPerCandle).toBeCloseTo(2);
    });
});