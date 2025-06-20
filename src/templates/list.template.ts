// Template for generating React list components with metadata
// These template strings are processed by the contract-builder.ts

// Metadata for list templates
export const LIST_TEMPLATE_METADATA = {
  extension: ".list.tsx",
  indexImportPattern: "export * from './{fileName}';",
  importStatements: [
    "import { useState } from 'react';",
    "import { {{typeName}} } from '../{{typesPath}}';",
    "import { Button } from '@/components/ui/button';",
    "import { Input } from '@/components/ui/input';",
    "import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';",
    "import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';",
    "import { Badge } from '@/components/ui/badge';",
    "import { Skeleton } from '@/components/ui/skeleton';"
  ]
};

// Metadata for list component templates
export const LIST_COMPONENT_TEMPLATE_METADATA = {
  extension: ".list.tsx",
  indexImportPattern: "export * from './{fileName}';",
  importStatements: [
    "import React from 'react';",
    "import { {{itemType}} } from '../{{typesPath}}';",
    "import { {{cardComponentName}} } from './{{cardsPath}}/{{cardComponentFile}}';",
    "import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';",
    "import { Badge } from '@/components/ui/badge';",
    "import { Button } from '@/components/ui/button';",
    "import { Skeleton } from '@/components/ui/skeleton';",
    "import { AlertCircle, RefreshCw } from 'lucide-react';",
    "import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';"
  ]
};

// Template for a list component
export const LIST_TEMPLATE = `{{imports}}

interface {{typeName}}ListProps {
  data: {{typeName}}[];
  isLoading?: boolean;
  onEdit?: (item: {{typeName}}) => void;
  onDelete?: (item: {{typeName}}) => void;
  onPageChange?: (page: number) => void;
  totalPages?: number;
  currentPage?: number;
}

export function {{typeName}}List({ 
  data, 
  isLoading = false,
  onEdit,
  onDelete,
  onPageChange,
  totalPages = 1,
  currentPage = 1
}: {{typeName}}ListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Handle filtering data if needed
  const filteredData = searchQuery 
    ? data.filter(item => 
        Object.values(item).some(
          value => value && String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    : data;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{{humanizedName}} List</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{{humanizedName}} List</CardTitle>
          <Badge variant="secondary">{filteredData.length} items</Badge>
        </div>
        <Input
          placeholder="Search {{humanizedName.toLowerCase()}}..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {{tableHeaders}}
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No {{humanizedName.toLowerCase()}} found.
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((item) => (
                <TableRow key={item.id || Math.random()}>
                  {{tableRows}}
                  <TableCell>
                    <div className="flex gap-2">
                      {onEdit && (
                        <Button size="sm" variant="outline" onClick={() => onEdit(item)}>
                          Edit
                        </Button>
                      )}
                      {onDelete && (
                        <Button size="sm" variant="destructive" onClick={() => onDelete(item)}>
                          Delete
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        
        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onPageChange?.(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              Previous
            </Button>
            <Badge variant="outline" className="px-3 py-1">
              Page {currentPage} of {totalPages}
            </Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onPageChange?.(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}`;

// Template for table header
export const TABLE_HEADER_TEMPLATE = `<TableHead>{{headerName}}</TableHead>`;

// Template for table row
export const TABLE_ROW_TEMPLATE = `<TableCell>{{cellValue}}</TableCell>`;

// Template for generating list components for GET method responses

export const LIST_COMPONENT_TEMPLATE = `{{imports}}

export interface {{entityName}}ListProps {
  items: {{itemType}}[];
  loading?: boolean;
  error?: string | null;
  onEdit?: (item: {{itemType}}) => void;
  onDelete?: (item: {{itemType}}) => void;
  onView?: (item: {{itemType}}) => void;
  onRefresh?: () => void;
  className?: string;
  compact?: boolean;
  showActions?: boolean;
}

export function {{entityName}}List({
  items,
  loading = false,
  error = null,
  onEdit,
  onDelete,
  onView,
  onRefresh,
  className = '',
  compact = false,
  showActions = true
}: {{entityName}}ListProps) {
  
  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Loading {{entityNameLower}}...</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="pt-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error loading {{entityNameLower}}</AlertTitle>
            <AlertDescription className="mt-2">
              {error}
              {onRefresh && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={onRefresh}
                  className="mt-2"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
              )}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!items || items.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{{listTitle}}</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <p className="text-muted-foreground mb-4">No {{entityNameLower}} found</p>
          <p className="text-sm text-muted-foreground mb-4">There are no items to display.</p>
          {onRefresh && (
            <Button variant="outline" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>{{listTitle}}</CardTitle>
            <Badge variant="secondary" className="mt-2">
              {items.length} item{items.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {items.map((item, index) => (
          <{{cardComponentName}}
            key={{{keyField}} || index}
            data={item}
            onEdit={onEdit}
            onDelete={onDelete}
            onView={onView}
            compact={compact}
            showActions={showActions}
          />
        ))}
      </CardContent>
    </Card>
  );
}`;

export const LIST_INDEX_TEMPLATE = `// Auto-generated list components for GET method responses

{{exportStatements}}`;

export const LIST_EXPORT_STATEMENT_TEMPLATE = `export * from './{{fileName}}';`;
