import { useMemo, useState } from "react";
import type { MaterialType } from "../../types/material.types";
import type { MaterialListItem } from "../../components/materials/MaterialInfo";
import type {
    MaterialView,
    SortOption,
} from "../../components/materials/MaterialsFilters";
import {
    getMaterialTypeLabel,
    getUnitCost,
} from "../../utils/materials/materialHelpers";
import { getMissingInfo } from "../../components/materials/MaterialInfo";

interface UseMaterialListProps {
    materials: MaterialListItem[];
}

export function useMaterialList({
    materials,
}: UseMaterialListProps) {
    const [search, setSearch] = useState("");
    const [selectedType, setSelectedType] =
        useState<MaterialType | "all">("all");
    const [view, setView] = useState<MaterialView>("active");
    const [sort, setSort] = useState<SortOption>("name");

    // Antal aktiva och arkiverade material.
    const activeCount = materials.filter(
        (material) => !material.isArchived,
    ).length;

    const archivedCount = materials.filter(
        (material) => material.isArchived,
    ).length;

    // Antal material per typ i vald vy.
    const typeCounts = useMemo(() => {
        return Object.fromEntries(
            ["wax", "fragrance", "dye", "wick", "container"].map((type) => [
                type,
                materials.filter(
                    (material) =>
                        material.type === type &&
                        material.isArchived === (view === "archived"),
                ).length,
            ]),
        ) as Record<MaterialType, number>;
    }, [materials, view]);

    // Filtrera och sortera material.
    const visibleMaterials = useMemo(() => {
        const filtered = materials.filter((material) => {
            const matchesView =
                material.isArchived === (view === "archived");

            const matchesType =
                selectedType === "all" ||
                material.type === selectedType;

            const matchesSearch = material.name
                .toLowerCase()
                .includes(search.trim().toLowerCase());

            return matchesView && matchesType && matchesSearch;
        });

        return filtered.sort((a, b) => {
            if (sort === "name") {
                return a.name.localeCompare(b.name, "sv");
            }

            if (sort === "type") {
                return (
                    getMaterialTypeLabel(a.type).localeCompare(
                        getMaterialTypeLabel(b.type),
                        "sv",
                    ) || a.name.localeCompare(b.name, "sv")
                );
            }

            const aCost = getUnitCost(a);
            const bCost = getUnitCost(b);

            if (aCost === null && bCost === null) return 0;
            if (aCost === null) return 1;
            if (bCost === null) return -1;

            return sort === "highest"
                ? bCost - aCost
                : aCost - bCost;
        });
    }, [materials, view, selectedType, search, sort]);

    // Antal aktiva material som saknar uppgifter.
    const materialsWithMissingInformation = materials.filter(
        (material) =>
            !material.isArchived &&
            getMissingInfo(material).length > 0,
    ).length;

    // Rensa sökning, materialtyp och sortering.
    const clearFilters = () => {
        setSearch("");
        setSelectedType("all");
        setSort("name");
    };

    // Byt vy och återställ materialtypsfiltret.
    const handleViewChange = (nextView: MaterialView) => {
        setView(nextView);
        setSelectedType("all");
    };

    return {
        search,
        setSearch,
        selectedType,
        setSelectedType,
        view,
        setView,
        sort,
        setSort,
        activeCount,
        archivedCount,
        typeCounts,
        visibleMaterials,
        materialsWithMissingInformation,
        clearFilters,
        handleViewChange,
    };
}
