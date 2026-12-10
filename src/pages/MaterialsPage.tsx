import { useEffect, useMemo, useState } from "react"
import { Info, Plus } from "lucide-react"
import PageHeader from "../components/ui/PageHeader"
import Button from "../components/ui/Button"
import Card from "../components/ui/Card"
import ErrorState from "../components/ui/ErrorState"
import ModalAlert from "../components/ui/ModalAlert"
import type { ModalAlertData } from "../components/ui/ModalAlert"
import MaterialsFilters from "../components/materials/MaterialsFilters"
import MaterialsList from "../components/materials/MaterialsList"
import MaterialFormModal from "../components/materials/MaterialFormModal"
import {
    getMissingInfo,
    InfoBanner,
    type MaterialListItem,
} from "../components/materials/MaterialInfo"
import type {
    Material,
    MaterialInsert,
    MaterialType,
    PurchaseUnit,
} from "../types/material.types"
import useMaterials from "../hooks/materials/useMaterials"
import {
    useArchiveMaterial,
    useCreateMaterial,
    useDeleteMaterial,
    useRestoreMaterial,
    useUpdateMaterial,
} from "../hooks/materials/useMaterialMutations"
import type {
    MaterialView,
    SortOption,
} from "../components/materials/MaterialsFilters"


const MATERIAL_FORM_PAGE_DRAFT_KEY = "material-register-page-draft"
const MATERIAL_FORM_DRAFT_KEY = "material-register-form-draft"

interface MaterialFormPageState {
    isFormOpen: boolean
    selectedMaterialId: string | null
    formMaterialType: MaterialType
    purchaseUnit: PurchaseUnit
}

const DEFAULT_MATERIAL_FORM_STATE: MaterialFormPageState = {
    isFormOpen: false,
    selectedMaterialId: null,
    formMaterialType: "wax",
    purchaseUnit: "g",
}

function isMaterialType(value: unknown): value is MaterialType {
    return (
        value === "wax" ||
        value === "fragrance" ||
        value === "dye" ||
        value === "wick" ||
        value === "container"
    )
}

function isPurchaseUnit(value: unknown): value is PurchaseUnit {
    return value === "g" || value === "ml" || value === "pcs"
}

function readMaterialFormState(): MaterialFormPageState {
    try {
        const storedState = sessionStorage.getItem(
            MATERIAL_FORM_PAGE_DRAFT_KEY
        )

        if (!storedState) {
            return DEFAULT_MATERIAL_FORM_STATE
        }

        const parsed: unknown = JSON.parse(storedState)

        if (typeof parsed !== "object" || parsed === null) {
            sessionStorage.removeItem(MATERIAL_FORM_PAGE_DRAFT_KEY)
            return DEFAULT_MATERIAL_FORM_STATE
        }

        const state = parsed as Record<string, unknown>

        if (
            typeof state.isFormOpen !== "boolean" ||
            !(
                state.selectedMaterialId === null ||
                typeof state.selectedMaterialId === "string"
            ) ||
            !isMaterialType(state.formMaterialType) ||
            !isPurchaseUnit(state.purchaseUnit)
        ) {
            sessionStorage.removeItem(MATERIAL_FORM_PAGE_DRAFT_KEY)
            return DEFAULT_MATERIAL_FORM_STATE
        }

        return {
            isFormOpen: state.isFormOpen,
            selectedMaterialId: state.selectedMaterialId,
            formMaterialType: state.formMaterialType,
            purchaseUnit: state.purchaseUnit,
        }
    } catch {
        return DEFAULT_MATERIAL_FORM_STATE
    }
}


function mapMaterialToListItem(material: Material): MaterialListItem {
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
    }
}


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


function getMaterialActionError(error: unknown): string {
    if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23503"
    ) {
        return "Materialet används i ett eller flera recept eller mallar och kan därför inte tas bort permanent. Du kan arkivera det i stället."
    }

    return "Åtgärden kunde inte genomföras. Försök igen."
}


