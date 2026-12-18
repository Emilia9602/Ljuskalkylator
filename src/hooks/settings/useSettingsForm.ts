import { useEffect, useMemo, useState } from "react"
import type { Material } from "../../types/material.types"
import type {
    PricingMethod,
    SettingWaxRatio,
    Settings,
} from "../../types/settings.types"
import type { WaxRow } from "../../components/settings/WaxDistributionSettings"
import useSettingsMutations from "./useSettingsMutations"

type SettingsFormValues = {
    default_fragrance_percentage: string
    default_fill_percentage: string
    pricing_method: PricingMethod
    default_markup: string
    default_margin: string
    default_vat: string
}

type UseSettingsFormProps = {
    settings: Settings | undefined
    waxRatios: SettingWaxRatio[]
    materials: Material[]
    activeWaxes: Material[]
}

function parseNumber(value: string): number {
    return Number(value.trim().replace(",", "."))
}

function isValidNumber(
    value: string,
    min: number,
    max: number,
    maxExclusive = false
): boolean {
    if (value.trim() === "") return false

    const number = parseNumber(value)

    if (!Number.isFinite(number)) return false
    if (number < min) return false

    return maxExclusive ? number < max : number <= max
}

function useSettingsForm({
    settings,
    waxRatios,
    materials,
    activeWaxes,
}: UseSettingsFormProps) {
    const {
        updateSettingsMutation,
        saveSettingWaxRatiosMutation,
    } = useSettingsMutations()

    const [formValues, setFormValues] =
        useState<SettingsFormValues | null>(null)
    const [waxRows, setWaxRows] = useState<WaxRow[]>([])
    const [saveError, setSaveError] = useState("")
    const [hasSaved, setHasSaved] = useState(false)

    useEffect(() => {
        if (!settings) return

        setFormValues({
            default_fragrance_percentage: String(
                settings.default_fragrance_percentage
            ),
            default_fill_percentage: String(
                settings.default_fill_percentage
            ),
            pricing_method: settings.pricing_method as PricingMethod,
            default_markup: String(settings.default_markup),
            default_margin: String(settings.default_margin),
            default_vat: String(settings.default_vat),
        })

        setWaxRows(
            waxRatios.map((ratio) => ({
                wax_material_id: ratio.wax_material_id,
                percentage: String(ratio.percentage),
            }))
        )

        setHasSaved(false)
    }, [settings, waxRatios])

    const waxById = useMemo(
        () => new Map(materials.map((material) => [material.id, material])),
        [materials]
    )

    const waxTotal = waxRows.reduce((total, row) => {
        const percentage = parseNumber(row.percentage)

        return total + (
            Number.isFinite(percentage) ? percentage : 0
        )
    }, 0)

    const archivedWaxExists = waxRows.some((row) => {
        const material = waxById.get(row.wax_material_id)

        return (
            !material ||
            material.type !== "wax" ||
            material.is_archived
        )
    })

    const waxIds = waxRows.map((row) => row.wax_material_id)

    const hasDuplicateWaxes = waxIds.some(
        (id, index) =>
            id !== "" &&
            waxIds.indexOf(id) !== index
    )

    const waxRowsValid = waxRows.length > 0 && waxRows.every((row) => {
        return (
            row.wax_material_id !== "" &&
            isValidNumber(row.percentage, 0, 100)
        )
    })

    const waxDistributionValid =
        waxRowsValid &&
        !archivedWaxExists &&
        !hasDuplicateWaxes &&
        Math.abs(waxTotal - 100) < 0.000001

    const pricingValuesValid = formValues !== null && (
        isValidNumber(formValues.default_markup, 0, Infinity) &&
        isValidNumber(formValues.default_margin, 0, 100, true)
    )

    const formValid = formValues !== null && (
        isValidNumber(
            formValues.default_fragrance_percentage,
            0,
            100
        ) &&
        isValidNumber(
            formValues.default_fill_percentage,
            1,
            100
        ) &&
        pricingValuesValid &&
        isValidNumber(formValues.default_vat, 0, 100) &&
        waxDistributionValid
    )

    const isSaving =
        updateSettingsMutation.isPending ||
        saveSettingWaxRatiosMutation.isPending

    const isDirty = useMemo(() => {
        if (!settings || !formValues) return false

        const settingsChanged =
            parseNumber(formValues.default_fragrance_percentage) !==
            settings.default_fragrance_percentage ||
            parseNumber(formValues.default_fill_percentage) !==
            settings.default_fill_percentage ||
            formValues.pricing_method !== settings.pricing_method ||
            parseNumber(formValues.default_markup) !== settings.default_markup ||
            parseNumber(formValues.default_margin) !== settings.default_margin ||
            parseNumber(formValues.default_vat) !== settings.default_vat

        const ratiosChanged =
            waxRows.length !== waxRatios.length ||
            waxRows.some((row, index) => {
                const original = waxRatios[index]

                return (
                    !original ||
                    row.wax_material_id !== original.wax_material_id ||
                    parseNumber(row.percentage) !== original.percentage
                )
            })

        return settingsChanged || ratiosChanged
    }, [settings, formValues, waxRows, waxRatios])

    const updateField = <K extends keyof SettingsFormValues>(
        field: K,
        value: SettingsFormValues[K]
    ) => {
        setFormValues((current) =>
            current
                ? { ...current, [field]: value }
                : current
        )
        setHasSaved(false)
        setSaveError("")
    }

    const updateWaxRow = (
        index: number,
        field: keyof WaxRow,
        value: string
    ) => {
        setWaxRows((current) =>
            current.map((row, rowIndex) =>
                rowIndex === index
                    ? { ...row, [field]: value }
                    : row
            )
        )
        setHasSaved(false)
        setSaveError("")
    }

    const addWaxRow = () => {
        const availableWax = activeWaxes.find(
            (wax) =>
                !waxRows.some(
                    (row) => row.wax_material_id === wax.id
                )
        )

        if (!availableWax) return

        setWaxRows((current) => [
            ...current,
            {
                wax_material_id: availableWax.id,
                percentage: "0",
            },
        ])

        setHasSaved(false)
        setSaveError("")
    }

    const removeWaxRow = (index: number) => {
        setWaxRows((current) =>
            current.filter((_, rowIndex) => rowIndex !== index)
        )
        setHasSaved(false)
        setSaveError("")
    }

    const handleSave = async () => {
        if (!settings || !formValues || !formValid || !isDirty) return

        setSaveError("")
        setHasSaved(false)

        try {
            await updateSettingsMutation.mutateAsync({
                id: settings.id,
                updates: {
                    default_fragrance_percentage: parseNumber(
                        formValues.default_fragrance_percentage
                    ),
                    default_fill_percentage: parseNumber(
                        formValues.default_fill_percentage
                    ),
                    pricing_method: formValues.pricing_method,
                    default_markup: parseNumber(formValues.default_markup),
                    default_margin: parseNumber(formValues.default_margin),
                    default_vat: parseNumber(formValues.default_vat),
                },
            })

            await saveSettingWaxRatiosMutation.mutateAsync(
                waxRows.map((row, index) => ({
                    wax_material_id: row.wax_material_id,
                    percentage: parseNumber(row.percentage),
                    sort_order: index,
                }))
            )

            setHasSaved(true)
        } catch {
            setSaveError(
                "Inställningarna kunde inte sparas. Kontrollera anslutningen och försök igen."
            )
        }
    }

    return {
        formValues,
        waxRows,
        waxTotal,
        waxDistributionValid,
        hasDuplicateWaxes,
        formValid,
        isDirty,
        isSaving,
        saveError,
        hasSaved,
        parseNumber,
        isValidNumber,
        updateField,
        updateWaxRow,
        addWaxRow,
        removeWaxRow,
        handleSave,
    }
}

export default useSettingsForm
