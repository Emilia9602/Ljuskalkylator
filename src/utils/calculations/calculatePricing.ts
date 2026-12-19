import type {
    CandlePricing,
    PricingMethod,
} from "../../types/recipe.types";
import type { CostStatus, SizeCost } from "./calculateCosts";

export type PricingCalculationStatus =
    | "complete"
    | "incomplete"
    | "invalid";

export interface PricingCalculation {
    status: PricingCalculationStatus;
    incomplete: boolean;
    error: string | null;

    costPerCandle: number | null;

    recommendedPriceExclVat: number | null;
    recommendedPriceInclVat: number | null;

    sellingPriceExclVat: number | null;
    sellingPriceInclVat: number | null;
    usesCustomPrice: boolean;

    remainingAmount: number | null;
    remainingPercentage: number | null;

    knownRemainingAmount: number | null;
    knownRemainingPercentage: number | null;
    remainingIsUpperBound: boolean;
}

interface ParsedPricing {
    method: PricingMethod;
    markup: number | null;
    margin: number | null;
    vat: number | null;
    customPrice: number | null;
    customBasis: CandlePricing["customBasis"];
    recommendationIsValid: boolean;
    customPriceIsValid: boolean;
    hasInvalidInput: boolean;
    error: string | null;
}

function parseNumber(value: string): number | null {
    if (value.trim() === "") return null;

    const parsed = Number(value.replace(",", "."));

    return Number.isFinite(parsed) ? parsed : null;
}

function parsePricing(pricing: CandlePricing): ParsedPricing {
    const markup = parseNumber(pricing.markup);
    const margin = parseNumber(pricing.margin);
    const vatValue = parseNumber(pricing.vat);
    const customPrice = parseNumber(pricing.customPrice);

    const hasMarkupInput = pricing.markup.trim() !== "";
    const hasMarginInput = pricing.margin.trim() !== "";
    const hasVatInput = pricing.vat.trim() !== "";
    const hasCustomPriceInput = pricing.customPrice.trim() !== "";

    const invalidMarkup =
        pricing.method === "markup" &&
        hasMarkupInput &&
        (markup === null || markup < 0);

    const invalidMargin =
        pricing.method === "margin" &&
        hasMarginInput &&
        (margin === null || margin < 0 || margin >= 100);

    const invalidVat =
        hasVatInput &&
        (vatValue === null || vatValue < 0);

    const customPriceIsValid =
        hasCustomPriceInput &&
        customPrice !== null &&
        customPrice > 0;

    const invalidCustomPrice =
        hasCustomPriceInput && !customPriceIsValid;

    const error =
        invalidMarkup
            ? "Påslaget måste vara ett giltigt, icke-negativt tal."
            : invalidMargin
                ? "Marginalen måste vara ett giltigt tal mellan 0 och 100 %."
                : invalidVat
                    ? "Momsen måste vara ett giltigt, icke-negativt tal."
                    : invalidCustomPrice
                        ? "Det manuella försäljningspriset måste vara större än 0."
                        : null;

    const vat =
        vatValue !== null && vatValue >= 0
            ? vatValue
            : null;

    const recommendationIsValid =
        pricing.method === "markup"
            ? markup !== null && markup >= 0
            : margin !== null && margin >= 0 && margin < 100;

    return {
        method: pricing.method,
        markup,
        margin,
        vat,
        customPrice: customPriceIsValid ? customPrice : null,
        customBasis: pricing.customBasis,
        recommendationIsValid,
        customPriceIsValid,
        hasInvalidInput:
            invalidMarkup ||
            invalidMargin ||
            invalidVat ||
            invalidCustomPrice,
        error,
    };
}

function calculateRecommendedPrice(
    costPerCandle: number,
    pricing: ParsedPricing,
): number | null {
    if (!pricing.recommendationIsValid) {
        return null;
    }

    if (
        pricing.method === "markup" &&
        pricing.markup !== null
    ) {
        return costPerCandle * (1 + pricing.markup / 100);
    }

    if (
        pricing.method === "margin" &&
        pricing.margin !== null
    ) {
        return costPerCandle / (1 - pricing.margin / 100);
    }

    return null;
}

