export type CalculationMode = "perCandle" | "totalMass";

export type PartType = "layer" | "decoration";

export type PartUnit = "pct" | "g";

export type IngredientUnit = "pct" | "g" | "ml";

export type FragranceMode = "pct" | "g" | "ml" | "auto";

export type PricingMethod = "markup" | "margin";

export type CustomPriceBasis = "inclVat" | "exclVat";

export interface CandlePricing {
    method: PricingMethod;
    markup: string;
    margin: string;
    vat: string;
    customPrice: string;
    customBasis: CustomPriceBasis;
}

export interface PartWax {
    id: string;
    materialId: string | null;
    ratio: string;
}

export interface PartDye {
    id: string;
    materialId: string | null;
    amount: string;
    unit: IngredientUnit;
}

export interface CandlePart {
    id: string;
    name: string;
    type: PartType;
    amount: string;
    unit: PartUnit;
    sourceTemplateId: string | null;
    sourceTemplateName: string | null;

    // Ingredienser
    wax: PartWax[];
    dyes: PartDye[];

    // Doftfördelning
    fragranceValue: string;
    fragranceMode: FragranceMode;
}

export interface CandleSize {
    id: string;
    name: string;
    quantity: string;
    containerId: string | null;
    fillPercentage: string;
    weightPerCandle: string;
    manualWeightTotalMode: string | null;
    fragrancePercentage: string;
    parts: CandlePart[];
    wicks: CandleWick[];
    pricing: CandlePricing;
}

export interface SizesRecipe {
    calculationMode: CalculationMode;
    totalMass: string;
    sizes: CandleSize[];

    // Gemensamma doftinställningar för receptet
    hasFragrance: boolean;
    fragranceMaterialId: string | null;
}

export interface CandleWick {
    id: string;
    materialId: string | null;
    quantity: string;
}