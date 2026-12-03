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

describe("calculateCandleSizeIngredients", () => {
    describe("grundberäkningar", () => {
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
    });

    describe("sammanställning av vax", () => {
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
                        sojavax: null,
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
                    waxes: { sojavax: 0.8 },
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

            expect(result!.wax[0].materialId).toBe("sojavax");
            expect(result!.wax[0].amountPerCandle).toBeCloseTo(48);
            expect(result!.wax[0].amountTotal).toBeCloseTo(240);
            expect(result!.wax[0].volumePerCandle).toBeCloseTo(60);
            expect(result!.wax[0].volumeTotal).toBeCloseTo(300);

            expect(result!.wax[1].materialId).toBe("paraffin");
            expect(result!.wax[1].amountPerCandle).toBeCloseTo(52);
            expect(result!.wax[1].amountTotal).toBeCloseTo(260);
            expect(result!.wax[1].volumePerCandle).toBeCloseTo(104);
            expect(result!.wax[1].volumeTotal).toBeCloseTo(520);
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
                    waxes: { sojavax: 0.8 },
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

            expect(result!.wax[0].amountPerCandle).toBeCloseTo(60);
            expect(result!.wax[0].amountTotal).toBeCloseTo(300);
            expect(result!.wax[0].volumePerCandle).toBeNull();
            expect(result!.wax[0].volumeTotal).toBeNull();

            expect(result!.wax[1].amountPerCandle).toBeCloseTo(40);
            expect(result!.wax[1].amountTotal).toBeCloseTo(200);
            expect(result!.wax[1].volumePerCandle).toBeNull();
            expect(result!.wax[1].volumeTotal).toBeNull();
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
            expect(result!.wax).toHaveLength(2);

            expect(result!.wax[0].materialId).toBe("sojavax");
            expect(result!.wax[0].amountPerCandle).toBeCloseTo(60);
            expect(result!.wax[0].amountTotal).toBeCloseTo(300);
            expect(result!.wax[0].volumePerCandle).toBeCloseTo(75);
            expect(result!.wax[0].volumeTotal).toBeCloseTo(375);

            expect(result!.wax[1].materialId).toBe("paraffin");
            expect(result!.wax[1].amountPerCandle).toBeCloseTo(40);
            expect(result!.wax[1].amountTotal).toBeCloseTo(200);
            expect(result!.wax[1].volumePerCandle).toBeNull();
            expect(result!.wax[1].volumeTotal).toBeNull();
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
                    waxes: { sojavax: 0.8 },
                },
            );

            expect(result).not.toBeNull();
            expect(result!.wax).toHaveLength(2);

            expect(result!.wax[0].materialId).toBe("sojavax");
            expect(result!.wax[0].amountPerCandle).toBeCloseTo(60);
            expect(result!.wax[0].amountTotal).toBeCloseTo(300);
            expect(result!.wax[0].volumePerCandle).toBeCloseTo(75);
            expect(result!.wax[0].volumeTotal).toBeCloseTo(375);

            expect(result!.wax[1].materialId).toBeNull();
            expect(result!.wax[1].amountPerCandle).toBeCloseTo(40);
            expect(result!.wax[1].amountTotal).toBeCloseTo(200);
            expect(result!.wax[1].volumePerCandle).toBeNull();
            expect(result!.wax[1].volumeTotal).toBeNull();
        });
    });

    describe("ogiltiga värden", () => {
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
    });
});