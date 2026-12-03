import { describe, expect, it } from "vitest";
import { calculateWaxAmounts } from "../calculateWaxAmounts";

describe("calculateWaxAmounts", () => {
    describe("giltiga värden", () => {
        it("beräknar rätt mängd för varje vaxtyp", () => {
            const wax = [
                { id: "1", materialId: "sojavax", ratio: "60" },
                { id: "2", materialId: "paraffin", ratio: "40" },
            ];

            const result = calculateWaxAmounts(wax, 100);

            expect(result[0].amount).toBe(60);
            expect(result[1].amount).toBe(40);
        });

        it("accepterar en proportion på noll procent", () => {
            const wax = [
                { id: "1", materialId: "sojavax", ratio: "0" },
            ];

            const result = calculateWaxAmounts(wax, 100);

            expect(result[0].ratio).toBe(0);
            expect(result[0].amount).toBe(0);
        });

        it("returnerar en tom lista när inga vaxtyper finns", () => {
            expect(calculateWaxAmounts([], 100)).toEqual([]);
        });
    });

    describe("ogiltiga proportioner", () => {
        it("returnerar null när proportionen saknas", () => {
            const wax = [
                { id: "1", materialId: "sojavax", ratio: "" },
            ];

            const result = calculateWaxAmounts(wax, 100);

            expect(result[0].amount).toBeNull();
            expect(result[0].ratio).toBeNull();
        });

        it("returnerar null när proportionen är negativ", () => {
            const wax = [
                { id: "1", materialId: "sojavax", ratio: "-10" },
            ];

            const result = calculateWaxAmounts(wax, 100);

            expect(result[0].amount).toBeNull();
            expect(result[0].ratio).toBeNull();
        });

        it("returnerar null när proportionen inte är ett giltigt tal", () => {
            const wax = [
                { id: "1", materialId: "sojavax", ratio: "abc" },
            ];

            const result = calculateWaxAmounts(wax, 100);

            expect(result[0].amount).toBeNull();
            expect(result[0].ratio).toBeNull();
        });
    });

    describe("ogiltig total vaxvikt", () => {
        it("returnerar null när den totala vaxvikten är noll", () => {
            const wax = [
                { id: "1", materialId: "sojavax", ratio: "60" },
                { id: "2", materialId: "paraffin", ratio: "40" },
            ];

            const result = calculateWaxAmounts(wax, 0);

            expect(result[0].amount).toBeNull();
            expect(result[1].amount).toBeNull();
        });

        it("returnerar null när den totala vaxvikten är negativ", () => {
            const wax = [
                { id: "1", materialId: "sojavax", ratio: "60" },
            ];

            const result = calculateWaxAmounts(wax, -100);

            expect(result[0].amount).toBeNull();
        });

        it("returnerar null när den totala vaxvikten är ogiltig", () => {
            const wax = [
                { id: "1", materialId: "sojavax", ratio: "60" },
            ];

            const result = calculateWaxAmounts(wax, NaN);

            expect(result[0].amount).toBeNull();
        });
    });
});