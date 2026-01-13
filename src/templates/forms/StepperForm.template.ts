export const STEPPER_FORM_TEMPLATE = `import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "react-i18next"
import { Button } from "@/shared/components/ui/button"
import { Form } from "@/shared/components/ui/form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Progress } from "@/shared/components/ui/progress"
import { LoaderIcon, ChevronLeft, ChevronRight } from "lucide-react"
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
}

export const {{entityName}}{{formType}}Form: React.FC<{{entityName}}{{formType}}FormProps> = ({ 
  onSubmit, 
  onCancel, 
  isLoading = false, 
  defaultValues,
  {{initialDataParam}}
}) => {
  const { t } = useTranslation()
  const [currentStep, setCurrentStep] = useState(0)

  const form = useForm<{{requestType}}>({
    resolver: zodResolver(z{{requestType}}),
    defaultValues: {
      ...defaultValues,
      {{initialDataSpread}}
    },
  })

  const steps = [
{{stepDefinitions}}
  ]

  const totalSteps = steps.length
  const progress = ((currentStep + 1) / totalSteps) * 100

  const handleNext = async () => {
    const fieldsToValidate = steps[currentStep].fields
    const isValid = await form.trigger(fieldsToValidate as any)
    
    if (isValid && currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  {{relationshipHooks}}

  const handleSubmit = (values: {{requestType}}) => {
    if (onSubmit) {
      onSubmit(values, form.setError)
    }
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{t("{{camelCaseTag}}.form.{{formAction}}.title")}</CardTitle>
        <CardDescription>{t("{{camelCaseTag}}.form.{{formAction}}.description")}</CardDescription>
        
        <div className="space-y-2 pt-4">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{steps[currentStep].title}</span>
            <span>
              {t("common.step")} {currentStep + 1} {t("common.of")} {totalSteps}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {steps[currentStep].content}
            </div>

            {form.formState.errors.root && (
              <div className="bg-destructive/15 text-destructive text-sm font-medium p-3 rounded-md animate-in fade-in slide-in-from-top-1">
                {form.formState.errors.root.message}
              </div>
            )}

            <div className="flex justify-between pt-6">
              <div>
                {currentStep > 0 && (
                  <Button type="button" variant="outline" onClick={handlePrevious} disabled={isLoading}>
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    {t("common.previous")}
                  </Button>
                )}
              </div>
              
              <div className="flex space-x-4">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
                  {t("common.cancel")}
                </Button>
                
                {currentStep < totalSteps - 1 ? (
                  <Button type="button" onClick={handleNext} disabled={isLoading}>
                    {t("common.next")}
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={isLoading}>
                    {isLoading && <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />}
                    {t("{{camelCaseTag}}.form.{{formAction}}.submit")}
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
`

export default STEPPER_FORM_TEMPLATE
