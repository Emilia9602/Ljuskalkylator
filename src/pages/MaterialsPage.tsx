import { Info, Plus } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ErrorState from "../components/ui/ErrorState";
import ModalAlert from "../components/ui/ModalAlert";
import MaterialsFilters from "../components/materials/MaterialsFilters";
import MaterialsList from "../components/materials/MaterialsList";
import MaterialFormModal from "../components/materials/MaterialFormModal";
import {
    InfoBanner,
} from "../components/materials/MaterialInfo";
import useMaterials from "../hooks/materials/useMaterials";
import { useMaterialFormState } from "../hooks/materials/useMaterialFormState";
import { useMaterialList } from "../hooks/materials/useMaterialList";
import { useMaterialActions } from "../hooks/materials/useMaterialActions";
import { mapMaterialToListItem } from "../utils/materials/mapMaterialToListItem";

function MaterialsPage() {
    // Hämta material via TanStack Query.
    const {
        data: materialsData = [],
        isLoading,
        isError,
        isFetching,
        refetch,
    } = useMaterials();

    // Omvandla material till formatet som materiallistan använder.
    const materials = materialsData.map(mapMaterialToListItem);

    // Hantera materialformulärets tillstånd.
    const {
        isFormOpen,
        formMaterialType,
        purchaseUnit,
        selectedMaterial,
        openAddForm,
        openEditForm,
        closeForm,
        handleMaterialTypeChange,
        handlePurchaseUnitChange,
        shouldShowMaterialForm,
    } = useMaterialFormState({
        materials,
        isLoading,
        isError,
    });

    // Hantera sökning, filter, sortering och sammanräkningar.
    const {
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
    } = useMaterialList({ materials });

    // Hantera materialåtgärder och bekräftelsemeddelanden.
    const {
        alertModal,
        setAlertModal,
        isActionLoading,
        handleSaveMaterial,
        confirmArchiveMaterial,
        confirmRestoreMaterial,
        confirmDeleteMaterial,
    } = useMaterialActions({
        selectedMaterial,
        onCloseForm: closeForm,
    });

    // Visa aktiva material och återställ materialtypsfiltret.
    const showActiveMaterials = () => {
        setView("active");
        setSelectedType("all");
    };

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
                    onViewChange={handleViewChange}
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
                        isLoading={
                            isLoading && materialsData.length === 0
                        }
                        onEdit={openEditForm}
                        onAdd={openAddForm}
                        onClearFilters={clearFilters}
                        onShowActive={showActiveMaterials}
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
                    onPurchaseUnitChange={handlePurchaseUnitChange}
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
                        setAlertModal(null);
                    }
                }}
            />
        </section>
    );
}

export default MaterialsPage;
