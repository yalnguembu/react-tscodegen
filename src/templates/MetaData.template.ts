import { TemplateMetadata } from "./index.js"





// Template metadata (unchanged)
export const AUTO_COMPONENT_TEMPLATE_METADATA = {
  extension: ".tsx",
  indexImportPattern: "export * from './{fileName}';",
  importStatements: [
    "import React from 'react';",
    "import { useForm } from 'react-hook-form';",
    "import { zodResolver } from '@hookform/resolvers/zod';",
  ]
}