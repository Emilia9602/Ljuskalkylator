import type { MaterialType } from "../../types/material.types";
import type { MaterialListItem } from "../../components/materials/MaterialInfo";

export function getMaterialTypeLabel(type: MaterialType): string {
    const labels: Record<MaterialType, string> = {
        wax: "Vax",
        fragrance: "Doftolja",
        dye: "Färgämne",
        wick: "Veke",
        container: "Behållare",
    };

    return labels[type];
}

export function getUnitCost(material: MaterialListItem): number | null {
    if (
        material.purchasePrice === null ||
        material.purchaseQuantity === null ||
        material.purchaseQuantity <= 0
    ) {
        return null;
    }

    return material.purchasePrice / material.purchaseQuantity;
}

export function getMaterialActionError(error: unknown): string {
    if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23503"
    ) {
        return "Materialet används i ett eller flera recept eller mallar och kan därför inte tas bort permanent. Du kan arkivera det i stället.";
    }

    return "Åtgärden kunde inte genomföras. Försök igen.";
}
