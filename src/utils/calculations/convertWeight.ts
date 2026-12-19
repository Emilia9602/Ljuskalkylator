export function convertGramsToMilliliters(
    grams: number,
    density: number,
): number | null {
    if (
        !Number.isFinite(grams) ||
        grams < 0 ||
        !Number.isFinite(density) ||
        density <= 0
    ) {
        return null;
    }

    return grams / density;
}

export function convertMillilitersToGrams(
    milliliters: number,
    density: number,
): number | null {
    if (
        !Number.isFinite(milliliters) ||
        milliliters < 0 ||
        !Number.isFinite(density) ||
        density <= 0
    ) {
        return null;
    }

    return milliliters * density;
}