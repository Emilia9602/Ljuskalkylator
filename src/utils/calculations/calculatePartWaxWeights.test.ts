import { describe, expect, it } from "vitest";
import { calculatePartWaxWeights } from "./calculatePartWaxWeights";
import type { CandlePart } from "../../types/recipe.types";

const createPart = (
    overrides: Partial<CandlePart> = {},
): CandlePart => ({
    id: "part-1",
    name: "Testdel",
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
});

describe("calculatePartWaxWeights", () => {
    it("beräknar vaxmängden för en doftfri del", () => {
        const result = calculatePartWaxWeights(
            [{ part: createPart(), finishedWeight: 100 }],
            0,
            false,
        );

        expect(result).toEqual([
            {
                partId: "part-1",
                finishedWeight: 100,
                waxWeight: 100,
                fragranceWeight: 0,
                fragranceVolume: null,
                dyeWeight: 0,
                dyeAmounts: [],
                waxAmounts: [],
            },
        ]);
    });

    it("beräknar doftprocent baserat på vaxmängden", () => {
        const result = calculatePartWaxWeights(
            [{ part: createPart(), finishedWeight: 100 }],
            10,
            true,
        );

        expect(result).not.toBeNull();
        expect(result![0].waxWeight).toBeCloseTo(90.9091, 3);
        expect(result![0].fragranceWeight).toBeCloseTo(9.0909, 3);
        expect(result![0].dyeWeight).toBe(0);
    });

    it("beräknar färgämne i procent av delens vaxmängd", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        dyes: [
                            {
                                id: "dye-1",
                                materialId: "color-1",
                                amount: "1",
                                unit: "pct",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
            false,
        );

        expect(result).not.toBeNull();
        expect(result![0].waxWeight).toBeCloseTo(99.0099, 3);
        expect(result![0].dyeWeight).toBeCloseTo(0.9901, 3);
        expect(result![0].fragranceWeight).toBe(0);
    });

    it("beräknar färgämne med en fast mängd i gram", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        dyes: [
                            {
                                id: "dye-1",
                                materialId: "color-1",
                                amount: "2",
                                unit: "g",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
            false,
        );

        expect(result).not.toBeNull();
        expect(result![0].waxWeight).toBe(98);
        expect(result![0].dyeWeight).toBe(2);
        expect(result![0].fragranceWeight).toBe(0);
    });

    it("fördelar doften automatiskt efter delarnas färdiga vikt", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({ id: "part-1" }),
                    finishedWeight: 50,
                },
                {
                    part: createPart({ id: "part-2" }),
                    finishedWeight: 150,
                },
            ],
            10,
            true,
        );

        expect(result).not.toBeNull();
        expect(result![0].fragranceWeight).toBeCloseTo(4.5455, 3);
        expect(result![1].fragranceWeight).toBeCloseTo(13.6364, 3);

        expect(result![0].fragranceWeight * 3).toBeCloseTo(
            result![1].fragranceWeight,
            3,
        );
    });

    it("fördelar återstående doft automatiskt efter fasta och procentuella mängder", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        id: "part-1",
                        fragranceMode: "g",
                        fragranceValue: "2",
                    }),
                    finishedWeight: 50,
                },
                {
                    part: createPart({
                        id: "part-2",
                        fragranceMode: "pct",
                        fragranceValue: "20",
                    }),
                    finishedWeight: 50,
                },
                {
                    part: createPart({
                        id: "part-3",
                        fragranceMode: "auto",
                    }),
                    finishedWeight: 100,
                },
            ],
            10,
            true,
        );

        expect(result).not.toBeNull();

        expect(result![0].fragranceWeight).toBeCloseTo(2, 3);
        expect(result![1].fragranceWeight).toBeCloseTo(3.6364, 3);
        expect(result![2].fragranceWeight).toBeCloseTo(12.5455, 3);

        const totalFragrance = result!.reduce(
            (sum, part) => sum + part.fragranceWeight,
            0,
        );

        const totalWax = result!.reduce(
            (sum, part) => sum + part.waxWeight,
            0,
        );

        expect(totalFragrance).toBeCloseTo(totalWax * 0.1, 3);
    });

    it("fördelar vaxmängden mellan flera vaxtyper", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        wax: [
                            {
                                id: "wax-1",
                                materialId: "sojavax",
                                ratio: "60",
                            },
                            {
                                id: "wax-2",
                                materialId: "paraffin",
                                ratio: "40",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
            false,
        );

        expect(result).not.toBeNull();
        expect(result![0].waxAmounts).toHaveLength(2);
        expect(result![0].waxAmounts[0].amount).toBe(60);
        expect(result![0].waxAmounts[1].amount).toBe(40);
    });

    it("omvandlar flera vaxtyper till ml med respektive densitet", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        wax: [
                            {
                                id: "wax-1",
                                materialId: "sojavax",
                                ratio: "60",
                            },
                            {
                                id: "wax-2",
                                materialId: "paraffin",
                                ratio: "40",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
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

        console.log("Vaxresultat:", result![0].waxAmounts);

        expect(result![0].waxAmounts[0].amount).toBeCloseTo(60);
        expect(result![0].waxAmounts[0].volume).toBeCloseTo(75);

        expect(result![0].waxAmounts[1].amount).toBeCloseTo(40);
        expect(result![0].waxAmounts[1].volume).toBeCloseTo(80);
    });

    it("fördelar flera vaxtyper korrekt tillsammans med doft och färgämne", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        wax: [
                            {
                                id: "wax-1",
                                materialId: "sojavax",
                                ratio: "60",
                            },
                            {
                                id: "wax-2",
                                materialId: "paraffin",
                                ratio: "40",
                            },
                        ],
                        dyes: [
                            {
                                id: "dye-1",
                                materialId: "color-1",
                                amount: "1",
                                unit: "pct",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            10,
            true,
        );

        expect(result).not.toBeNull();
        expect(result![0].waxWeight).toBeCloseTo(90.0901, 3);
        expect(result![0].fragranceWeight).toBeCloseTo(9.0090, 3);
        expect(result![0].dyeWeight).toBeCloseTo(0.9009, 3);

        expect(result![0].waxAmounts[0].amount).toBeCloseTo(54.0541, 3);
        expect(result![0].waxAmounts[1].amount).toBeCloseTo(36.0360, 3);
    });

    it("beräknar flera färgämnen i samma del", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        dyes: [
                            {
                                id: "dye-1",
                                materialId: "color-1",
                                amount: "1",
                                unit: "pct",
                            },
                            {
                                id: "dye-2",
                                materialId: "color-2",
                                amount: "2",
                                unit: "pct",
                            },
                            {
                                id: "dye-3",
                                materialId: "color-3",
                                amount: "1",
                                unit: "g",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
            false,
        );

        expect(result).not.toBeNull();
        expect(result![0].waxWeight).toBeCloseTo(96.1165, 3);
        expect(result![0].dyeWeight).toBeCloseTo(3.8835, 3);
    });

    it("beräknar flera färgämnen med olika enheter och densiteter", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        dyes: [
                            {
                                id: "dye-1",
                                materialId: "color-1",
                                amount: "10",
                                unit: "ml",
                            },
                            {
                                id: "dye-2",
                                materialId: "color-2",
                                amount: "2",
                                unit: "g",
                            },
                            {
                                id: "dye-3",
                                materialId: "color-3",
                                amount: "1",
                                unit: "pct",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
            false,
            {
                fragrance: null,
                dyes: {
                    "color-1": 0.8,
                    "color-2": 0.5,
                    "color-3": 1.2,
                },
            },
        );

        expect(result).not.toBeNull();

        expect(result![0].waxWeight).toBeCloseTo(89.1089, 3);
        expect(result![0].dyeWeight).toBeCloseTo(10.8911, 3);

        expect(result![0].dyeAmounts[0].weight).toBeCloseTo(8);
        expect(result![0].dyeAmounts[0].volume).toBeCloseTo(10);

        expect(result![0].dyeAmounts[1].weight).toBeCloseTo(2);
        expect(result![0].dyeAmounts[1].volume).toBeCloseTo(4);

        expect(result![0].dyeAmounts[2].weight).toBeCloseTo(0.8911, 3);
        expect(result![0].dyeAmounts[2].volume).toBeCloseTo(0.7426, 3);
    });

    it("beräknar olika vaxtyper och proportioner separat för varje del", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        id: "part-1",
                        wax: [
                            {
                                id: "wax-1",
                                materialId: "sojavax",
                                ratio: "60",
                            },
                            {
                                id: "wax-2",
                                materialId: "paraffin",
                                ratio: "40",
                            },
                        ],
                    }),
                    finishedWeight: 60,
                },
                {
                    part: createPart({
                        id: "part-2",
                        wax: [
                            {
                                id: "wax-3",
                                materialId: "paraffin",
                                ratio: "70",
                            },
                            {
                                id: "wax-4",
                                materialId: "gelevax",
                                ratio: "30",
                            },
                        ],
                    }),
                    finishedWeight: 40,
                },
            ],
            0,
            false,
        );

        expect(result).not.toBeNull();
        expect(result![0].waxAmounts[0].amount).toBeCloseTo(36);
        expect(result![0].waxAmounts[1].amount).toBeCloseTo(24);
        expect(result![1].waxAmounts[0].amount).toBeCloseTo(28);
        expect(result![1].waxAmounts[1].amount).toBeCloseTo(12);
    });

    it("returnerar null när färgmängden är negativ", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        dyes: [
                            {
                                id: "dye-1",
                                materialId: "color-1",
                                amount: "-1",
                                unit: "g",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
            false,
        );

        expect(result).toBeNull();
    });

    it("returnerar null när färgmängden innehåller ogiltig text", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        dyes: [
                            {
                                id: "dye-1",
                                materialId: "color-1",
                                amount: "abc",
                                unit: "g",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
            false,
        );

        expect(result).toBeNull();
    });

    it("returnerar null när delens färdiga vikt är noll eller negativ", () => {
        const zeroResult = calculatePartWaxWeights(
            [{ part: createPart(), finishedWeight: 0 }],
            0,
            false,
        );

        const negativeResult = calculatePartWaxWeights(
            [{ part: createPart(), finishedWeight: -100 }],
            0,
            false,
        );

        expect(zeroResult).toBeNull();
        expect(negativeResult).toBeNull();
    });

    it("returnerar null när doftmängden i gram är negativ", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        fragranceMode: "g",
                        fragranceValue: "-2",
                    }),
                    finishedWeight: 100,
                },
            ],
            10,
            true,
        );

        expect(result).toBeNull();
    });

    it("returnerar null när doftfördelningen i procent är negativ", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        fragranceMode: "pct",
                        fragranceValue: "-20",
                    }),
                    finishedWeight: 100,
                },
            ],
            10,
            true,
        );

        expect(result).toBeNull();
    });

    it("returnerar null när fasta doftmängder överstiger tillgänglig doft", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        id: "part-1",
                        fragranceMode: "g",
                        fragranceValue: "20",
                    }),
                    finishedWeight: 50,
                },
                {
                    part: createPart({
                        id: "part-2",
                        fragranceMode: "auto",
                    }),
                    finishedWeight: 50,
                },
            ],
            10,
            true,
        );

        expect(result).toBeNull();
    });

    it("fördelar hela doftmängden procentuellt utan Auto-delar", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        fragranceMode: "pct",
                        fragranceValue: "100",
                    }),
                    finishedWeight: 100,
                },
            ],
            10,
            true,
        );

        expect(result).not.toBeNull();
        expect(result![0].waxWeight).toBeCloseTo(90.9091, 3);
        expect(result![0].fragranceWeight).toBeCloseTo(9.0909, 3);
    });

    it("returnerar null när doftprocenten är ogiltig", () => {
        const result = calculatePartWaxWeights(
            [{ part: createPart(), finishedWeight: 100 }],
            -10,
            true,
        );

        expect(result).toBeNull();
    });

    it("omvandlar doftolja från ml till gram och tillbaka", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        id: "part-1",
                        fragranceMode: "ml",
                        fragranceValue: "10",
                    }),
                    finishedWeight: 50,
                },
                {
                    part: createPart({
                        id: "part-2",
                        fragranceMode: "auto",
                    }),
                    finishedWeight: 50,
                },
            ],
            10,
            true,
            {
                fragrance: 0.9,
                dyes: {},
            },
        );

        expect(result).not.toBeNull();
        expect(result![0].fragranceWeight).toBeCloseTo(9);
        expect(result![0].fragranceVolume).toBeCloseTo(10);
    });

    it("omvandlar färgämne från ml till gram och tillbaka", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        dyes: [
                            {
                                id: "dye-1",
                                materialId: "color-1",
                                amount: "10",
                                unit: "ml",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
            false,
            {
                fragrance: null,
                dyes: {
                    "color-1": 0.8,
                },
            },
        );

        expect(result).not.toBeNull();
        expect(result![0].dyeWeight).toBeCloseTo(8);
        expect(result![0].dyeAmounts[0].weight).toBeCloseTo(8);
        expect(result![0].dyeAmounts[0].volume).toBeCloseTo(10);
    });

    it("returnerar null när doftolja anges i ml utan giltig densitet", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        fragranceMode: "ml",
                        fragranceValue: "10",
                    }),
                    finishedWeight: 100,
                },
            ],
            10,
            true,
        );

        expect(result).toBeNull();
    });

    it("returnerar null när färgämne anges i ml utan giltig densitet", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        dyes: [
                            {
                                id: "dye-1",
                                materialId: "color-1",
                                amount: "10",
                                unit: "ml",
                            },
                        ],
                    }),
                    finishedWeight: 100,
                },
            ],
            0,
            false,
        );

        expect(result).toBeNull();
    });
});