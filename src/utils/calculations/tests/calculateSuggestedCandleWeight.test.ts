import { describe, expect, it } from "vitest";
import { calculateSuggestedCandleWeight } from "../calculateSuggestedCandleWeight";
import type { CandleSize } from "../../../types/recipe.types";
import type { MaterialDensities } from "../calculatePartWaxWeights";

function createSize(
    overrides: Partial<CandleSize> = {},
): CandleSize {
    return {
        id: "size-1",
        name: "Litet ljus",
        quantity: "1",
        containerId: "glasburk-120",
        fillPercentage: "100",
        weightPerCandle: "100",
        manualWeightTotalMode: null,
        fragrancePercentage: "8",
        parts: [
            {
                id: "part-1",
                name: "Huvudlager",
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
            },
        ],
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
    };
}

const densities: MaterialDensities = {
    fragrance: null,
    dyes: {},
    waxes: {
        sojavax: 0.8,
        paraffin: 0.5,
        gelevax: 0.9,
    },
};

const containerVolumes: Record<string, number> = {
    "glasburk-120": 120,
    "glasburk-200": 200,
};

function calculateSuggestedWeight(
    size: CandleSize,
    materialDensities: MaterialDensities = densities,
): number | null {
    const containerVolume = size.containerId
        ? containerVolumes[size.containerId] ?? null
        : null;

    return calculateSuggestedCandleWeight(
        size,
        materialDensities,
        containerVolume,
    );
}

describe("calculateSuggestedCandleWeight", () => {
    describe("grundberäkningar", () => {
        it("beräknar vikten utifrån behållarens volym och vaxets densitet", () => {
            const size = createSize();

            const result = calculateSuggestedWeight(size);

            expect(result).toBeCloseTo(96);
        });

        it("tar hänsyn till behållarens fyllnadsgrad", () => {
            const size = createSize({
                fillPercentage: "50",
            });

            const result = calculateSuggestedWeight(size);

            expect(result).toBeCloseTo(48);
        });

        it("beräknar densiteten för en blandning av flera vaxtyper", () => {
            const size = createSize({
                parts: [
                    {
                        id: "part-1",
                        name: "Huvudlager",
                        type: "layer",
                        amount: "100",
                        unit: "pct",
                        sourceTemplateId: null,
                        sourceTemplateName: null,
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
                        dyes: [],
                        fragranceValue: "",
                        fragranceMode: "auto",
                    },
                ],
            });

            const result = calculateSuggestedWeight(size);

            expect(result).toBeCloseTo(77.4193548);
        });

        it("tar hänsyn till olika vaxblandningar i flera lager", () => {
            const size = createSize({
                parts: [
                    {
                        id: "part-1",
                        name: "Första lagret",
                        type: "layer",
                        amount: "50",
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
                    },
                    {
                        id: "part-2",
                        name: "Andra lagret",
                        type: "layer",
                        amount: "50",
                        unit: "pct",
                        sourceTemplateId: null,
                        sourceTemplateName: null,
                        wax: [
                            {
                                id: "wax-2",
                                materialId: "paraffin",
                                ratio: "100",
                            },
                        ],
                        dyes: [],
                        fragranceValue: "",
                        fragranceMode: "auto",
                    },
                ],
            });

            const result = calculateSuggestedWeight(size);

            expect(result).toBeCloseTo(73.8461538);
        });

        it("hanterar en behållare med större volym", () => {
            const size = createSize({
                containerId: "glasburk-200",
            });

            const result = calculateSuggestedWeight(size);

            expect(result).toBeCloseTo(160);
        });
    });

    describe("ogiltiga värden", () => {
        it("returnerar null när behållare saknas", () => {
            const size = createSize({
                containerId: null,
            });

            expect(calculateSuggestedWeight(size)).toBeNull();
        });

        it("returnerar null när behållaren saknar registrerad volym", () => {
            const size = createSize({
                containerId: "glasburk-utan-volym",
            });

            expect(calculateSuggestedWeight(size)).toBeNull();
        });

        it("returnerar null när fyllnadsgraden är ogiltig", () => {
            const size = createSize({
                fillPercentage: "120",
            });

            expect(calculateSuggestedWeight(size)).toBeNull();
        });

        it("returnerar null när fyllnadsgraden är noll", () => {
            const size = createSize({
                fillPercentage: "0",
            });

            expect(calculateSuggestedWeight(size)).toBeNull();
        });

        it("returnerar null när storleken saknar delar", () => {
            const size = createSize({
                parts: [],
            });

            expect(calculateSuggestedWeight(size)).toBeNull();
        });

        it("returnerar null när en del saknar vax", () => {
            const size = createSize({
                parts: [
                    {
                        ...createSize().parts[0],
                        wax: [],
                    },
                ],
            });

            expect(calculateSuggestedWeight(size)).toBeNull();
        });

        it("returnerar null när en vaxtyp saknar densitet", () => {
            const size = createSize();

            const missingDensity: MaterialDensities = {
                ...densities,
                waxes: {
                    ...densities.waxes,
                    sojavax: null,
                },
            };

            expect(
                calculateSuggestedWeight(size, missingDensity),
            ).toBeNull();
        });

        it("returnerar null när vaxproportionerna inte summerar till 100 procent", () => {
            const size = createSize({
                parts: [
                    {
                        ...createSize().parts[0],
                        wax: [
                            {
                                id: "wax-1",
                                materialId: "sojavax",
                                ratio: "60",
                            },
                        ],
                    },
                ],
            });

            expect(calculateSuggestedWeight(size)).toBeNull();
        });

        it("returnerar null när delarnas proportioner inte summerar till 100 procent", () => {
            const size = createSize({
                parts: [
                    {
                        ...createSize().parts[0],
                        amount: "80",
                    },
                ],
            });

            expect(calculateSuggestedWeight(size)).toBeNull();
        });

        it("returnerar null när en del inte använder procent som enhet", () => {
            const size = createSize({
                parts: [
                    {
                        ...createSize().parts[0],
                        unit: "g",
                    },
                ],
            });

            expect(calculateSuggestedWeight(size)).toBeNull();
        });
    });
});
