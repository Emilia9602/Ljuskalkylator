import { useEffect, useState } from "react";

export function useCalculatorPreviewVisibility() {
    const [areSaveButtonsVisible, setAreSaveButtonsVisible] =
        useState(false);

    const [saveButtonsElement, setSaveButtonsElement] =
        useState<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!saveButtonsElement) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                setAreSaveButtonsVisible(entry.isIntersecting);
            },
            {
                threshold: 0,
                // Räkna sparknapparna som synliga först när de
                // kommit ovanför den fasta mobilraden.
                rootMargin: "0px 0px -80px 0px",
            },
        );

        observer.observe(saveButtonsElement);

        return () => {
            observer.disconnect();
        };
    }, [saveButtonsElement]);

    return {
        areSaveButtonsVisible,
        setSaveButtonsElement,
    };
}
