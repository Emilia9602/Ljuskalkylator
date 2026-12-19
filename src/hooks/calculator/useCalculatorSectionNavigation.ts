import { useEffect, useState } from "react";
import type { SizesRecipe } from "../../types/recipe.types";
import type { RecipeValidationError } from "../../utils/validation/validateRecipe";

interface UseCalculatorSectionNavigationProps {
    sizesRecipe: SizesRecipe;
}

const ALL_SECTIONS = [1, 2, 3, 4, 5, 6];

export function useCalculatorSectionNavigation({
    sizesRecipe,
}: UseCalculatorSectionNavigationProps) {
    const [selectedSizeId, setSelectedSizeId] = useState(
        () => sizesRecipe.sizes[0]?.id ?? "",
    );

    const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({});

    const [openSections, setOpenSections] = useState<Record<number, boolean>>({
        1: true,
        2: false,
        3: false,
        4: false,
        5: false,
        6: false,
    });

    const allOpen = ALL_SECTIONS.every(
        (section) => openSections[section],
    );

    // Se till att en befintlig storlek alltid är vald.
    useEffect(() => {
        const selectedSizeExists = sizesRecipe.sizes.some(
            (size) => size.id === selectedSizeId,
        );

        if (!selectedSizeExists) {
            setSelectedSizeId(sizesRecipe.sizes[0]?.id ?? "");
        }
    }, [sizesRecipe.sizes, selectedSizeId]);

    const toggleSection = (number: number) => {
        setOpenSections((current) => ({
            ...current,
            [number]: !current[number],
        }));
    };

    // Öppna eller stäng alla sektioner.
    const toggleAllSections = () => {
        const shouldOpenAll = !allOpen;

        setOpenSections(
            Object.fromEntries(
                ALL_SECTIONS.map((section) => [
                    section,
                    shouldOpenAll,
                ]),
            ),
        );
    };

    const openIngredients = (sizeId: string, partId: string) => {
        setSelectedSizeId(sizeId);

        setOpenSections((current) => ({
            ...current,
            3: false,
            4: true,
        }));

        setOpenPanels((current) => ({
            ...current,
            [partId]: true,
        }));

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.getElementById(`ing-${partId}`)?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            });
        });
    };

    const openNextSection = (number: number) => {
        const nextNumber = number + 1;

        if (!ALL_SECTIONS.includes(nextNumber)) {
            return;
        }

        setOpenSections((current) => ({
            ...current,
            [number]: false,
            [nextNumber]: true,
        }));

        requestAnimationFrame(() => {
            document.getElementById(`sec${nextNumber}`)?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        });
    };

    // Öppna alla sektioner som innehåller valideringsfel.
    const openValidationErrors = (
        errors: RecipeValidationError[],
    ) => {
        const sectionsWithErrors = [
            ...new Set(errors.map((error) => error.section)),
        ];

        setOpenSections((current) => ({
            ...current,
            ...Object.fromEntries(
                sectionsWithErrors.map((section) => [section, true]),
            ),
        }));

        const firstErrorSection = sectionsWithErrors[0];

        if (firstErrorSection === undefined) {
            return;
        }

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document
                    .getElementById(`sec${firstErrorSection}`)
                    ?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                    });
            });
        });
    };

    // Öppna rätt sektion när användaren klickar på ett valideringsfel.
    const openValidationError = (error: RecipeValidationError) => {
        if (error.section === 4 && error.sizeId && error.partId) {
            openIngredients(error.sizeId, error.partId);
            return;
        }

        if (error.sizeId) {
            setSelectedSizeId(error.sizeId);
        }

        setOpenSections((current) => ({
            ...current,
            [error.section]: true,
        }));

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document
                    .getElementById(`sec${error.section}`)
                    ?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                    });
            });
        });
    };

    return {
        selectedSizeId,
        setSelectedSizeId,
        openPanels,
        setOpenPanels,
        openSections,
        allOpen,
        toggleSection,
        toggleAllSections,
        openIngredients,
        openNextSection,
        openValidationError,
        openValidationErrors,
    };
}
