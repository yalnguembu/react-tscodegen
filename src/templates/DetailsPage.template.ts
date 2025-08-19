// Details Page Template
export const DETAILS_PAGE_GEN_TEMPLATE = `import {useEffect} from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Edit, ArrowLeft, Loader2 } from 'lucide-react'
import { use{{entityName}} } from '../hooks/use{{entityName}}'
import { Label } from '@/shared/components/ui/label'

const DetailItem = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 py-2 border-b">
    <Label className="font-semibold text-muted-foreground">{label}</Label>
    <div className="md:col-span-2">
      {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value ?? 'N/A')}
    </div>
  </div>
);

export function {{entityName}}DetailsPage() {
  const navigate = useNavigate()
  const { id } = useParams({ from: '/_protected/{{camelCaseTag}}/$id' })
  const {  selected{{entityName}}: data, get{{entityName}}Query, isLoading, isError } = use{{entityName}}()

  const handleEdit = () => {
    navigate({ to: \`\/_protected\/{{camelCaseTag}}s/\${id}/edit\` })
  }

  const handleBack = () => {
    navigate({ to: '/_protected/{{camelCaseTag}}s' })
  }

  useEffect(() => {
    if (id) {
      get{{entityName}}Query(id)
    }
  }, [])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="container mx-auto py-6 text-center">
        <p>{{entityName}} not found.</p>
        <Button variant="outline" onClick={handleBack} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to list
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to list
        </Button>
        <Button onClick={handleEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Edit {{entityName}}
        </Button>
      </div>

      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>{{entityName}} Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {Object.entries(data).map(([key, value]) => {
            if (key === 'id') return null; // Don't show ID by default
            const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
            return <DetailItem key={key} label={formattedKey} value={value} />;
          })}
        </CardContent>
      </Card>
    </div>
  )
}`
