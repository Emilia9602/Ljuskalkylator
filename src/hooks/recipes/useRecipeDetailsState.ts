import { useEffect, useState } from "react";
import type {
    ModalType,
    RecipeStatus,
} from "../../types/recipe-details.types";

const SECTION_IDS = [
    "recipe-info",
    "recipe-sizes",
    "recipe-parts",
    "recipe-costs",
    "recipe-pricing",
];

const statusMap: Record<string, RecipeStatus> = {
    draft: "utkast",
    untested: "ejTestat",
    approved: "godkant",
};

interface UseRecipeDetailsStateProps {
    recipeStatus: string | undefined;
    isRecipeArchived: boolean | undefined;
    recipeName: string | undefined;
}

export function useRecipeDetailsState({
    recipeStatus,
    isRecipeArchived,
    recipeName,
}: UseRecipeDetailsStateProps) {
    const [status, setStatus] = useState<RecipeStatus>("utkast");
    const [isArchived, setIsArchived] = useState(false);
    const [isCopy] = useState(false);
    const [openSections, setOpenSections] = useState<string[]>([]);
    const [modalType, setModalType] = useState<ModalType>(null);
    const [copyName, setCopyName] = useState("");

    // Synkronisera sidans tillstånd med receptdata.
    useEffect(() => {
        if (recipeStatus !== undefined) {
            setStatus(statusMap[recipeStatus] ?? "utkast");
        }

        if (isRecipeArchived !== undefined) {
            setIsArchived(isRecipeArchived);
        }

        if (recipeName !== undefined) {
            setCopyName(`Kopia av ${recipeName}`);
        }
    }, [recipeStatus, isRecipeArchived, recipeName]);

    // Anpassa öppna sektioner efter skärmens storlek.
    useEffect(() => {
        const mediaQuery = window.matchMedia("(min-width: 768px)");

        const updateSections = () => {
            setOpenSections(
                mediaQuery.matches
                    ? SECTION_IDS
                    : ["recipe-info"],
            );
        };

        updateSections();

        mediaQuery.addEventListener("change", updateSections);

        return () => {
            mediaQuery.removeEventListener("change", updateSections);
        };
    }, []);

    const allOpen = SECTION_IDS.every((section) =>
        openSections.includes(section),
    );

    function toggleSection(sectionId: string) {
        setOpenSections((currentSections) =>
            currentSections.includes(sectionId)
                ? currentSections.filter((section) => section !== sectionId)
                : [...currentSections, sectionId],
        );
    }

    function toggleAllSections() {
        setOpenSections(allOpen ? [] : SECTION_IDS);
    }

    function openAndNavigateToSection(sectionId: string) {
        setOpenSections((currentSections) =>
            currentSections.includes(sectionId)
                ? currentSections
                : [...currentSections, sectionId],
        );
    }

    function closeModal() {
        setModalType(null);
    }

    return {
        status,
        setStatus,
        isArchived,
        setIsArchived,
        isCopy,
        openSections,
        setOpenSections,
        allOpen,
        toggleSection,
        toggleAllSections,
        openAndNavigateToSection,
        modalType,
        setModalType,
        closeModal,
        copyName,
        setCopyName,
    };
}
