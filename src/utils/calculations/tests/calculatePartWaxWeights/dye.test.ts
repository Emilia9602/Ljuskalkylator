import { describe, expect, it } from "vitest";
import { calculatePartWaxWeights } from "../../calculatePartWaxWeights";
import type { CandlePart } from "../../../../types/recipe.types";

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

describe("färgämnesberäkningar", () => {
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

    it("omvandlar färgämnen med olika enheter och densiteter", () => {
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

    it("beräknar färgämnets vikt men returnerar null för volymen när densitet saknas", () => {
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
            {
                fragrance: null,
                dyes: {},
            },
        );

        expect(result).not.toBeNull();
        expect(result![0].dyeAmounts[0].weight).toBe(2);
        expect(result![0].dyeAmounts[0].volume).toBeNull();
    });
});