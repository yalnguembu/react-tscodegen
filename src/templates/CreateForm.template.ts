// Create Form Template
export const CREATE_FORM_GEN_TEMPLATE = `  
import React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Checkbox } from "@/shared/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shared/components/ui/form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { LoaderIcon } from "lucide-react"
import { {{entityName}}Request } from "@/shared/api"
import { z{{entityName}}Request } from "@/shared/api/zod.gen"
{{relationshipImports}}
{{relationshipHooks}}

interface {{entityName}}CreateFormProps {
  onSubmit: (data: {{entityName}}Request) => void
  onCancel: () => void
  isProcessing?: boolean
  defaultValues?: Partial<{{entityName}}Request>
}

export const {{entityName}}CreateForm: React.FC<{{entityName}}CreateFormProps> = ({ onSubmit, onCancel, isProcessing = false, defaultValues }) => {
  const { t } = useTranslation()

  const form = useForm<{{entityName}}Request>({
    resolver: zodResolver(z{{entityName}}Request),
    defaultValues: {
      ...defaultValues,
    },
  })

  {{relationshipQuery}}

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{t("{{camelCaseTag}}s.form.create.title")}</CardTitle>
        <CardDescription>{t("{{camelCaseTag}}s.form.create.description")}</CardDescription>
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
`;
