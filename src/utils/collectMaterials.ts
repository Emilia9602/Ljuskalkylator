import type { SizesRecipe } from "../types/recipe.types";
import {
    mockContainers,
    mockDyes,
    mockFragrances,
    mockWaxes,
    mockWicks,
} from "../data/mockMaterials";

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
): CollectedMaterialGroup[] {
    const groups: CollectedMaterialGroup[] = [
        { key: "wax", title: "Vax", materials: [] },
        { key: "fragrance", title: "Doftolja", materials: [] },
        { key: "dye", title: "Färgämnen", materials: [] },
        { key: "wick", title: "Vekar", materials: [] },
        { key: "container", title: "Behållare", materials: [] },
    ];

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
                const material = mockWaxes.find(
                    (item) => item.id === wax.materialId,
                );

                addMaterial("wax", wax.materialId, material?.name, usedIn);
            });

            // Färgämnen
            part.dyes.forEach((dye) => {
                const material = mockDyes.find(
                    (item) => item.id === dye.materialId,
                );

                addMaterial("dye", dye.materialId, material?.name, usedIn);
            });
        });

        // Vekar
        size.wicks.forEach((wick) => {
            const material = mockWicks.find(
                (item) => item.id === wick.materialId,
            );

            addMaterial(
                "wick",
                wick.materialId,
                material?.name,
                size.name,
            );
        });

        // Behållare
        const container = mockContainers.find(
            (item) => item.id === size.containerId,
        );

        addMaterial(
            "container",
            size.containerId,
            container?.name,
            size.name,
        );
    });

    // Doftolja är gemensam för receptet.
    if (recipe.hasFragrance && recipe.fragranceMaterialId) {
        const fragrance = mockFragrances.find(
            (item) => item.id === recipe.fragranceMaterialId,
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