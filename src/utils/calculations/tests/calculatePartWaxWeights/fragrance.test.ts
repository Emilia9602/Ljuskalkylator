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

describe("doftberäkningar", () => {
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

    it("fördelar återstående doft efter fasta och procentuella mängder", () => {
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

    it("beräknar doftvikten men returnerar null för volymen när densitet saknas", () => {
        const result = calculatePartWaxWeights(
            [
                {
                    part: createPart({
                        fragranceMode: "g",
                        fragranceValue: "5",
                    }),
                    finishedWeight: 100,
                },
            ],
            10,
            true,
            {
                fragrance: null,
                dyes: {},
            },
        );

        expect(result).not.toBeNull();
        expect(result![0].fragranceWeight).toBe(5);
        expect(result![0].fragranceVolume).toBeNull();
    });
});

describe("ogiltiga doftvärden", () => {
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

    it("returnerar null när doftprocenten är ogiltig", () => {
        const result = calculatePartWaxWeights(
            [{ part: createPart(), finishedWeight: 100 }],
            -10,
            true,
        );

        expect(result).toBeNull();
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
});