import { useEffect } from "react";
import type { CandleSize } from "../../../types/recipe.types";
import type { ModalType } from "../../../types/recipe-details.types";
import type { RecipePriceComparison } from "../../../utils/calculations/calculateRecipePriceComparison";
import RecipeActionModal from "./modal/RecipeActionModal";
import RecipePriceModal from "./modal/RecipePriceModal";

type RecipeDetailsModalsProps = {
    modalType: ModalType;
    recipeName: string;
    copyName: string;
    onCopyNameChange: (value: string) => void;
    onClose: () => void;
    onApprove: () => void;
    onArchive: () => void;
    onRestore: () => void;
    onDelete: () => void;
    onCopy: () => void;
    priceComparison: RecipePriceComparison | null;
    sizes: CandleSize[];
    isUpdatingPrices: boolean;
    updatePricesError: string | null;
    onUpdatePrices: () => void;
};

function RecipeDetailsModals({
    modalType,
    recipeName,
    copyName,
    onCopyNameChange,
    onClose,
    onApprove,
    onArchive,
    onRestore,
    onDelete,
    onCopy,
    priceComparison,
    sizes,
    isUpdatingPrices,
    updatePricesError,
    onUpdatePrices,
}: RecipeDetailsModalsProps) {
    useEffect(() => {
        if (!modalType) return;

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = originalOverflow;
        };
    }, [modalType]);

    if (!modalType) return null;

    if (modalType === "prices") {
        return (
            <RecipePriceModal
                recipeName={recipeName}
                onClose={onClose}
                priceComparison={priceComparison}
                sizes={sizes}
                isUpdatingPrices={isUpdatingPrices}
                updatePricesError={updatePricesError}
                onUpdatePrices={onUpdatePrices}
            />
        );
    }

    return (
        <RecipeActionModal
            modalType={modalType}
            recipeName={recipeName}
            copyName={copyName}
            onCopyNameChange={onCopyNameChange}
            onClose={onClose}
            onApprove={onApprove}
            onArchive={onArchive}
            onRestore={onRestore}
            onDelete={onDelete}
            onCopy={onCopy}
        />
    );
}

export default RecipeDetailsModals;
