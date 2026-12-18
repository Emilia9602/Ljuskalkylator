import { describe, expect, it } from "vitest";
import { calculateFragranceDistribution } from "../calculateFragranceDistribution";

describe("calculateFragranceDistribution", () => {
    const expectedPartCount = 2;

    const validParts = [
        { waxWeight: 100, fragranceWeight: 4 },
        { waxWeight: 100, fragranceWeight: 4 },
    ];

    it("returns complete when fragrance distribution matches the target exactly", () => {
        const result = calculateFragranceDistribution(
            "4",
            validParts,
            expectedPartCount,
        );

        expect(result).toEqual({
            status: "complete",
            targetWeight: 8,
            difference: 0,
        });
    });

    it("returns complete when the difference is within the tolerance", () => {
        const result = calculateFragranceDistribution(
            "4",
            [
                { waxWeight: 100, fragranceWeight: 3.98 },
                { waxWeight: 100, fragranceWeight: 4 },
            ],
            expectedPartCount,
        );

        expect(result?.status).toBe("complete");
        expect(result?.difference).toBeCloseTo(0.02);
    });

    it("returns under when too little fragrance has been distributed", () => {
        const result = calculateFragranceDistribution(
            "4",
            [
                { waxWeight: 100, fragranceWeight: 3 },
                { waxWeight: 100, fragranceWeight: 3 },
            ],
            expectedPartCount,
        );

        expect(result).toEqual({
            status: "under",
            targetWeight: 8,
            difference: 2,
        });
    });

    it("returns over when too much fragrance has been distributed", () => {
        const result = calculateFragranceDistribution(
            "4",
            [
                { waxWeight: 100, fragranceWeight: 5 },
                { waxWeight: 100, fragranceWeight: 5 },
            ],
            expectedPartCount,
        );

        expect(result).toEqual({
            status: "over",
            targetWeight: 8,
            difference: 2,
        });
    });

    it("returns null when the percentage is empty", () => {
        expect(
            calculateFragranceDistribution(
                "",
                validParts,
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when the percentage contains only whitespace", () => {
        expect(
            calculateFragranceDistribution(
                "   ",
                validParts,
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when parts are null", () => {
        expect(
            calculateFragranceDistribution(
                "4",
                null,
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when parts are empty", () => {
        expect(
            calculateFragranceDistribution(
                "4",
                [],
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when the number of parts does not match the expected count", () => {
        expect(
            calculateFragranceDistribution(
                "4",
                validParts,
                3,
            ),
        ).toBeNull();
    });

    it("returns null when the percentage is not a valid number", () => {
        expect(
            calculateFragranceDistribution(
                "abc",
                validParts,
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when the percentage is negative", () => {
        expect(
            calculateFragranceDistribution(
                "-4",
                validParts,
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("accepts zero percent fragrance", () => {
        const result = calculateFragranceDistribution(
            "0",
            [
                { waxWeight: 100, fragranceWeight: 0 },
                { waxWeight: 100, fragranceWeight: 0 },
            ],
            expectedPartCount,
        );

        expect(result).toEqual({
            status: "complete",
            targetWeight: 0,
            difference: 0,
        });
    });

    it("returns null when a wax weight is zero", () => {
        expect(
            calculateFragranceDistribution(
                "4",
                [
                    { waxWeight: 0, fragranceWeight: 0 },
                    { waxWeight: 100, fragranceWeight: 4 },
                ],
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when a wax weight is negative", () => {
        expect(
            calculateFragranceDistribution(
                "4",
                [
                    { waxWeight: -100, fragranceWeight: 0 },
                    { waxWeight: 100, fragranceWeight: 4 },
                ],
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when a wax weight is not finite", () => {
        expect(
            calculateFragranceDistribution(
                "4",
                [
                    { waxWeight: Number.NaN, fragranceWeight: 0 },
                    { waxWeight: 100, fragranceWeight: 4 },
                ],
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when a fragrance weight is negative", () => {
        expect(
            calculateFragranceDistribution(
                "4",
                [
                    { waxWeight: 100, fragranceWeight: -1 },
                    { waxWeight: 100, fragranceWeight: 4 },
                ],
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when a fragrance weight is not finite", () => {
        expect(
            calculateFragranceDistribution(
                "4",
                [
                    { waxWeight: 100, fragranceWeight: Number.POSITIVE_INFINITY },
                    { waxWeight: 100, fragranceWeight: 4 },
                ],
                expectedPartCount,
            ),
        ).toBeNull();
    });

    it("returns null when the calculated target weight is not finite", () => {
        expect(
            calculateFragranceDistribution(
                "1e308",
                [
                    { waxWeight: 1e308, fragranceWeight: 0 },
                    { waxWeight: 1e308, fragranceWeight: 0 },
                ],
                expectedPartCount,
            ),
        ).toBeNull();
    });
});
