import { useRef, useState } from "react";
import type { MaterialInsert } from "../../types/material.types";
import type { MaterialListItem } from "../../components/materials/MaterialInfo";
import type { ModalAlertData } from "../../components/ui/ModalAlert";
import {
    useArchiveMaterial,
    useCreateMaterial,
    useDeleteMaterial,
    useRestoreMaterial,
    useUpdateMaterial,
} from "./useMaterialMutations";
import { getMaterialActionError } from "../../utils/materials/materialHelpers";

interface UseMaterialActionsProps {
    selectedMaterial: MaterialListItem | null;
    onCloseForm: () => void;
}

export function useMaterialActions({
    selectedMaterial,
    onCloseForm,
}: UseMaterialActionsProps) {
    const createMaterialMutation = useCreateMaterial();
    const updateMaterialMutation = useUpdateMaterial();
    const archiveMaterialMutation = useArchiveMaterial();
    const restoreMaterialMutation = useRestoreMaterial();
    const deleteMaterialMutation = useDeleteMaterial();

    const [alertModal, setAlertModal] =
        useState<ModalAlertData | null>(null);

    const [isActionLoading, setIsActionLoading] = useState(false);

    const actionInProgress = useRef(false);

    // Spara nytt eller uppdaterat material.
    const handleSaveMaterial = async (values: MaterialInsert) => {
        if (selectedMaterial) {
            await updateMaterialMutation.mutateAsync({
                id: selectedMaterial.id,
                values,
            });
        } else {
            await createMaterialMutation.mutateAsync(values);
        }
    };

    // Arkivera material.
    const handleArchiveMaterial = async () => {
        if (!selectedMaterial || actionInProgress.current) return;

        actionInProgress.current = true;

        setAlertModal((current) =>
            current ? { ...current, isLoading: true } : current,
        );
        setIsActionLoading(true);

        try {
            await archiveMaterialMutation.mutateAsync(selectedMaterial.id);
            onCloseForm();

            setAlertModal({
                type: "success",
                title: "Materialet har arkiverats",
                message:
                    "Materialet finns nu under arkiverade material och kan inte väljas i nya recept.",
            });
        } catch (error) {
            console.error("Kunde inte arkivera material:", error);

            setAlertModal({
                type: "error",
                title: "Kunde inte arkivera materialet",
                message: getMaterialActionError(error),
            });
        } finally {
            actionInProgress.current = false;
            setIsActionLoading(false);
        }
    };

    // Återställa arkiverat material.
    const handleRestoreMaterial = async () => {
        if (!selectedMaterial || actionInProgress.current) return;

        actionInProgress.current = true;

        setAlertModal((current) =>
            current ? { ...current, isLoading: true } : current,
        );
        setIsActionLoading(true);

        try {
            await restoreMaterialMutation.mutateAsync(selectedMaterial.id);
            onCloseForm();

            setAlertModal({
                type: "success",
                title: "Materialet har återställts",
                message:
                    "Materialet finns nu bland aktiva material och kan väljas i nya recept.",
            });
        } catch (error) {
            console.error("Kunde inte återställa material:", error);

            setAlertModal({
                type: "error",
                title: "Kunde inte återställa materialet",
                message: getMaterialActionError(error),
            });
        } finally {
            actionInProgress.current = false;
            setIsActionLoading(false);
        }
    };

    // Ta bort material permanent.
    const handleDeleteMaterial = async () => {
        if (!selectedMaterial || actionInProgress.current) return;

        actionInProgress.current = true;

        setAlertModal((current) =>
            current ? { ...current, isLoading: true } : current,
        );
        setIsActionLoading(true);

        try {
            await deleteMaterialMutation.mutateAsync(selectedMaterial.id);
            onCloseForm();

            setAlertModal({
                type: "success",
                title: "Materialet har tagits bort",
                message: "Materialet har tagits bort permanent.",
            });
        } catch (error) {
            console.error("Kunde inte ta bort material:", error);

            setAlertModal({
                type: "error",
                title: "Kunde inte ta bort materialet",
                message: getMaterialActionError(error),
            });
        } finally {
            actionInProgress.current = false;
            setIsActionLoading(false);
        }
    };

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
        });
    };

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
        });
    };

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
        });
    };

    return {
        alertModal,
        setAlertModal,
        isActionLoading,
        handleSaveMaterial,
        confirmArchiveMaterial,
        confirmRestoreMaterial,
        confirmDeleteMaterial,
    };
}