function MaterialsPage() {
    // Hämta material via TanStack Query.
    const {
        data: materialsData = [],
        isLoading,
        isError,
        isFetching,
        refetch,
    } = useMaterials()

    const materials = useMemo(
        () => materialsData.map(mapMaterialToListItem),
        [materialsData]
    )

    // Materialmutationer.
    const createMaterialMutation = useCreateMaterial()
    const updateMaterialMutation = useUpdateMaterial()
    const archiveMaterialMutation = useArchiveMaterial()
    const restoreMaterialMutation = useRestoreMaterial()
    const deleteMaterialMutation = useDeleteMaterial()

    // Sökning och filter.
    const [search, setSearch] = useState("")
    const [selectedType, setSelectedType] =
        useState<MaterialType | "all">("all")
    const [view, setView] = useState<MaterialView>("active")
    const [sort, setSort] = useState<SortOption>("name")

    // Materialformulär. Återställs från sessionStorage vid sidladdning.
    const [materialFormState, setMaterialFormState] =
        useState<MaterialFormPageState>(readMaterialFormState)

    const {
        isFormOpen,
        selectedMaterialId,
        formMaterialType,
        purchaseUnit,
    } = materialFormState

    // Hitta materialet som ska redigeras.
    const selectedMaterial = selectedMaterialId
        ? materials.find(
            (material) => material.id === selectedMaterialId
        ) ?? null
        : null

    // Spara formulärets övergripande tillstånd löpande.
    useEffect(() => {
        try {
            if (!isFormOpen) {
                sessionStorage.removeItem(MATERIAL_FORM_PAGE_DRAFT_KEY)
                return
            }

            sessionStorage.setItem(
                MATERIAL_FORM_PAGE_DRAFT_KEY,
                JSON.stringify(materialFormState)
            )
        } catch (error) {
            console.error(
                "Kunde inte spara materialformulärets tillstånd:",
                error
            )
        }
    }, [materialFormState, isFormOpen])

    // Om materialet som skulle redigeras inte längre finns, stäng formuläret.
    useEffect(() => {
        if (
            !isFormOpen ||
            !selectedMaterialId ||
            isLoading ||
            isError
        ) {
            return
        }

        const materialExists = materials.some(
            (material) => material.id === selectedMaterialId
        )

        if (!materialExists) {
            closeForm()
        }
    }, [
        isFormOpen,
        selectedMaterialId,
        isLoading,
        isError,
        materials,
    ])

    // Bekräftelsemeddelanden.
    const [alertModal, setAlertModal] =
        useState<ModalAlertData | null>(null)

    const [isActionLoading, setIsActionLoading] = useState(false)


    // Antal aktiva och arkiverade material.
    const activeCount = materials.filter(
        (material) => !material.isArchived
    ).length

    const archivedCount = materials.filter(
        (material) => material.isArchived
    ).length


    // Antal material per typ i vald vy.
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


    // Filtrera och sortera material.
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


    // Antal aktiva material som saknar uppgifter.
    const materialsWithMissingInformation = materials.filter(
        (material) =>
            !material.isArchived &&
            getMissingInfo(material).length > 0
    ).length


    // Öppna formulär för nytt material.
    const openAddForm = () => {
        setMaterialFormState({
            isFormOpen: true,
            selectedMaterialId: null,
            formMaterialType: "wax",
            purchaseUnit: "g",
        })
    }


    // Öppna formulär för redigering.
    const openEditForm = (material: MaterialListItem) => {
        setMaterialFormState({
            isFormOpen: true,
            selectedMaterialId: material.id,
            formMaterialType: material.type,
            purchaseUnit: material.purchaseUnit ?? "g",
        })
    }


    // Stäng formuläret och rensa utkastet.
    function closeForm() {
        sessionStorage.removeItem(MATERIAL_FORM_PAGE_DRAFT_KEY)
        sessionStorage.removeItem(MATERIAL_FORM_DRAFT_KEY)

        setMaterialFormState(DEFAULT_MATERIAL_FORM_STATE)
    }


    // Ändra materialtyp.
    const handleMaterialTypeChange = (type: MaterialType) => {
        setMaterialFormState((current) => ({
            ...current,
            formMaterialType: type,
            purchaseUnit:
                type === "wick" || type === "container"
                    ? "pcs"
                    : "g",
        }))
    }


    // Spara nytt eller uppdaterat material.
    const handleSaveMaterial = async (values: MaterialInsert) => {
        if (selectedMaterial) {
            await updateMaterialMutation.mutateAsync({
                id: selectedMaterial.id,
                values,
            })
        } else {
            await createMaterialMutation.mutateAsync(values)
        }
    }


    // Arkivera material.
    const handleArchiveMaterial = async () => {
        if (!selectedMaterial) return

        setAlertModal((current) =>
            current ? { ...current, isLoading: true } : current
        )
        setIsActionLoading(true)

        try {
            await archiveMaterialMutation.mutateAsync(selectedMaterial.id)
            closeForm()

            setAlertModal({
                type: "success",
                title: "Materialet har arkiverats",
                message:
                    "Materialet finns nu under arkiverade material och kan inte väljas i nya recept.",
            })
        } catch (error) {
            console.error("Kunde inte arkivera material:", error)

            setAlertModal({
                type: "error",
                title: "Kunde inte arkivera materialet",
                message: getMaterialActionError(error),
            })
        } finally {
            setIsActionLoading(false)
        }
    }


    // Återställa arkiverat material.
    const handleRestoreMaterial = async () => {
        if (!selectedMaterial) return

        setAlertModal((current) =>
            current ? { ...current, isLoading: true } : current
        )
        setIsActionLoading(true)

        try {
            await restoreMaterialMutation.mutateAsync(selectedMaterial.id)
            closeForm()

            setAlertModal({
                type: "success",
                title: "Materialet har återställts",
                message:
                    "Materialet finns nu bland aktiva material och kan väljas i nya recept.",
            })
        } catch (error) {
            console.error("Kunde inte återställa material:", error)

            setAlertModal({
                type: "error",
                title: "Kunde inte återställa materialet",
                message: getMaterialActionError(error),
            })
        } finally {
            setIsActionLoading(false)
        }
    }


    // Ta bort material permanent.
    const handleDeleteMaterial = async () => {
        if (!selectedMaterial) return

        setAlertModal((current) =>
            current ? { ...current, isLoading: true } : current
        )
        setIsActionLoading(true)

        try {
            await deleteMaterialMutation.mutateAsync(selectedMaterial.id)
            closeForm()

            setAlertModal({
                type: "success",
                title: "Materialet har tagits bort",
                message: "Materialet har tagits bort permanent.",
            })
        } catch (error) {
            console.error("Kunde inte ta bort material:", error)

            setAlertModal({
                type: "error",
                title: "Kunde inte ta bort materialet",
                message: getMaterialActionError(error),
            })
        } finally {
            setIsActionLoading(false)
        }
    }


    // Bekräfta arkivering.
    const confirmArchiveMaterial = () => {
        setAlertModal({
            type: "confirm",
            title: "Arkivera material?",
            message:
                "Materialet tas bort från valen i nya recept, men finns kvar i befintliga recept och mallar. Du kan återställa det senare.",
            confirmText: "Arkivera",
            confirmVariant: "primary",
            onConfirm: handleArchiveMaterial,
        })
    }


    // Bekräfta återaktivering.
    const confirmRestoreMaterial = () => {
        setAlertModal({
            type: "confirm",
            title: "Återaktivera material?",
            message:
                "Materialet flyttas tillbaka till aktiva material och blir tillgängligt för nya recept igen.",
            confirmText: "Återaktivera",
            confirmVariant: "primary",
            onConfirm: handleRestoreMaterial,
        })
    }


    // Bekräfta permanent borttagning.
    const confirmDeleteMaterial = () => {
        setAlertModal({
            type: "confirm",
            title: "Ta bort material permanent?",
            message:
                "Materialet kommer att tas bort permanent. Om det används i recept eller mallar kommer borttagningen att stoppas.",
            confirmText: "Ta bort permanent",
            confirmVariant: "destructive",
            onConfirm: handleDeleteMaterial,
        })
    }


    // Rensa filter.
    const clearFilters = () => {
        setSearch("")
        setSelectedType("all")
        setSort("name")
    }


    // Vänta med att visa redigeringsformuläret tills materialet har hämtats.
    const shouldShowMaterialForm =
        isFormOpen &&
        (
            selectedMaterialId === null ||
            selectedMaterial !== null
        )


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
                                    material saknar uppgifter.
                                </strong>{" "}
                                Recept som använder dem får ofullständiga
                                kostnader eller volymer.
                            </p>
                        </InfoBanner>
                    )}

                {/* Materiallista */}
                {isError && materialsData.length === 0 ? (
                    <Card className="overflow-hidden !p-0">
                        <ErrorState
                            message="Materialen kunde inte hämtas. Kontrollera anslutningen och försök igen."
                            onRetry={() => void refetch()}
                            isRetrying={isFetching}
                        />
                    </Card>
                ) : (
                    <MaterialsList
                        materials={visibleMaterials}
                        view={view}
                        hasFilters={
                            search.trim() !== "" ||
                            selectedType !== "all"
                        }
                        isLoading={isLoading && materialsData.length === 0}
                        onEdit={openEditForm}
                        onAdd={openAddForm}
                        onClearFilters={clearFilters}
                        onShowActive={() => {
                            setView("active")
                            setSelectedType("all")
                        }}
                    />
                )}
            </div>

            {/* Materialformulär */}
            {shouldShowMaterialForm && (
                <MaterialFormModal
                    isOpen={isFormOpen}
                    material={selectedMaterial}
                    materialType={formMaterialType}
                    onMaterialTypeChange={handleMaterialTypeChange}
                    purchaseUnit={purchaseUnit}
                    onPurchaseUnitChange={(unit) =>
                        setMaterialFormState((current) => ({
                            ...current,
                            purchaseUnit: unit,
                        }))
                    }
                    onSave={handleSaveMaterial}
                    onArchive={confirmArchiveMaterial}
                    onRestore={confirmRestoreMaterial}
                    onDelete={confirmDeleteMaterial}
                    isActionLoading={isActionLoading}
                    onClose={closeForm}
                />
            )}

            {/* Bekräftelse- och informationsmeddelanden */}
            <ModalAlert
                modal={alertModal}
                onClose={() => {
                    if (!isActionLoading) {
                        setAlertModal(null)
                    }
                }}
            />
        </section>
    )
}

export default MaterialsPage
