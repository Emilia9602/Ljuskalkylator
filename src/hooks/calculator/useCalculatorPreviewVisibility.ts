import { useEffect, useState } from "react";

export function useCalculatorPreviewVisibility() {
    const [isPreviewVisible, setIsPreviewVisible] = useState(false);

    const [previewElement, setPreviewElement] =
        useState<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!previewElement) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsPreviewVisible(entry.isIntersecting);
            },
            {
                threshold: 0,
                // Räkna förhandsvisningen som synlig först när den har
                // kommit upp ovanför mobilknappen längst ned.
                rootMargin: "0px 0px -80px 0px",
            },
        );

        observer.observe(previewElement);

        return () => {
            observer.disconnect();
        };
    }, [previewElement]);

    return {
        isPreviewVisible,
        setPreviewElement,
    };
}
