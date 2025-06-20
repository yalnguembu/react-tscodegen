// Template for generating card components with metadata

// Metadata for card templates
export const CARD_TEMPLATE_METADATA = {
  extension: ".card.tsx",
  indexImportPattern: "export * from './{fileName}';",
  importStatements: [
    "import React from 'react';",
    "import { {{entityName}} } from '../{{typesPath}}';",
    "import { {{entityName}}View } from '../{{viewsPath}}';",
    "import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';",
    "import { Button } from '@/components/ui/button';",
    "import { Badge } from '@/components/ui/badge';",
    "import { Eye, Edit, Trash2 } from 'lucide-react';"
  ]
};

export const CARD_COMPONENT_TEMPLATE = `{{imports}}

export interface {{entityName}}CardProps {
  data: {{entityName}};
  className?: string;
  showActions?: boolean;
  onEdit?: (item: {{entityName}}) => void;
  onDelete?: (item: {{entityName}}) => void;
  onView?: (item: {{entityName}}) => void;
  compact?: boolean;
}

export function {{entityName}}Card({ 
  data, 
  className = '', 
  showActions = true,
  onEdit,
  onDelete,
  onView,
  compact = false
}: {{entityName}}CardProps) {
  const viewInstance = new {{entityName}}View(data);
  
  return (
    <Card className={\`\${compact ? 'h-auto' : ''} \${className}\`}>
      <CardHeader className={compact ? 'pb-2' : ''}>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className={compact ? 'text-base' : 'text-lg'}>{{cardTitle}}</CardTitle>
            {!compact && (
              <CardDescription>
                {{entityName}} Details
              </CardDescription>
            )}
          </div>
          {showActions && (
            <div className="flex gap-1">
              {onView && (
                <Button 
                  variant="ghost"
                  size="sm"
                  onClick={() => onView(data)}
                  title="View Details"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              )}
              {onEdit && (
                <Button 
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(data)}
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </Button>
              )}
              {onDelete && (
                <Button 
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(data)}
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className={compact ? 'py-2' : ''}>
        <div className={compact ? 'space-y-1' : 'space-y-2'}>
{{cardFields}}
        </div>
      </CardContent>
      
      {!compact && (
        <CardFooter className="pt-2">
          <Badge variant="outline" className="text-xs">
            {{entityName}} • Last updated: {new Date().toLocaleDateString()}
          </Badge>
        </CardFooter>
      )}
    </Card>
  );
}`;

export const CARD_FIELD_TEMPLATE = `          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-muted-foreground">{{fieldLabel}}:</span>
            <span className="text-sm">{viewInstance.get{{capitalizedPropName}}()}</span>
          </div>`;

export const CARD_INDEX_TEMPLATE = `// Auto-generated card components for displaying entity data

{{exportStatements}}`;

export const CARD_EXPORT_STATEMENT_TEMPLATE = `export * from './{{fileName}}';`;
