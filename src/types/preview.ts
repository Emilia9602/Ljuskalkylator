export interface PreviewSize {
    name: string;
    meta: string;
    costPer: string;
    suggestion: string;
    custom: string | null;
    leftPer: string;
    incomplete: boolean;
}

export interface PreviewStatus {
    label: string;
    text: string;
    color: string;
}

export interface PreviewData {
    candleCount: string;
    totalWeight: string;
    totalCost: string;
    totalCostIncomplete: boolean;
    sizes: PreviewSize[];
    status: PreviewStatus[];
    missing: string[];
    notes: string[];
    fabText: string;
}