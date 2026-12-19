import type { Material, MaterialType, PurchaseUnit } from "../../types/material.types";
import type { MaterialListItem } from "../../components/materials/MaterialInfo";

export function mapMaterialToListItem(
    material: Material,
): MaterialListItem {
    return {
        id: material.id,
        name: material.name,
        type: material.type as MaterialType,
        purchasePrice: material.purchase_price,
        purchaseQuantity: material.purchase_quantity,
        purchaseUnit: material.purchase_unit as PurchaseUnit | null,
        density: material.density,
        containerVolume: material.container_volume,
        isArchived: material.is_archived,
    };
}
