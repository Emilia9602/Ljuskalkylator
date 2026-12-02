import { describe, expect, it } from "vitest";
import { calculateCandleSizeIngredients } from "./calculateCandleSizeIngredients";
import type { CandleSize } from "../../types/recipe.types";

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

describe("calculateCandleSizeIngredients", () => {
    it("beräknar färdig vikt för ett ljus och hela storleken", () => {
        const result = calculateCandleSizeIngredients(
            createSize(),
            10,
            100,
            false,
        );

        expect(result).not.toBeNull();
        expect(result!.quantity).toBe(10);
        expect(result!.finishedWeightPerCandle).toBe(100);
        expect(result!.finishedWeightTotal).toBe(1000);
    });

    it("beräknar ingredienserna för storlekens delar", () => {
        const result = calculateCandleSizeIngredients(
            createSize(),
            5,
            100,
            false,
        );

        expect(result).not.toBeNull();
        expect(result!.parts).toHaveLength(1);
        expect(result!.parts[0].waxWeight).toBe(100);
        expect(result!.parts[0].fragranceWeight).toBe(0);
    });

    it("sammanställer vaxmängden per material för hela storleken", () => {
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
        });

        const result = calculateCandleSizeIngredients(
            size,
            10,
            100,
            false,
        );

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(1);
        expect(result!.wax[0].materialId).toBe("sojavax");
        expect(result!.wax[0].amountPerCandle).toBeCloseTo(100);
        expect(result!.wax[0].amountTotal).toBeCloseTo(1000);
    });

    it("håller olika vaxtyper separerade i sammanställningen", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "60",
                    wax: [
                        {
                            id: "wax-1",
                            materialId: "sojavax",
                            ratio: "100",
                        },
                    ],
                }),
                createPart({
                    id: "bottom",
                    amount: "40",
                    wax: [
                        {
                            id: "wax-2",
                            materialId: "paraffin",
                            ratio: "100",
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
        expect(result!.wax).toHaveLength(2);
        expect(result!.wax[0].materialId).toBe("sojavax");
        expect(result!.wax[0].amountPerCandle).toBeCloseTo(60);
        expect(result!.wax[1].materialId).toBe("paraffin");
        expect(result!.wax[1].amountPerCandle).toBeCloseTo(40);
    });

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

    it("returnerar null om antalet ljus är noll", () => {
        const result = calculateCandleSizeIngredients(
            createSize(),
            0,
            100,
            false,
        );

        expect(result).toBeNull();
    });

    it("returnerar null om antalet ljus är negativt", () => {
        const result = calculateCandleSizeIngredients(
            createSize(),
            -5,
            100,
            false,
        );

        expect(result).toBeNull();
    });

    it("returnerar null om vikten per ljus saknas", () => {
        const result = calculateCandleSizeIngredients(
            createSize(),
            10,
            0,
            false,
        );

        expect(result).toBeNull();
    });

    it("returnerar null om storleken saknar delar", () => {
        const result = calculateCandleSizeIngredients(
            createSize({ parts: [] }),
            10,
            100,
            false,
        );

        expect(result).toBeNull();
    });

    it("returnerar null volym för vax när densiteten saknas", () => {
        const result = calculateCandleSizeIngredients(
            createSize(),
            10,
            100,
            false,
            {
                fragrance: null,
                dyes: {},
                waxes: {
                    soyjavax: null,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(1);
        expect(result!.wax[0].amountPerCandle).toBeCloseTo(100);
        expect(result!.wax[0].amountTotal).toBeCloseTo(1000);
        expect(result!.wax[0].volumePerCandle).toBeNull();
        expect(result!.wax[0].volumeTotal).toBeNull();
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

    it("håller vax utan material-ID separerade mellan olika delar", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "50",
                    wax: [
                        {
                            id: "wax-top",
                            materialId: null,
                            ratio: "100",
                        },
                    ],
                }),
                createPart({
                    id: "bottom",
                    amount: "50",
                    wax: [
                        {
                            id: "wax-bottom",
                            materialId: null,
                            ratio: "100",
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
        expect(result!.wax).toHaveLength(2);
        expect(result!.wax[0].materialId).toBeNull();
        expect(result!.wax[0].amountPerCandle).toBeCloseTo(50);
        expect(result!.wax[1].materialId).toBeNull();
        expect(result!.wax[1].amountPerCandle).toBeCloseTo(50);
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

    it("summerar samma vaxtyp från flera delar i både gram och ml", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "60",
                    wax: [
                        {
                            id: "wax-1",
                            materialId: "sojavax",
                            ratio: "100",
                        },
                    ],
                }),
                createPart({
                    id: "bottom",
                    amount: "40",
                    wax: [
                        {
                            id: "wax-2",
                            materialId: "sojavax",
                            ratio: "100",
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
                dyes: {},
                waxes: {
                    sojavax: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(1);
        expect(result!.wax[0].materialId).toBe("sojavax");
        expect(result!.wax[0].amountPerCandle).toBeCloseTo(100);
        expect(result!.wax[0].amountTotal).toBeCloseTo(500);
        expect(result!.wax[0].volumePerCandle).toBeCloseTo(125);
        expect(result!.wax[0].volumeTotal).toBeCloseTo(625);
    });

    it("summerar flera vaxtyper med olika proportioner från flera delar", () => {
        const size = createSize({
            parts: [
                createPart({
                    id: "top",
                    amount: "60",
                    wax: [
                        { id: "wax-1", materialId: "sojavax", ratio: "60" },
                        { id: "wax-2", materialId: "paraffin", ratio: "40" },
                    ],
                }),
                createPart({
                    id: "bottom",
                    amount: "40",
                    wax: [
                        { id: "wax-3", materialId: "sojavax", ratio: "30" },
                        { id: "wax-4", materialId: "paraffin", ratio: "70" },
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
                dyes: {},
                waxes: {
                    sojavax: 0.8,
                    paraffin: 0.5,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(2);

        const soy = result!.wax.find((wax) => wax.materialId === "sojavax");
        const paraffin = result!.wax.find((wax) => wax.materialId === "paraffin");

        expect(soy!.amountPerCandle).toBeCloseTo(48);
        expect(soy!.amountTotal).toBeCloseTo(240);
        expect(soy!.volumePerCandle).toBeCloseTo(60);
        expect(soy!.volumeTotal).toBeCloseTo(300);

        expect(paraffin!.amountPerCandle).toBeCloseTo(52);
        expect(paraffin!.amountTotal).toBeCloseTo(260);
        expect(paraffin!.volumePerCandle).toBeCloseTo(104);
        expect(paraffin!.volumeTotal).toBeCloseTo(520);
    });

    it("slår ihop samma vaxtyp som förekommer flera gånger i samma del", () => {
        const size = createSize({
            parts: [
                createPart({
                    wax: [
                        { id: "wax-1", materialId: "sojavax", ratio: "70" },
                        { id: "wax-2", materialId: "sojavax", ratio: "30" },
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
                dyes: {},
                waxes: {
                    sojavax: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(1);
        expect(result!.wax[0].materialId).toBe("sojavax");
        expect(result!.wax[0].amountPerCandle).toBeCloseTo(100);
        expect(result!.wax[0].amountTotal).toBeCloseTo(500);
        expect(result!.wax[0].volumePerCandle).toBeCloseTo(125);
        expect(result!.wax[0].volumeTotal).toBeCloseTo(625);
    });

    it("behåller gram för flera vaxtyper när densiteter saknas", () => {
        const size = createSize({
            parts: [
                createPart({
                    wax: [
                        { id: "wax-1", materialId: "sojavax", ratio: "60" },
                        { id: "wax-2", materialId: "paraffin", ratio: "40" },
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
                dyes: {},
                waxes: {
                    sojavax: null,
                    paraffin: null,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(2);

        const soy = result!.wax.find((wax) => wax.materialId === "sojavax");
        const paraffin = result!.wax.find((wax) => wax.materialId === "paraffin");

        expect(soy!.amountPerCandle).toBeCloseTo(60);
        expect(soy!.amountTotal).toBeCloseTo(300);
        expect(soy!.volumePerCandle).toBeNull();
        expect(soy!.volumeTotal).toBeNull();

        expect(paraffin!.amountPerCandle).toBeCloseTo(40);
        expect(paraffin!.amountTotal).toBeCloseTo(200);
        expect(paraffin!.volumePerCandle).toBeNull();
        expect(paraffin!.volumeTotal).toBeNull();
    });

    it("beräknar volym för vaxtyp med känd densitet även när en annan saknar densitet", () => {
        const size = createSize({
            parts: [
                createPart({
                    wax: [
                        { id: "wax-1", materialId: "sojavax", ratio: "60" },
                        { id: "wax-2", materialId: "paraffin", ratio: "40" },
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
                dyes: {},
                waxes: {
                    sojavax: 0.8,
                    paraffin: null,
                },
            },
        );

        expect(result).not.toBeNull();

        const soy = result!.wax.find((wax) => wax.materialId === "sojavax");
        const paraffin = result!.wax.find((wax) => wax.materialId === "paraffin");

        expect(soy!.amountPerCandle).toBeCloseTo(60);
        expect(soy!.volumePerCandle).toBeCloseTo(75);
        expect(soy!.volumeTotal).toBeCloseTo(375);

        expect(paraffin!.amountPerCandle).toBeCloseTo(40);
        expect(paraffin!.volumePerCandle).toBeNull();
        expect(paraffin!.volumeTotal).toBeNull();
    });

    it("håller vax utan material-ID separat från tilldelat vax", () => {
        const size = createSize({
            parts: [
                createPart({
                    wax: [
                        { id: "wax-1", materialId: "sojavax", ratio: "60" },
                        { id: "wax-2", materialId: null, ratio: "40" },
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
                dyes: {},
                waxes: {
                    sojavax: 0.8,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result!.wax).toHaveLength(2);

        const soy = result!.wax.find((wax) => wax.materialId === "sojavax");
        const unassigned = result!.wax.find((wax) => wax.materialId === null);

        expect(soy!.amountPerCandle).toBeCloseTo(60);
        expect(soy!.amountTotal).toBeCloseTo(300);
        expect(soy!.volumePerCandle).toBeCloseTo(75);
        expect(soy!.volumeTotal).toBeCloseTo(375);

        expect(unassigned!.amountPerCandle).toBeCloseTo(40);
        expect(unassigned!.amountTotal).toBeCloseTo(200);
        expect(unassigned!.volumePerCandle).toBeNull();
        expect(unassigned!.volumeTotal).toBeNull();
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
            result!.parts.reduce((total, part) => total + part.fragranceWeight, 0),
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
});