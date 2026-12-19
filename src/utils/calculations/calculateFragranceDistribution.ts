interface FragrancePart {
    waxWeight: number;
    fragranceWeight: number;
}

export interface FragranceDistribution {
    status: "complete" | "under" | "over";
    targetWeight: number;
    difference: number;
}

export function calculateFragranceDistribution(
    fragrancePercentage: string,
    parts: readonly FragrancePart[] | null,
    expectedPartCount: number,
): FragranceDistribution | null {
    if (
        !fragrancePercentage.trim() ||
        !parts ||
        parts.length === 0 ||
        parts.length !== expectedPartCount
    ) {
        return null;
    }

    const percentage = Number(fragrancePercentage);

    if (
        !Number.isFinite(percentage) ||
        percentage < 0 ||
        parts.some(
            (part) =>
                !Number.isFinite(part.waxWeight) ||
                part.waxWeight <= 0 ||
                !Number.isFinite(part.fragranceWeight) ||
                part.fragranceWeight < 0,
        )
    ) {
        return null;
    }

    const totalWaxWeight = parts.reduce(
        (total, part) => total + part.waxWeight,
        0,
    );

    const assignedFragrance = parts.reduce(
        (total, part) => total + part.fragranceWeight,
        0,
    );

    const targetWeight = totalWaxWeight * (percentage / 100);
    const difference = targetWeight - assignedFragrance;

    if (
        !Number.isFinite(targetWeight) ||
        !Number.isFinite(difference)
    ) {
        return null;
    }

    if (Math.abs(difference) < 0.05) {
        return {
            status: "complete",
            targetWeight,
            difference: Math.abs(difference),
        };
    }

    return {
        status: difference > 0 ? "under" : "over",
        targetWeight,
        difference: Math.abs(difference),
    };
}