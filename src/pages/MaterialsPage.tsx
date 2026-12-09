import { useMemo, useState } from "react"
import { Info, Plus } from "lucide-react"
import PageHeader from "../components/ui/PageHeader"
import Button from "../components/ui/Button"
import MaterialsFilters from "../components/materials/MaterialsFilters"
import MaterialsList from "../components/materials/MaterialsList"
import MaterialFormModal from "../components/materials/MaterialFormModal"
import {
    getMissingInfo,
    InfoBanner,
    type MaterialListItem,
} from "../components/materials/MaterialInfo"
import type {
    MaterialType,
    PurchaseUnit,
} from "../types/material.types"
import { mockMaterials } from "../data/mockMaterials"
import type {
    MaterialView,
    SortOption,
} from "../components/materials/MaterialsFilters"

function getMaterialTypeLabel(type: MaterialType): string {
    const labels: Record<MaterialType, string> = {
        wax: "Vax",
        fragrance: "Doftolja",
        dye: "Färgämne",
        wick: "Veke",
        container: "Behållare",
    }

    return labels[type]
}

function getUnitCost(material: MaterialListItem): number | null {
    if (
        material.purchasePrice === null ||
        material.purchaseQuantity === null ||
        material.purchaseQuantity <= 0
    ) {
        return null
    }

    return material.purchasePrice / material.purchaseQuantity
}

