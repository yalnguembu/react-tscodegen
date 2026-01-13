export const HOOK_DETAIL_TEMPLATE = `import { useQuery } from "@tanstack/react-query"
import { getApi{{entityName}}DetailByIdOptions } from "@/shared/api/@tanstack/react-query.gen"

export const use{{entityName}}Detail = (id: string) => {
    const query = useQuery({
        ...getApi{{entityName}}DetailByIdOptions({ path: { id } }),
        staleTime: 5 * 60 * 1000, // 5 minutes
        enabled: !!id,
    })

    return {
        {{camelCaseTag}}: query.data?.data,
        isLoading: query.isLoading,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    }
}
`

export default HOOK_DETAIL_TEMPLATE
