import { describe, expect, it } from "vitest";
import { calculatePartIngredients } from "../calculatePartIngredients";
import type { CandlePart } from "../../../types/recipe.types";

const createPart = (
    overrides: Partial<CandlePart> = {},
): CandlePart => ({
    id: "part-1",
    name: "Testlager",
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

describe("calculatePartIngredients", () => {
    describe("giltiga beräkningar", () => {
        it("beräknar ingredienser för ett doftfritt ljus", () => {
            const result = calculatePartIngredients(
                [createPart()],
                100,
                8,
                false,
            );

            expect(result).not.toBeNull();
            expect(result![0].finishedWeight).toBe(100);
            expect(result![0].waxWeight).toBe(100);
            expect(result![0].fragranceWeight).toBe(0);
            expect(result![0].dyeWeight).toBe(0);
            expect(result![0].waxAmounts[0].amount).toBe(100);
        });

        it("fördelar ingredienser mellan flera lager", () => {
            const parts = [
                createPart({
                    id: "top",
                    name: "Topplager",
                    amount: "60",
                }),
                createPart({
                    id: "bottom",
                    name: "Bottenlager",
                    amount: "40",
                }),
            ];

            const result = calculatePartIngredients(
                parts,
                200,
                0,
                false,
            );

            expect(result).not.toBeNull();
            expect(result![0].finishedWeight).toBe(120);
            expect(result![1].finishedWeight).toBe(80);
            expect(result![0].waxWeight).toBe(120);
            expect(result![1].waxWeight).toBe(80);
        });

        it("fördelar doften mellan flera lager efter deras färdiga vikt", () => {
            const parts = [
                createPart({
                    id: "top",
                    amount: "60",
                }),
                createPart({
                    id: "bottom",
                    amount: "40",
                }),
            ];

            const result = calculatePartIngredients(
                parts,
                200,
                10,
                true,
            );

            expect(result).not.toBeNull();

            expect(result![0].finishedWeight).toBe(120);
            expect(result![1].finishedWeight).toBe(80);

            expect(result![0].fragranceWeight).toBeCloseTo(10.9091, 3);
            expect(result![1].fragranceWeight).toBeCloseTo(7.2727, 3);

            expect(result![0].waxWeight).toBeCloseTo(109.0909, 3);
            expect(result![1].waxWeight).toBeCloseTo(72.7273, 3);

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

        it("beräknar vax och doft för ett ljus med doft", () => {
            const result = calculatePartIngredients(
                [createPart()],
                100,
                10,
                true,
            );

            expect(result).not.toBeNull();
            expect(result![0].waxWeight).toBeCloseTo(90.9091);
            expect(result![0].fragranceWeight).toBeCloseTo(9.0909);
        });

        it("hanterar lager med både procent och gram", () => {
            const parts = [
                createPart({
                    id: "top",
                    amount: "60",
                    unit: "pct",
                }),
                createPart({
                    id: "bottom",
                    amount: "40",
                    unit: "g",
                }),
            ];

            const result = calculatePartIngredients(
                parts,
                100,
                0,
                false,
            );

            expect(result).not.toBeNull();

            expect(result![0].finishedWeight).toBe(60);
            expect(result![0].waxWeight).toBe(60);

            expect(result![1].finishedWeight).toBe(40);
            expect(result![1].waxWeight).toBe(40);
        });

        it("omvandlar färgämne från ml till gram med hjälp av densitet", () => {
            const part = createPart({
                dyes: [
                    {
                        id: "dye-1",
                        materialId: "red-dye",
                        amount: "5",
                        unit: "ml",
                    },
                ],
            });

            const result = calculatePartIngredients(
                [part],
                100,
                0,
                false,
                {
                    fragrance: null,
                    dyes: {
                        "red-dye": 1.2,
                    },
                },
            );

            expect(result).not.toBeNull();
            expect(result![0].waxWeight).toBeCloseTo(94);
            expect(result![0].dyeWeight).toBeCloseTo(6);
            expect(result![0].dyeAmounts[0].weight).toBeCloseTo(6);
            expect(result![0].dyeAmounts[0].volume).toBeCloseTo(5);
        });

        it("omvandlar doftolja från ml till gram och visar resultatet i ml", () => {
            const part = createPart({
                fragranceMode: "ml",
                fragranceValue: "10",
            });

            const result = calculatePartIngredients(
                [part],
                100,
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
    });

    describe("ogiltiga värden", () => {
        it("returnerar null om en del saknar mängd", () => {
            const result = calculatePartIngredients(
                [createPart({ amount: "" })],
                100,
                0,
                false,
            );

            expect(result).toBeNull();
        });

        it("returnerar null om den färdiga ljusvikten saknas", () => {
            const result = calculatePartIngredients(
                [createPart()],
                0,
                0,
                false,
            );

            expect(result).toBeNull();
        });

        it("returnerar null om receptet saknar delar", () => {
            const result = calculatePartIngredients(
                [],
                100,
                0,
                false,
            );

            expect(result).toBeNull();
        });

        it("returnerar null om en dels mängd är negativ", () => {
            const result = calculatePartIngredients(
                [createPart({ amount: "-10" })],
                100,
                0,
                false,
            );

            expect(result).toBeNull();
        });

        it("returnerar null om en dels mängd innehåller ogiltig text", () => {
            const result = calculatePartIngredients(
                [createPart({ amount: "abc" })],
                100,
                0,
                false,
            );

            expect(result).toBeNull();
        });

        it("returnerar null om den totala färdiga vikten är negativ", () => {
            const result = calculatePartIngredients(
                [createPart()],
                -100,
                0,
                false,
            );

            expect(result).toBeNull();
        });

        it("returnerar null när färgämne anges i ml utan densitet", () => {
            const part = createPart({
                dyes: [
                    {
                        id: "dye-1",
                        materialId: "red-dye",
                        amount: "5",
                        unit: "ml",
                    },
                ],
            });

            const result = calculatePartIngredients(
                [part],
                100,
                0,
                false,
            );

            expect(result).toBeNull();
        });
    });
});