function MaterialsPage() {
    const materials = useMemo<MaterialListItem[]>(() =>
        mockMaterials.map((material): MaterialListItem => ({
            id: material.id,
            name: material.name,
            type: material.type as MaterialType,
            purchasePrice: material.purchase_price,
            purchaseQuantity: material.purchase_quantity,
            purchaseUnit: material.purchase_unit as PurchaseUnit | null,
            density: material.density,
            containerVolume: material.container_volume,
            isArchived: material.is_archived,
        })),
        []
    )

    const [search, setSearch] = useState("")
    const [selectedType, setSelectedType] = useState<MaterialType | "all">("all")
    const [view, setView] = useState<MaterialView>("active")
    const [sort, setSort] = useState<SortOption>("name")

    const [isFormOpen, setIsFormOpen] = useState(false)
    const [selectedMaterial, setSelectedMaterial] =
        useState<MaterialListItem | null>(null)

    const [formMaterialType, setFormMaterialType] =
        useState<MaterialType>("wax")

    const [purchaseUnit, setPurchaseUnit] =
        useState<PurchaseUnit>("g")

    const activeCount = materials.filter(
        (material) => !material.isArchived
    ).length

    const archivedCount = materials.filter(
        (material) => material.isArchived
    ).length

    const typeCounts = useMemo(() => {
        return Object.fromEntries(
            ["wax", "fragrance", "dye", "wick", "container"].map((type) => [
                type,
                materials.filter(
                    (material) =>
                        material.type === type &&
                        material.isArchived === (view === "archived")
                ).length,
            ])
        ) as Record<MaterialType, number>
    }, [materials, view])

    const visibleMaterials = useMemo(() => {
        const filtered = materials.filter((material) => {
            const matchesView =
                material.isArchived === (view === "archived")

            const matchesType =
                selectedType === "all" ||
                material.type === selectedType

            const matchesSearch = material.name
                .toLowerCase()
                .includes(search.trim().toLowerCase())

            return matchesView && matchesType && matchesSearch
        })

        return filtered.sort((a, b) => {
            if (sort === "name") {
                return a.name.localeCompare(b.name, "sv")
            }

            if (sort === "type") {
                return (
                    getMaterialTypeLabel(a.type).localeCompare(
                        getMaterialTypeLabel(b.type),
                        "sv"
                    ) || a.name.localeCompare(b.name, "sv")
                )
            }

            const aCost = getUnitCost(a)
            const bCost = getUnitCost(b)

            if (aCost === null && bCost === null) return 0
            if (aCost === null) return 1
            if (bCost === null) return -1

            return sort === "highest"
                ? bCost - aCost
                : aCost - bCost
        })
    }, [materials, view, selectedType, search, sort])

    const materialsWithMissingInformation = materials.filter(
        (material) =>
            !material.isArchived &&
            getMissingInfo(material).length > 0
    ).length

    const openAddForm = () => {
        setSelectedMaterial(null)
        setFormMaterialType("wax")
        setPurchaseUnit("g")
        setIsFormOpen(true)
    }

    const openEditForm = (material: MaterialListItem) => {
        setSelectedMaterial(material)
        setFormMaterialType(material.type)
        setPurchaseUnit(material.purchaseUnit ?? "g")
        setIsFormOpen(true)
    }

    const closeForm = () => {
        setIsFormOpen(false)
        setSelectedMaterial(null)
    }

    const handleMaterialTypeChange = (type: MaterialType) => {
        setFormMaterialType(type)

        if (type === "wick" || type === "container") {
            setPurchaseUnit("pcs")
        } else {
            setPurchaseUnit("g")
        }
    }

    const clearFilters = () => {
        setSearch("")
        setSelectedType("all")
        setSort("name")
    }

    return (
        <section className="flex flex-col pb-10">
            {/* Sidhuvud */}
            <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-start lg:justify-between">
                <PageHeader
                    title="Materialregister"
                    description="Inköpspriser och kostnad per enhet för dina material."
                    className="!mb-0"
                />

                <Button
                    onClick={openAddForm}
                    className="flex w-full items-center justify-center gap-2 lg:w-auto"
                >
                    <Plus size={18} aria-hidden="true" />
                    Lägg till material
                </Button>
            </div>

            <div className="flex flex-col gap-4">
                {/* Sökning och filter */}
                <MaterialsFilters
                    search={search}
                    onSearchChange={setSearch}
                    selectedType={selectedType}
                    onTypeChange={setSelectedType}
                    view={view}
                    onViewChange={(nextView) => {
                        setView(nextView)
                        setSelectedType("all")
                    }}
                    activeCount={activeCount}
                    archivedCount={archivedCount}
                    sort={sort}
                    onSortChange={setSort}
                    typeCounts={typeCounts}
                />

                {/* Informationsrutor */}
                {view === "archived" && (
                    <InfoBanner>
                        <Info
                            size={19}
                            className="mt-0.5 shrink-0 text-accent"
                            aria-hidden="true"
                        />

                        <div>
                            <strong>Arkiverade material</strong>
                            <p className="mt-1">
                                Arkiverade material finns kvar i befintliga
                                recept och mallar, men kan inte väljas i nya
                                recept. Öppna ett material för att
                                återaktivera det.
                            </p>
                        </div>
                    </InfoBanner>
                )}

                {view === "active" &&
                    materialsWithMissingInformation > 0 && (
                        <InfoBanner>
                            <Info
                                size={19}
                                className="mt-0.5 shrink-0 text-accent"
                                aria-hidden="true"
                            />

                            <p>
                                <strong>
                                    {materialsWithMissingInformation}{" "}
                                    {materialsWithMissingInformation === 1
                                        ? "material saknar uppgifter."
                                        : "material saknar uppgifter."}
                                </strong>{" "}
                                Recept som använder dem får ofullständiga
                                kostnader eller volymer.
                            </p>
                        </InfoBanner>
                    )}

                {/* Materiallista */}
                <MaterialsList
                    materials={visibleMaterials}
                    view={view}
                    hasFilters={
                        search.trim() !== "" ||
                        selectedType !== "all"
                    }
                    onEdit={openEditForm}
                    onAdd={openAddForm}
                    onClearFilters={clearFilters}
                    onShowActive={() => {
                        setView("active")
                        setSelectedType("all")
                    }}
                />
            </div>

            {/* Materialformulär */}
            <MaterialFormModal
                isOpen={isFormOpen}
                material={selectedMaterial}
                materialType={formMaterialType}
                onMaterialTypeChange={handleMaterialTypeChange}
                purchaseUnit={purchaseUnit}
                onPurchaseUnitChange={setPurchaseUnit}
                onClose={closeForm}
            />
        </section>
    )
}

export default MaterialsPage
