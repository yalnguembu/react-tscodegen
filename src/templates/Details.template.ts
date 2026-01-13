export const DETAILS_TEMPLATE = `import { useTranslation } from "react-i18next"
import { {{entityName}} } from "@/shared/api/types.gen"
import { Separator } from "@/shared/components/ui/separator"

interface {{entityName}}DetailsProps {
  data: {{entityName}}
}

export function {{entityName}}Details({ data }: {{entityName}}DetailsProps) {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {{detailsFields}}
      </div>
    </div>
  )
}
`
export default DETAILS_TEMPLATE