function calculateSellingPrice(
    pricing: ParsedPricing,
): {
    exclVat: number | null;
    inclVat: number | null;
} {
    if (pricing.customPrice === null) {
        return {
            exclVat: null,
            inclVat: null,
        };
    }

    if (pricing.customBasis === "inclVat") {
        return {
            exclVat:
                pricing.vat !== null
                    ? pricing.customPrice / (1 + pricing.vat / 100)
                    : null,
            inclVat: pricing.customPrice,
        };
    }

    return {
        exclVat: pricing.customPrice,
        inclVat:
            pricing.vat !== null
                ? pricing.customPrice * (1 + pricing.vat / 100)
                : null,
    };
}

function calculateVatInclusivePrice(
    priceExclVat: number | null,
    vat: number | null,
): number | null {
    if (priceExclVat === null || vat === null) {
        return null;
    }

    return priceExclVat * (1 + vat / 100);
}

function calculateRemainingPercentage(
    remainingAmount: number | null,
    sellingPriceExclVat: number | null,
): number | null {
    if (
        remainingAmount === null ||
        sellingPriceExclVat === null ||
        sellingPriceExclVat <= 0
    ) {
        return null;
    }

    return (remainingAmount / sellingPriceExclVat) * 100;
}

export function calculatePricing(
    pricing: CandlePricing,
    sizeCost: SizeCost,
): PricingCalculation {
    const parsedPricing = parsePricing(pricing);

    const costStatus: CostStatus = sizeCost.status;

    const complete =
        costStatus === "complete" &&
        sizeCost.costPerCandle !== null;

    const costPerCandle = complete
        ? sizeCost.costPerCandle
        : null;

    // En kostnad är känd när minst en materialrad har
    // en beräknad kostnad. Även en känd kostnad på 0 kr räknas.
    const hasKnownCost =
        complete ||
        sizeCost.materials.some(
            (material) => material.costPerCandle !== null,
        );

    const knownCostPerCandle = complete
        ? costPerCandle
        : hasKnownCost
            ? sizeCost.knownCostPerCandle
            : null;

    const recommendedPriceExclVat =
        knownCostPerCandle !== null
            ? calculateRecommendedPrice(
                knownCostPerCandle,
                parsedPricing,
            )
            : null;

    const recommendedPriceInclVat =
        calculateVatInclusivePrice(
            recommendedPriceExclVat,
            parsedPricing.vat,
        );

    const customSellingPrice =
        calculateSellingPrice(parsedPricing);

    const usesCustomPrice =
        parsedPricing.customPriceIsValid;

    const sellingPriceExclVat = usesCustomPrice
        ? customSellingPrice.exclVat
        : recommendedPriceExclVat;

    const sellingPriceInclVat = usesCustomPrice
        ? customSellingPrice.inclVat
        : recommendedPriceInclVat;

    const remainingAmount =
        complete &&
            sellingPriceExclVat !== null &&
            costPerCandle !== null
            ? sellingPriceExclVat - costPerCandle
            : null;

    const remainingPercentage =
        calculateRemainingPercentage(
            remainingAmount,
            sellingPriceExclVat,
        );

    const knownRemainingAmount =
        !complete &&
            hasKnownCost &&
            sellingPriceExclVat !== null &&
            knownCostPerCandle !== null
            ? sellingPriceExclVat - knownCostPerCandle
            : null;

    const knownRemainingPercentage =
        calculateRemainingPercentage(
            knownRemainingAmount,
            sellingPriceExclVat,
        );

    const status: PricingCalculationStatus =
        parsedPricing.hasInvalidInput
            ? "invalid"
            : complete
                ? "complete"
                : "incomplete";

    return {
        status,
        incomplete: !complete,
        error: parsedPricing.error,

        costPerCandle,

        recommendedPriceExclVat,
        recommendedPriceInclVat,

        sellingPriceExclVat,
        sellingPriceInclVat,
        usesCustomPrice,

        remainingAmount,
        remainingPercentage,

        knownRemainingAmount,
        knownRemainingPercentage,
        remainingIsUpperBound:
            !complete &&
            hasKnownCost &&
            knownRemainingAmount !== null,
    };
}
