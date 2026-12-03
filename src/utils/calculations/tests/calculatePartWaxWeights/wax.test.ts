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

describe("vaxberäkningar", () => {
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

        expect(result![0].waxAmounts[0].amount).toBeCloseTo(60);
        expect(result![0].waxAmounts[0].volume).toBeCloseTo(75);

        expect(result![0].waxAmounts[1].amount).toBeCloseTo(40);
        expect(result![0].waxAmounts[1].volume).toBeCloseTo(80);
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

    it("returnerar null för volymen när en vaxtyp saknar densitet", () => {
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
                },
            },
        );

        expect(result).not.toBeNull();

        expect(result![0].waxAmounts[0].volume).toBe(75);
        expect(result![0].waxAmounts[1].volume).toBeNull();
    });
});