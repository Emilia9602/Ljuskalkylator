import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
    saveSettingWaxRatios,
    updateSettings,
} from "../../services/settings.service"
import type { SettingsUpdate } from "../../types/settings.types"
import { settingsQueryKey } from "./useSettings"
import { settingWaxRatiosQueryKey } from "./useSettingWaxRatios"

type UpdateSettingsVariables = {
    id: string
    updates: SettingsUpdate
}

function useSettingsMutations() {
    const queryClient = useQueryClient()

    const updateSettingsMutation = useMutation({
        mutationFn: ({ id, updates }: UpdateSettingsVariables) =>
            updateSettings(id, updates),
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: settingsQueryKey,
            })
        },
    })

    const saveSettingWaxRatiosMutation = useMutation({
        mutationFn: saveSettingWaxRatios,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: settingWaxRatiosQueryKey,
            })
        },
    })

    return {
        updateSettingsMutation,
        saveSettingWaxRatiosMutation,
    }
}

export default useSettingsMutations