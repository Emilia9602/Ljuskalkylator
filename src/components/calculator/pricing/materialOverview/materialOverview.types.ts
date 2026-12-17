import type { CandleSize } from "../../../../types/recipe.types";

export interface DisplayAmount {
    value: string;
    extra: string | null;
    hint?: string | null;
}

export interface SizeRow {
    size: CandleSize;
    usage: string;
    amount: DisplayAmount;
}