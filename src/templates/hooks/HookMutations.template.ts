export const HOOK_MUTATIONS_TEMPLATE = `import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { useTranslation } from "react-i18next"
import { createErrorHandler } from "@/shared/lib/errorHandling"
import { useErrorHandling } from "@/shared/hooks/useErrorHandling"
import {
    postApi{{entityName}}Mutation,
    putApi{{entityName}}Mutation,
    deleteApi{{entityName}}ByIdMutation,
    getApi{{entityName}}ByIdQueryKey,
    getApi{{entityName}}DetailByIdQueryKey,
    getApi{{entityName}}DropdownQueryKey,
    postApi{{entityName}}SearchQueryKey,
} from "@/shared/api/@tanstack/react-query.gen"
import { Create{{entityName}}Request, Update{{entityName}}Request } from "@/shared/api/types.gen"
import type { UseFormSetError } from "react-hook-form"

export const use{{entityName}}Mutations = () => {
    const { t } = useTranslation()
    const queryClient = useQueryClient()
    const { createFormMutationErrorHandler } = useErrorHandling()

    const invalidateCommonQueries = () => {
        queryClient.invalidateQueries({ queryKey: getApi{{entityName}}DropdownQueryKey() })
        queryClient.invalidateQueries({ queryKey: postApi{{entityName}}SearchQueryKey() })
        queryClient.invalidateQueries({ queryKey: ["{{camelCaseTag}}", "search"] })
    }

    const create{{entityName}}Mutation = useMutation({
        ...postApi{{entityName}}Mutation(),
        onSuccess: () => {
            toast.success(t("{{camelCaseTag}}.messages.create.success"))
            invalidateCommonQueries()
        },
        onError: (error) => {
            if (!error) return;
        }
    })

    const update{{entityName}}Mutation = useMutation({
        ...putApi{{entityName}}Mutation(),
        onSuccess: (result, variables) => {
            toast.success(t("{{camelCaseTag}}.messages.update.success"))
            invalidateCommonQueries()

            if (result.success === true && variables.body?.id) {
                const id = variables.body.id
                queryClient.invalidateQueries({ queryKey: getApi{{entityName}}ByIdQueryKey({ path: { id } }) })
                queryClient.invalidateQueries({ queryKey: getApi{{entityName}}DetailByIdQueryKey({ path: { id } }) })
            }
        },
    })

    const delete{{entityName}}Mutation = useMutation({
        ...deleteApi{{entityName}}ByIdMutation(),
        onSuccess: (_, variables) => {
            toast.success(t("{{camelCaseTag}}.messages.delete.success"))
            invalidateCommonQueries()

            if (variables.path?.id) {
                const id = variables.path.id
                queryClient.removeQueries({ queryKey: getApi{{entityName}}ByIdQueryKey({ path: { id } }) })
                queryClient.removeQueries({ queryKey: getApi{{entityName}}DetailByIdQueryKey({ path: { id } }) })
            }
        },
        onError: () =>
            createErrorHandler({
                toastMessage: t("{{camelCaseTag}}.messages.delete.error"),
            }),
    })

    const bulkDeleteMutation = useMutation({
        mutationFn: async (ids: string[]) => {
            const results = await Promise.allSettled(
                ids.map((id) =>
                    deleteApi{{entityName}}ByIdMutation().mutationFn!({
                        path: { id },
                        query: { deletionReason: t("{{camelCaseTag}}.bulk.deleteReason") },
                    }),
                ),
            )
            return results
        },
        onSuccess: (results) => {
            const successCount = results.filter((r) => r.status === "fulfilled").length
            const failureCount = results.filter((r) => r.status === "rejected").length

            if (successCount > 0) {
                toast.success(t("{{camelCaseTag}}.messages.delete.success", { count: successCount }))
                invalidateCommonQueries()
            }

            if (failureCount > 0) {
                toast.error(t("{{camelCaseTag}}.bulk.partialError", { count: failureCount }))
            }
        },
        onError: () =>
            toast.error(t("{{camelCaseTag}}.bulk.deleteError"))
    })

    const create{{entityName}}WithValidation = (data: Create{{entityName}}Request, setError: UseFormSetError<Create{{entityName}}Request>, onSuccess?: () => void) => {
        create{{entityName}}Mutation.mutate(
            { body: data },
            {
                onSuccess: () => onSuccess?.(),
                onError: createFormMutationErrorHandler(setError, {
                    toastMessage: t("{{camelCaseTag}}.messages.create.error")
                }),
            },
        )
    }

    const update{{entityName}}WithValidation = (data: Update{{entityName}}Request, setError: UseFormSetError<Update{{entityName}}Request>, onSuccess?: () => void) => {
        update{{entityName}}Mutation.mutate(
            { body: data },
            {
                onSuccess: () => onSuccess?.(),
                onError: createFormMutationErrorHandler(setError, {
                    toastMessage: t("{{camelCaseTag}}.messages.update.error")
                }),
            },
        )
    }

    return {
        createMutation: create{{entityName}}Mutation,
        updateMutation: update{{entityName}}Mutation,
        deleteMutation: delete{{entityName}}Mutation,
        bulkDeleteMutation,
        create{{entityName}}WithValidation,
        update{{entityName}}WithValidation,
        delete{{entityName}}: (id: string) => delete{{entityName}}Mutation.mutate({ path: { id } }),
        isMutating: create{{entityName}}Mutation.isPending || update{{entityName}}Mutation.isPending || delete{{entityName}}Mutation.isPending || bulkDeleteMutation.isPending
    }
}
`

export default HOOK_MUTATIONS_TEMPLATE
