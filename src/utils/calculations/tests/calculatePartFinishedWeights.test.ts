import { describe, expect, it } from "vitest";
import { calculatePartFinishedWeights } from "../calculatePartFinishedWeights";
import type { CandlePart } from "../../../types/recipe.types";

const createPart = (
    overrides: Partial<CandlePart> = {},
): CandlePart => ({
    id: "part-1",
    name: "Testdel",
    type: "layer",
    amount: "50",
    unit: "pct",
    sourceTemplateId: null,
    sourceTemplateName: null,
    wax: [],
    dyes: [],
    fragranceValue: "",
    fragranceMode: "auto",
    ...overrides,
});

describe("calculatePartFinishedWeights", () => {
    describe("giltiga värden", () => {
        it("beräknar delens färdiga vikt utifrån procent", () => {
            const result = calculatePartFinishedWeights([
                {
                    part: createPart({ amount: "50" }),
                    totalFinishedWeight: 200,
                },
            ]);

            expect(result).not.toBeNull();
            expect(result![0].finishedWeight).toBe(100);
            expect(result![0].percentage).toBe(50);
        });

        it("använder angiven vikt när enheten är gram", () => {
            const result = calculatePartFinishedWeights([
                {
                    part: createPart({
                        amount: "75",
                        unit: "g",
                    }),
                    totalFinishedWeight: 200,
                },
            ]);

            expect(result).not.toBeNull();
            expect(result![0].finishedWeight).toBe(75);
            expect(result![0].percentage).toBe(37.5);
        });

        it("beräknar flera delar utifrån samma totala ljusvikt", () => {
            const result = calculatePartFinishedWeights([
                {
                    part: createPart({
                        id: "part-1",
                        amount: "60",
                    }),
                    totalFinishedWeight: 200,
                },
                {
                    part: createPart({
                        id: "part-2",
                        amount: "40",
                    }),
                    totalFinishedWeight: 200,
                },
            ]);

            expect(result).not.toBeNull();
            expect(result![0].finishedWeight).toBe(120);
            expect(result![1].finishedWeight).toBe(80);
        });

        it("hanterar blandade enheter med gram och procent", () => {
            const result = calculatePartFinishedWeights([
                {
                    part: createPart({
                        id: "part-1",
                        amount: "60",
                        unit: "pct",
                    }),
                    totalFinishedWeight: 100,
                },
                {
                    part: createPart({
                        id: "part-2",
                        amount: "40",
                        unit: "g",
                    }),
                    totalFinishedWeight: 100,
                },
            ]);

            expect(result).not.toBeNull();
            expect(result![0].finishedWeight).toBe(60);
            expect(result![1].finishedWeight).toBe(40);
        });
    });

    describe("ogiltiga värden", () => {
        it("returnerar null om mängden saknas", () => {
            const result = calculatePartFinishedWeights([
                {
                    part: createPart({ amount: "" }),
                    totalFinishedWeight: 200,
                },
            ]);

            expect(result).toBeNull();
        });

        it("returnerar null om totalvikten är noll", () => {
            const result = calculatePartFinishedWeights([
                {
                    part: createPart(),
                    totalFinishedWeight: 0,
                },
            ]);

            expect(result).toBeNull();
        });

        it("returnerar null om delens mängd är negativ", () => {
            const result = calculatePartFinishedWeights([
                {
                    part: createPart({ amount: "-50" }),
                    totalFinishedWeight: 200,
                },
            ]);

            expect(result).toBeNull();
        });

        it("returnerar null om mängden innehåller ogiltig text", () => {
            const result = calculatePartFinishedWeights([
                {
                    part: createPart({ amount: "abc" }),
                    totalFinishedWeight: 200,
                },
            ]);

            expect(result).toBeNull();
        });

        it("returnerar null om totalvikten är negativ", () => {
            const result = calculatePartFinishedWeights([
                {
                    part: createPart(),
                    totalFinishedWeight: -200,
                },
            ]);

            expect(result).toBeNull();
        });

        it("returnerar null om listan med delar är tom", () => {
            const result = calculatePartFinishedWeights([]);

            expect(result).toBeNull();
        });
    });
});