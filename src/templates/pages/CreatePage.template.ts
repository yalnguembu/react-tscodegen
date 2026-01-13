export const CREATE_PAGE_TEMPLATE = `import { useNavigate } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { {{entityName}}CreateForm } from "../components/{{entityName}}CreateForm"
import { use{{entityName}}Mutations } from "../hooks/use{{entityName}}Mutations"
import { Create{{entityName}}Request } from "@/shared/api/types.gen"
import { CreatePageHeader } from "@/shared/components/CreatePageHeader"

export function Create{{entityName}}Page() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { createMutation } = use{{entityName}}Mutations()

  const handleSubmit = (data: Create{{entityName}}Request, setError: any) => {
    createMutation.mutate(
      { body: data },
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

  return (
    <div className="container mx-auto py-6">
      <CreatePageHeader
        title={t("{{camelCaseTag}}.form.create.title")}
        breadcrumbs={[
          { label: t("navigation.dashboard"), href: "/dashboard" },
          { label: t("{{camelCaseTag}}.title"), href: "/{{camelCaseTag}}" },
          { label: t("{{camelCaseTag}}.actions.add") },
        ]}
      />
      <div className="mt-6">
        <{{entityName}}CreateForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={createMutation.isPending}
        />
      </div>
    </div>
  )
}
`

export default CREATE_PAGE_TEMPLATE
