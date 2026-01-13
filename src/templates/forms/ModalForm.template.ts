export const MODAL_FORM_TEMPLATE = `import React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shared/components/ui/form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { LoaderIcon } from "lucide-react"
import { {{requestType}} } from "@/shared/api"
import { z{{requestType}} } from "@/shared/api/zod.gen"
{{relationshipImports}}
{{relationshipHooksImports}}

interface {{entityName}}{{formType}}FormProps {
  onSubmit: (data: {{requestType}}, setError: any) => void
  onCancel: () => void
  isLoading?: boolean
  defaultValues?: Partial<{{requestType}}>
  {{initialDataProp}}
  style?: string
}

export const {{entityName}}{{formType}}Form: React.FC<{{entityName}}{{formType}}FormProps> = ({ 
  onSubmit, 
  onCancel, 
  isLoading = false, 
  defaultValues,
  {{initialDataParam}}
  style 
}) => {
  const { t } = useTranslation()

  const form = useForm<{{requestType}}>({
    resolver: zodResolver(z{{requestType}}),
    defaultValues: {
      ...defaultValues,
      {{initialDataSpread}}
    },
  })

  {{relationshipHooks}}

  const handleSubmit = (values: {{requestType}}) => {
    if (onSubmit) {
      onSubmit(values, form.setError)
    }
  }

  return (
    <Card className={\`w-full max-w-4xl mx-auto \${style}\`}>
      <CardHeader>
        <CardTitle>{t("{{camelCaseTag}}.form.{{formAction}}.title")}</CardTitle>
        <CardDescription>{t("{{camelCaseTag}}.form.{{formAction}}.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              {{formFields}}
            </div>

            {form.formState.errors.root && (
              <div className="bg-destructive/15 text-destructive text-sm font-medium p-3 rounded-md animate-in fade-in slide-in-from-top-1">
                {form.formState.errors.root.message}
              </div>
            )}

            <div className="flex justify-end space-x-4 pt-6">
              <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />}
                {t("{{camelCaseTag}}.form.{{formAction}}.submit")}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
`

export default MODAL_FORM_TEMPLATE
