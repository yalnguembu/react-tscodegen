// Template for generating React Query hook files with metadata
// These template strings are processed by the contract-builder.ts

// Metadata for hook template
export const HOOK_TEMPLATE_METADATA = {
  extension: ".hook.ts",
  indexImportPattern: "export * from './{fileName}';",
  importStatements: [
    "import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';",
    "import { {{serviceName}} } from '../{{servicesPath}}';"
  ]
};

// Template for a query hook (GET operations)
export const QUERY_HOOK_TEMPLATE = `
/**
 * Hook for {{methodName}} operation
 */
export function {{methodName}}({{params}}{{commaBeforeOptions}}options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['{{resourceName}}', '{{serviceMethodName}}'{{keyParams}}],
    queryFn: () => {{serviceName}}.{{serviceMethodName}}({{methodParams}}),
    ...options
  });
}
`;

// Template for a mutation hook (POST, PUT, DELETE, PATCH operations)
export const MUTATION_HOOK_TEMPLATE = `
/**
 * Hook for {{methodName}} operation
 */
export function {{methodName}}(options?: { onSuccess?: () => void; onError?: (error: any) => void }) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({{mutationParams}}) => {{serviceName}}.{{serviceMethodName}}({{methodParams}}),
    onSuccess: () => {
      // Invalidate related queries after mutation
      queryClient.invalidateQueries({ queryKey: ['{{resourceName}}'] });
      options?.onSuccess?.();
    },
    onError: (error) => {
      options?.onError?.(error);
    }
  });
}
`;

// Template for hook file imports
export const HOOK_IMPORTS_TEMPLATE = `{{imports}}`;
