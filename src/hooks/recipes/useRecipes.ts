import { useQuery } from "@tanstack/react-query"
import { getRecipes } from "../../services/recipe.service"

export const recipesQueryKey = ["recipes"]

function useRecipes() {
    return useQuery({
        queryKey: recipesQueryKey,
        queryFn: () => getRecipes(),
    })
}

export default useRecipes