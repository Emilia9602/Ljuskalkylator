import type { SizesRecipe } from "../types/recipe.types";
import type { MaterialCostSource } from "./calculations/calculateCosts";

export type MaterialGroupKey =
    | "wax"
    | "fragrance"
    | "dye"
    | "wick"
    | "container";

export interface CollectedMaterial {
    materialId: string;
    name: string;
    usedIn: string[];
}

export interface CollectedMaterialGroup {
    key: MaterialGroupKey;
    title: string;
    materials: CollectedMaterial[];
}

export function collectMaterials(
    recipe: SizesRecipe,
    materials: MaterialCostSource[],
): CollectedMaterialGroup[] {
    const groups: CollectedMaterialGroup[] = [
        { key: "wax", title: "Vax", materials: [] },
        { key: "fragrance", title: "Doftolja", materials: [] },
        { key: "dye", title: "Färgämnen", materials: [] },
        { key: "wick", title: "Vekar", materials: [] },
        { key: "container", title: "Behållare", materials: [] },
    ];

    function findMaterial(
        materialId: string | null,
        type: MaterialGroupKey,
    ) {
        if (!materialId) return undefined;

        return materials.find(
            (material) =>
                material.material_id === materialId &&
                material.type === type,
        );
    }

    function addMaterial(
        groupKey: MaterialGroupKey,
        materialId: string | null,
        name: string | undefined,
        usedIn: string,
    ) {
        if (!materialId || !name) return;

        const group = groups.find((item) => item.key === groupKey);
        if (!group) return;

        const existingMaterial = group.materials.find(
            (material) => material.materialId === materialId,
        );

        if (existingMaterial) {
            if (!existingMaterial.usedIn.includes(usedIn)) {
                existingMaterial.usedIn.push(usedIn);
            }
        } else {
            group.materials.push({
                materialId,
                name,
                usedIn: [usedIn],
            });
        }
    }

    recipe.sizes.forEach((size) => {
        size.parts.forEach((part) => {
            const usedIn = `${size.name} · ${part.name}`;

            // Vax
            part.wax.forEach((wax) => {
                const material = findMaterial(wax.materialId, "wax");

                addMaterial("wax", wax.materialId, material?.name, usedIn);
            });

            // Färgämnen
            part.dyes.forEach((dye) => {
                const material = findMaterial(dye.materialId, "dye");

                addMaterial("dye", dye.materialId, material?.name, usedIn);
            });
        });

        // Vekar
        size.wicks.forEach((wick) => {
            const material = findMaterial(wick.materialId, "wick");

            addMaterial(
                "wick",
                wick.materialId,
                material?.name,
                size.name,
            );
        });

        // Behållare
        const container = findMaterial(size.containerId, "container");

        addMaterial(
            "container",
            size.containerId,
            container?.name,
            size.name,
        );
    });

    // Doftolja är gemensam för receptet.
    if (recipe.hasFragrance && recipe.fragranceMaterialId) {
        const fragrance = findMaterial(
            recipe.fragranceMaterialId,
            "fragrance",
        );

        recipe.sizes.forEach((size) => {
            addMaterial(
                "fragrance",
                recipe.fragranceMaterialId,
                fragrance?.name,
                size.name,
            );
        });
    }

    return groups;
}