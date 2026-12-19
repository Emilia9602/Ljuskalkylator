export function formatNumber(value: number, decimals = 1): string {
    return new Intl.NumberFormat("sv-SE", {
        maximumFractionDigits: decimals,
        minimumFractionDigits: 0,
    }).format(value)
}

export function formatMoney(value: number): string {
    return `${new Intl.NumberFormat("sv-SE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)}\u00A0kr`
}

export function formatDate(value: string | null | undefined): string {
    if (!value) {
        return "Datum saknas"
    }

    const dateValue = /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? `${value}T12:00:00`
        : value

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) {
        return "Datum saknas"
    }

    return new Intl.DateTimeFormat("sv-SE", {
        day: "numeric",
        month: "short",
        year: "numeric",
    })
        .format(date)
        .replace(".", "")
}
