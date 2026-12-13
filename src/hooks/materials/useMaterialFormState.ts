import { useEffect, useState } from "react";
import type {
    MaterialType,
    PurchaseUnit,
} from "../../types/material.types";
import type { MaterialListItem } from "../../components/materials/MaterialInfo";

const MATERIAL_FORM_PAGE_DRAFT_KEY = "material-register-page-draft";
const MATERIAL_FORM_DRAFT_KEY = "material-register-form-draft";

interface MaterialFormPageState {
    isFormOpen: boolean;
    selectedMaterialId: string | null;
    formMaterialType: MaterialType;
    purchaseUnit: PurchaseUnit;
}

const DEFAULT_MATERIAL_FORM_STATE: MaterialFormPageState = {
    isFormOpen: false,
    selectedMaterialId: null,
    formMaterialType: "wax",
    purchaseUnit: "g",
};

interface UseMaterialFormStateProps {
    materials: MaterialListItem[];
    isLoading: boolean;
    isError: boolean;
}

function isMaterialType(value: unknown): value is MaterialType {
    return (
        value === "wax" ||
        value === "fragrance" ||
        value === "dye" ||
        value === "wick" ||
        value === "container"
    );
}

function isPurchaseUnit(value: unknown): value is PurchaseUnit {
    return value === "g" || value === "ml" || value === "pcs";
}

function readMaterialFormState(): MaterialFormPageState {
    try {
        const storedState = sessionStorage.getItem(
            MATERIAL_FORM_PAGE_DRAFT_KEY,
        );

        if (!storedState) {
            return DEFAULT_MATERIAL_FORM_STATE;
        }

        const parsed: unknown = JSON.parse(storedState);

        if (typeof parsed !== "object" || parsed === null) {
            sessionStorage.removeItem(MATERIAL_FORM_PAGE_DRAFT_KEY);
            return DEFAULT_MATERIAL_FORM_STATE;
        }

        const state = parsed as Record<string, unknown>;

        if (
            typeof state.isFormOpen !== "boolean" ||
            !(
                state.selectedMaterialId === null ||
                typeof state.selectedMaterialId === "string"
            ) ||
            !isMaterialType(state.formMaterialType) ||
            !isPurchaseUnit(state.purchaseUnit)
        ) {
            sessionStorage.removeItem(MATERIAL_FORM_PAGE_DRAFT_KEY);
            return DEFAULT_MATERIAL_FORM_STATE;
        }

        return {
            isFormOpen: state.isFormOpen,
            selectedMaterialId: state.selectedMaterialId,
            formMaterialType: state.formMaterialType,
            purchaseUnit: state.purchaseUnit,
        };
    } catch {
        return DEFAULT_MATERIAL_FORM_STATE;
    }
}

export function useMaterialFormState({
    materials,
    isLoading,
    isError,
}: UseMaterialFormStateProps) {
    const [materialFormState, setMaterialFormState] =
        useState<MaterialFormPageState>(readMaterialFormState);

    const {
        isFormOpen,
        selectedMaterialId,
        formMaterialType,
        purchaseUnit,
    } = materialFormState;

    const selectedMaterial = selectedMaterialId
        ? materials.find(
            (material) => material.id === selectedMaterialId,
        ) ?? null
        : null;

    // Spara formulärets övergripande tillstånd löpande.
    useEffect(() => {
        try {
            if (!isFormOpen) {
                sessionStorage.removeItem(MATERIAL_FORM_PAGE_DRAFT_KEY);
                return;
            }

            sessionStorage.setItem(
                MATERIAL_FORM_PAGE_DRAFT_KEY,
                JSON.stringify(materialFormState),
            );
        } catch (error) {
            console.error(
                "Kunde inte spara materialformulärets tillstånd:",
                error,
            );
        }
    }, [materialFormState, isFormOpen]);

    // Stäng formuläret om materialet som skulle redigeras inte längre finns.
    useEffect(() => {
        if (
            !isFormOpen ||
            !selectedMaterialId ||
            isLoading ||
            isError
        ) {
            return;
        }

        const materialExists = materials.some(
            (material) => material.id === selectedMaterialId,
        );

        if (!materialExists) {
            sessionStorage.removeItem(MATERIAL_FORM_PAGE_DRAFT_KEY);
            sessionStorage.removeItem(MATERIAL_FORM_DRAFT_KEY);
            setMaterialFormState(DEFAULT_MATERIAL_FORM_STATE);
        }
    }, [
        isFormOpen,
        selectedMaterialId,
        isLoading,
        isError,
        materials,
    ]);

    // Öppna formuläret för ett nytt material.
    const openAddForm = () => {
        setMaterialFormState({
            isFormOpen: true,
            selectedMaterialId: null,
            formMaterialType: "wax",
            purchaseUnit: "g",
        });
    };

    // Öppna formuläret för redigering.
    const openEditForm = (material: MaterialListItem) => {
        setMaterialFormState({
            isFormOpen: true,
            selectedMaterialId: material.id,
            formMaterialType: material.type,
            purchaseUnit: material.purchaseUnit ?? "g",
        });
    };

    // Stäng formuläret och rensa utkastet.
    const closeForm = () => {
        sessionStorage.removeItem(MATERIAL_FORM_PAGE_DRAFT_KEY);
        sessionStorage.removeItem(MATERIAL_FORM_DRAFT_KEY);

        setMaterialFormState(DEFAULT_MATERIAL_FORM_STATE);
    };

    // Ändra materialtyp.
    const handleMaterialTypeChange = (type: MaterialType) => {
        setMaterialFormState((current) => ({
            ...current,
            formMaterialType: type,
            purchaseUnit:
                type === "wick" || type === "container"
                    ? "pcs"
                    : "g",
        }));
    };

    // Ändra inköpsenhet.
    const handlePurchaseUnitChange = (unit: PurchaseUnit) => {
        setMaterialFormState((current) => ({
            ...current,
            purchaseUnit: unit,
        }));
    };

    const shouldShowMaterialForm =
        isFormOpen &&
        (selectedMaterialId === null || selectedMaterial !== null);

    return {
        isFormOpen,
        selectedMaterialId,
        formMaterialType,
        purchaseUnit,
        selectedMaterial,
        materialFormState,
        setMaterialFormState,
        openAddForm,
        openEditForm,
        closeForm,
        handleMaterialTypeChange,
        handlePurchaseUnitChange,
        shouldShowMaterialForm,
    };
}
