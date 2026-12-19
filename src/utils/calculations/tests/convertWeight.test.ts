import { describe, expect, it } from "vitest";
import {
    convertGramsToMilliliters,
    convertMillilitersToGrams,
} from "../convertWeight";

describe("omvandling från gram till milliliter", () => {
    it("omvandlar gram till milliliter", () => {
        expect(convertGramsToMilliliters(100, 0.8)).toBe(125);
    });

    it("returnerar noll när mängden är noll", () => {
        expect(convertGramsToMilliliters(0, 0.8)).toBe(0);
    });

    it("behåller decimalprecision vid omvandling", () => {
        expect(convertGramsToMilliliters(1, 0.86)).toBe(1 / 0.86);
    });

    it("returnerar null vid noll eller negativ densitet", () => {
        expect(convertGramsToMilliliters(100, 0)).toBeNull();
        expect(convertGramsToMilliliters(100, -0.8)).toBeNull();
    });

    it("returnerar null vid negativa eller ogiltiga mängder", () => {
        expect(convertGramsToMilliliters(-100, 0.8)).toBeNull();
        expect(convertGramsToMilliliters(NaN, 0.8)).toBeNull();
    });
});

describe("omvandling från milliliter till gram", () => {
    it("omvandlar milliliter till gram", () => {
        expect(convertMillilitersToGrams(125, 0.8)).toBe(100);
    });

    it("returnerar noll när mängden är noll", () => {
        expect(convertMillilitersToGrams(0, 0.8)).toBe(0);
    });

    it("behåller decimalprecision vid omvandling", () => {
        expect(convertMillilitersToGrams(1.25, 0.86)).toBe(1.25 * 0.86);
    });

    it("returnerar null vid noll eller negativ densitet", () => {
        expect(convertMillilitersToGrams(100, 0)).toBeNull();
        expect(convertMillilitersToGrams(100, -0.8)).toBeNull();
    });

    it("returnerar null vid negativa eller ogiltiga mängder", () => {
        expect(convertMillilitersToGrams(-100, 0.8)).toBeNull();
        expect(convertMillilitersToGrams(100, Infinity)).toBeNull();
    });
});