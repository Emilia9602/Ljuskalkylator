import { ChevronDown } from "lucide-react"
import FormField from "../../ui/FormField"
import type { PurchaseUnit } from "../../../types/material.types"

interface MaterialPurchaseInfoProps {
    purchasePrice: string
    onPurchasePriceChange: (value: string) => void
    purchaseQuantity: string
    onPurchaseQuantityChange: (value: string) => void
    purchaseUnit: PurchaseUnit
    onPurchaseUnitChange: (unit: PurchaseUnit) => void
    usesFixedUnit: boolean
    isMissingPrice: boolean
    isMissingQuantity: boolean
    fieldErrors: Record<string, string>
    fieldClass: (missing: boolean, hasError?: boolean) => string
    selectClass: () => string
}

function MaterialPurchaseInfo({
    purchasePrice,
    onPurchasePriceChange,
    purchaseQuantity,
    onPurchaseQuantityChange,
    purchaseUnit,
    onPurchaseUnitChange,
    usesFixedUnit,
    isMissingPrice,
    isMissingQuantity,
    fieldErrors,
    fieldClass,
    selectClass,
}: MaterialPurchaseInfoProps) {
    return (
        <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">
                Inköpsuppgifter
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                    id="material-price"
                    label="Inköpspris inkl. moms (kr)"
                >
                    <input
                        id="material-price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={purchasePrice}
                        onChange={(event) =>
                            onPurchasePriceChange(event.target.value)
                        }
                        placeholder="Exempelvis 149"
                        aria-invalid={Boolean(
                            fieldErrors.price || fieldErrors.purchase
                        )}
                        className={fieldClass(
                            isMissingPrice,
                            Boolean(
                                fieldErrors.price || fieldErrors.purchase
                            )
                        )}
                    />

                    {fieldErrors.price && (
                        <p className="text-xs text-danger">
                            {fieldErrors.price}
                        </p>
                    )}

                    <p className="text-xs leading-relaxed text-muted">
                        Det senaste inköpet. Ett nytt inköp
                        ersätter det tidigare. Lämna tomt om
                        priset inte är känt.
                    </p>
                </FormField>

                <FormField
                    id="material-quantity"
                    label="Inköpt mängd"
                >
                    <input
                        id="material-quantity"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={purchaseQuantity}
                        onChange={(event) =>
                            onPurchaseQuantityChange(event.target.value)
                        }
                        placeholder="Exempelvis 1000"
                        aria-invalid={Boolean(
                            fieldErrors.quantity || fieldErrors.purchase
                        )}
                        className={fieldClass(
                            isMissingQuantity,
                            Boolean(
                                fieldErrors.quantity || fieldErrors.purchase
                            )
                        )}
                    />

                    {fieldErrors.quantity && (
                        <p className="text-xs text-danger">
                            {fieldErrors.quantity}
                        </p>
                    )}

                    {fieldErrors.purchase && (
                        <p className="text-xs text-danger">
                            {fieldErrors.purchase}
                        </p>
                    )}
                </FormField>

                <FormField
                    id="material-unit"
                    label="Inköpsenhet"
                    required
                >
                    {usesFixedUnit ? (
                        <div
                            id="material-unit"
                            className="flex min-h-12 items-center rounded-xl border border-border bg-background px-4 text-sm text-foreground"
                        >
                            Styck (st)
                        </div>
                    ) : (
                        <div className="relative">
                            <select
                                id="material-unit"
                                value={purchaseUnit}
                                onChange={(event) => {
                                    const selectedUnit = event.target.value

                                    if (
                                        selectedUnit === "g" ||
                                        selectedUnit === "ml"
                                    ) {
                                        onPurchaseUnitChange(selectedUnit)
                                    }
                                }}
                                className={selectClass()}
                            >
                                <option value="g">Gram (g)</option>
                                <option value="ml">
                                    Milliliter (ml)
                                </option>
                            </select>

                            <ChevronDown
                                size={18}
                                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-accent"
                                aria-hidden="true"
                            />
                        </div>
                    )}

                    <p className="text-xs leading-relaxed text-muted">
                        {usesFixedUnit
                            ? "Vekar och behållare räknas alltid i styck."
                            : "Välj enheten som mängden köptes i."}
                    </p>
                </FormField>
            </div>
        </div>
    )
}

export default MaterialPurchaseInfo
