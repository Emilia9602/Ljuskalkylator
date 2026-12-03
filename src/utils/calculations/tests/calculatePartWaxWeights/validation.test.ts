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

describe("validering av färdig vikt", () => {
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
});