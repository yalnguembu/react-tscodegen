import {
  BaseSpecializedGenerator,
  GenerationContext,
  GeneratedFile,
} from "./BaseSpecializedGenerator.js";
import { ExtractedSchemas } from "./ExtractorUtils.js";
import { CREATE_FORM_GEN_TEMPLATE } from "../templates/CreateForm.template.js";
import { EDIT_FORM_GEN_TEMPLATE } from "../templates/EditForm.template.js";

export class FormGenerator extends BaseSpecializedGenerator {
  protected fileType = "forms";

  shouldGenerate(context: GenerationContext): boolean {
    return !!(context.endpoints.create || context.endpoints.update);
  }

  generate(context: GenerationContext): GeneratedFile[] {
    const files: GeneratedFile[] = [];

    // Generate create form if create endpoint exists
    if (context.endpoints.create && context.schemas.createRequest) {
      files.push(this.generateCreateForm(context));
    }

    // Generate edit form if update endpoint exists
    if (context.endpoints.update && context.schemas.updateRequest) {
      files.push(this.generateEditForm(context));
    }

    return files;
  }

  private generateCreateForm(context: GenerationContext): GeneratedFile {
    return this.generateForm(context, {
      schemaKey: "createRequest",
      template: CREATE_FORM_GEN_TEMPLATE,
      fileName: `${context.tag}CreateForm.tsx`,
    });
  }

  private generateEditForm(context: GenerationContext): GeneratedFile {
    return this.generateForm(context, {
      schemaKey: "updateRequest",
      template: EDIT_FORM_GEN_TEMPLATE,
      fileName: `${context.tag}EditForm.tsx`,
    });
  }

  /**
   * Generate form with shared logic to eliminate duplication
   */
  private generateForm(
    context: GenerationContext,
    options: {
      schemaKey: keyof ExtractedSchemas;
      template: string;
      fileName: string;
    }
  ): GeneratedFile {
    const { tag, schemas } = context;
    const { schemaKey, template, fileName } = options;

    const schema = schemas[schemaKey];
    const formFields = schema ? this.generateFormFields(schema.definition) : "";

    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
      formFields,
      relationshipImports: this.generateRelationshipImports(schema?.definition),
      relationshipQuery: this.generateRelationshipQuery(schema?.definition),
      relationshipHooks: this.generateRelationshipHookImports(
        schema?.definition
      ),
    };

    const content = this.processTemplate(template, variables);
    const filePath = `features/${this.toKebabCase(
      tag
    )}s/components/${fileName}`;

    return { path: filePath, content };
  }

  /**
   * Generate imports for UI components needed for relationship fields
   */
  private generateRelationshipImports(schema?: any): string {
    if (!schema?.properties) return "";

    const hasRelationshipFields = Object.keys(schema.properties).some(
      (fieldName) => this.isRelationshipField(fieldName)
    );

    if (!hasRelationshipFields) return "";

    return `import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"`;
  }

  /**
   * Generate imports for UI components needed for relationship fields
   */
  private generateRelationshipQuery(schema?: any): string {
    if (!schema?.properties) return "";

    const relationshipFields = Object.keys(schema.properties).filter(
      (fieldName) => this.isRelationshipField(fieldName)
    );

    if (relationshipFields.length === 0) return "";

    const uniqueEntities = [
      ...new Set(
        relationshipFields.map((fieldName) => {
          const entityName = this.getEntityNameFromRelationshipField(fieldName);
          return entityName;
        })
      ),
    ];

    return uniqueEntities
      .map(
        (entityName) => `
const { getAll${entityName} } = use${entityName}()
const { data: userDropdownData, isLoading: is${entityName}Loading } = getAll${entityName}()
const ${entityName}Options = ${entityName}DropdownData && ${entityName}DropdownData.data
 ? ${entityName}DropdownData.data.map((c) => ({ value: c.id, label: c.name }))
 : []`
      )
      .join("\n");
  }

  /**
   * Generate imports for entity hooks needed for relationship fields
   */
  private generateRelationshipHookImports(schema?: any): string {
    if (!schema?.properties) return "";

    const relationshipFields = Object.keys(schema.properties).filter(
      (fieldName) => this.isRelationshipField(fieldName)
    );

    if (relationshipFields.length === 0) return "";

    const uniqueEntities = [
      ...new Set(
        relationshipFields.map((fieldName) => {
          const entityName = this.getEntityNameFromRelationshipField(fieldName);
          return entityName;
        })
      ),
    ];

    return uniqueEntities
      .map((entityName) => {
        const hookName = `use${entityName}`;
        return `import { ${hookName} } from "@/hooks/${hookName}"`;
      })
      .join("\n");
  }
}
