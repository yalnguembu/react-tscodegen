// Edit Form Template
export const EDIT_FORM_GEN_TEMPLATE = `import React, { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Checkbox } from "@/shared/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shared/components/ui/form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { LoaderIcon } from "lucide-react"
import { System{{entityName}}Request, {{entityName}}Resource } from "@/shared/api"
import { zSystem{{entityName}}Request } from "@/shared/api/zod.gen"
{{relationshipImports}}
{{relationshipHooks}}

interface {{entityName}}EditFormProps {
  initialData: {{entityName}}Resource
  onSubmit: (data: System{{entityName}}Request) => void
  onCancel: () => void
  isProcessing?: boolean
}

export const {{entityName}}EditForm: React.FC<{{entityName}}EditFormProps> = ({ initialData, onSubmit, onCancel, isProcessing = false }) => {
  const { t } = useTranslation()

  const form = useForm<System{{entityName}}Request>({
    resolver: zodResolver(zSystem{{entityName}}Request),
    defaultValues: initialData,
  })

  {{relationshipQuery}}

  useEffect(() => {
    form.reset({ ...initialData })
  }, [initialData, form])

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{t("{{camelCaseTag}}s.form.edit.title")}</CardTitle>
        <CardDescription>{t("{{camelCaseTag}}s.form.edit.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {{formFields}}
            </div>
            <div className="flex justify-end space-x-4 pt-6">
              <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isProcessing}>
                {isProcessing && <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />}
                {t("{{camelCaseTag}}s.form.edit.submit")}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
`
