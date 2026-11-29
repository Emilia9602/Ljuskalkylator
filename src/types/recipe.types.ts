export type CalculationMode = "perCandle" | "totalMass";

export type PartType = "layer" | "decoration";

export type PartUnit = "pct" | "g";

export interface CandlePart {
    id: string;
    name: string;
    type: PartType;
    amount: string;
    unit: PartUnit;
    sourceTemplateId: string | null;
    sourceTemplateName: string | null;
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
}

export interface SizesRecipe {
    calculationMode: CalculationMode;
    totalMass: string;
    sizes: CandleSize[];
}