import { useQuery } from "@tanstack/react-query"
import { getSettingWaxRatios } from "../../services/settings.service"

export const settingWaxRatiosQueryKey = ["setting-wax-ratios"]

function useSettingWaxRatios() {
    return useQuery({
        queryKey: settingWaxRatiosQueryKey,
        queryFn: getSettingWaxRatios,
    })
}

export default useSettingWaxRatios