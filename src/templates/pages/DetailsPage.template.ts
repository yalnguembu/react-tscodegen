export const DETAILS_PAGE_TEMPLATE = `import { useParams, useNavigate } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { use{{entityName}}Detail } from "../hooks/use{{entityName}}Detail"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Button } from "@/shared/components/ui/button"
import { PageLoader } from "@/shared/components/PageLoader"
import { CreatePageHeader } from "@/shared/components/CreatePageHeader"
import { Edit, ArrowLeft } from "lucide-react"
import { {{entityName}}Details } from "../components/{{entityName}}Details"

export function {{entityName}}DetailsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { id } = useParams({ from: "/_protected/{{camelCaseTag}}/$id" })
  
  const { {{camelCaseTag}}, isLoading, isError } = use{{entityName}}Detail(id)

  const handleEdit = () => {
    navigate({ to: \`/{{camelCaseTag}}/\${id}/edit\` })
  }

  const handleBack = () => {
    navigate({ to: "/{{camelCaseTag}}" })
  }

  if (isLoading) {
    return <PageLoader />
  }

  if (isError || !{{camelCaseTag}}) {
    return (
      <div className="container mx-auto py-6">
        <p>{t("{{camelCaseTag}}.messages.loadError")}</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      <CreatePageHeader
        title={t("{{camelCaseTag}}.details.title")}
        breadcrumbs={[
          { label: t("navigation.dashboard"), href: "/dashboard" },
          { label: t("{{camelCaseTag}}.title"), href: "/{{camelCaseTag}}" },
          { label: t("{{camelCaseTag}}.details.view") },
        ]}
      />
      
      <div className="mt-6 space-y-6">
        <div className="flex justify-between items-center">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("common.back")}
          </Button>
          <Button onClick={handleEdit}>
            <Edit className="mr-2 h-4 w-4" />
            {t("common.actions.edit")}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("{{camelCaseTag}}.details.information")}</CardTitle>
          </CardHeader>
          <CardContent>
             <{{entityName}}Details data={{{camelCaseTag}}} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
`

export default DETAILS_PAGE_TEMPLATE
