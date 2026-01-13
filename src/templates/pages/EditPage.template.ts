export const EDIT_PAGE_TEMPLATE = `import { useNavigate, useParams } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { {{entityName}}EditForm } from "../components/{{entityName}}EditForm"
import { use{{entityName}}Mutations } from "../hooks/use{{entityName}}Mutations"
import { use{{entityName}}Detail } from "../hooks/use{{entityName}}Detail"
import { Update{{entityName}}Request } from "@/shared/api/types.gen"
import { CreatePageHeader } from "@/shared/components/CreatePageHeader"
import { PageLoader } from "@/shared/components/PageLoader"

export function Edit{{entityName}}Page() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { id } = useParams({ from: "/_protected/{{camelCaseTag}}/$id/edit" })
  
  const { {{camelCaseTag}}, isLoading, isError } = use{{entityName}}Detail(id)
  const { updateMutation } = use{{entityName}}Mutations()

  const handleSubmit = (data: Update{{entityName}}Request, setError: any) => {
    updateMutation.mutate(
      { path: { id }, body: data },
      {
        onSuccess: () => {
          navigate({ to: "/{{camelCaseTag}}" })
        },
        onError: (error: any) => {},
      }
    )
  }

  const handleCancel = () => {
    navigate({ to: "/{{camelCaseTag}}" })
  }

  if (isLoading) {
    return <PageLoader />
  }

  if (isError || !{{camelCaseTag}}) {
    return (
      <div className="container mx-auto py-6">
        <p>{t("{{camelCaseTag}}.form.edit.loadError")}</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      <CreatePageHeader
        title={t("{{camelCaseTag}}.form.edit.title")}
        breadcrumbs={[
          { label: t("navigation.dashboard"), href: "/dashboard" },
          { label: t("{{camelCaseTag}}.title"), href: "/{{camelCaseTag}}" },
          { label: t("{{camelCaseTag}}.actions.edit") },
        ]}
      />
      <div className="mt-6">
        <{{entityName}}EditForm
          initialData={{{camelCaseTag}}}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={updateMutation.isPending}
        />
      </div>
    </div>
  )
}
`

export default EDIT_PAGE_TEMPLATE
