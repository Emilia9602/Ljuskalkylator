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

    it("fördelar flera vaxtyper tillsammans med doft och färgämne", () => {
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
});