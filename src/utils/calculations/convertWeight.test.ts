import { describe, expect, it } from "vitest";
import {
    convertGramsToMilliliters,
    convertMillilitersToGrams,
} from "./convertWeight";

describe("convertGramsToMilliliters", () => {
    it("converts grams to milliliters", () => {
        expect(convertGramsToMilliliters(100, 0.8)).toBe(125);
    });

    it("returns zero when the amount is zero", () => {
        expect(convertGramsToMilliliters(0, 0.8)).toBe(0);
    });

    it("returns null for zero or negative density", () => {
        expect(convertGramsToMilliliters(100, 0)).toBeNull();
        expect(convertGramsToMilliliters(100, -0.8)).toBeNull();
    });

    it("returns null for negative or invalid amounts", () => {
        expect(convertGramsToMilliliters(-100, 0.8)).toBeNull();
        expect(convertGramsToMilliliters(NaN, 0.8)).toBeNull();
    });
});

describe("convertMillilitersToGrams", () => {
    it("converts milliliters to grams", () => {
        expect(convertMillilitersToGrams(125, 0.8)).toBe(100);
    });

    it("returns zero when the amount is zero", () => {
        expect(convertMillilitersToGrams(0, 0.8)).toBe(0);
    });

    it("returns null for zero or negative density", () => {
        expect(convertMillilitersToGrams(100, 0)).toBeNull();
        expect(convertMillilitersToGrams(100, -0.8)).toBeNull();
    });

    it("returns null for negative or invalid amounts", () => {
        expect(convertMillilitersToGrams(-100, 0.8)).toBeNull();
        expect(convertMillilitersToGrams(100, Infinity)).toBeNull();
    });
});