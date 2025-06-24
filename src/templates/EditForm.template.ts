// Edit Form Template
export const EDIT_FORM_GEN_TEMPLATE = `import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Textarea } from '@/shared/components/ui/textarea'
import { Checkbox } from "@/shared/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import { LoaderIcon } from 'lucide-react'
import { createTranslationHelper } from '@/shared/hooks/useTranslationHelper'
import { Update{{entityName}}Request } from '@/shared/api'
import { z{{updateRequestSchema}}  } from '@/shared/api/zod.gen'

interface {{entityName}}EditFormProps {
  {{camelCaseTag}}Id: string
  initialData: Update{{entityName}}Request
  onSubmit: (data: Update{{entityName}}Request) => void
  onCancel: () => void
  isLoading?: boolean
  mode?: 'edit' | 'create'
}

export const {{entityName}}EditForm: React.FC<{{entityName}}EditFormProps> = ({ {{camelCaseTag}}Id, initialData, onSubmit, onCancel, isLoading = false, mode = 'edit' }) => {
  const { t } = useTranslation()
  const tc = createTranslationHelper(t)

  const form = useForm<Update{{entityName}}Request>({
    resolver: zodResolver(z{{updateRequestSchema}}),
    defaultValues: initialData,
  })

  useEffect(() => {
    if (initialData && mode === 'edit') {
      form.reset({ ...initialData })
    }
  }, [initialData, form, mode])

  const handleSubmit = (values: Update{{entityName}}Request) => {
    if (onSubmit) {
     onSubmit({ ...values, id: {{camelCaseTag}}Id })
    }
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{tc('{{camelCaseTag}}.form.edit.title')}</CardTitle>
        <CardDescription>{tc('{{camelCaseTag}}.form.edit.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {{formFields}}
            </div>
            <div className="flex justify-end space-x-4 pt-6">
              <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
                {tc('common.cancel')}
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />}
                {tc('{{camelCaseTag}}.form.edit.submit')}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}`
