import {
  BaseSpecializedGenerator,
  GenerationContext,
  GeneratedFile,
} from "./BaseSpecializedGenerator.js";
import { ExtractedSchemas } from "./ExtractorUtils.js";
import MODAL_FORM_TEMPLATE from "../templates/forms/ModalForm.template.js";
import STANDARD_FORM_TEMPLATE from "../templates/forms/StandardForm.template.js";
import STEPPER_FORM_TEMPLATE from "../templates/forms/StepperForm.template.js";
import DETAILS_TEMPLATE from "../templates/Details.template.js";
import { LayoutSelector, FormLayoutType } from "../utils/layoutSelector.js";
import { FieldTypeDetector } from "../utils/fieldTypeDetector.js";

export class FormGenerator extends BaseSpecializedGenerator {
  protected fileType = "forms";
  private fieldDetector = new FieldTypeDetector();

  shouldGenerate(context: GenerationContext): boolean {
    return !!(context.endpoints.create || context.endpoints.update);
  }

  generate(context: GenerationContext): GeneratedFile[] {
    const files: GeneratedFile[] = [];

    if (context.endpoints.create && context.schemas.createRequest) {
      files.push(this.generateCreateForm(context));
    }

    if (context.endpoints.update && context.schemas.updateRequest) {
      files.push(this.generateEditForm(context));
    } else if (context.endpoints.update && context.schemas.createRequest) {
      files.push(this.generateEditForm(context, true));
    }

    if (context.schemas.entity) {
      files.push(this.generateDetailsComponent(context));
    }

    return files;
  }

  private generateCreateForm(context: GenerationContext): GeneratedFile {
    return this.generateForm(context, {
      schemaKey: "createRequest",
      formType: "Create",
      formAction: "create",
    });
  }

  private generateEditForm(context: GenerationContext, useCreateSchema = false): GeneratedFile {
    return this.generateForm(context, {
      schemaKey: useCreateSchema ? "createRequest" : "updateRequest",
      formType: "Edit",
      formAction: "edit",
    });
  }

  private generateDetailsComponent(context: GenerationContext): GeneratedFile {
    const { tag, schemas } = context;
    const entityName = this.toPascalCase(tag);
    const camelCaseTag = this.toCamelCase(tag);

    const detailsFields = this.generateDetailsFields(schemas.entity?.definition, camelCaseTag);

    const variables = {
      entityName,
      detailsFields
    };

    const content = this.processTemplate(DETAILS_TEMPLATE, variables);
    const fileName = `${entityName}Details.tsx`;
    const filePath = `features/${camelCaseTag}/components/${fileName}`;

    return { path: filePath, content };
  }

  private generateDetailsFields(schema: any, featureName: string): string {
    if (!schema?.properties) return "";

    const fields = this.fieldDetector.filterRelevantFields(schema);

    return fields.map(([name]) => {
      return `<div className="space-y-1">
          <h4 className="text-sm font-medium leading-none">{t("${featureName}.fields.${name}")}</h4>
          <p className="text-sm text-muted-foreground">{data.${name}?.toString() || "-"}</p>
        </div>`
    }).join("\n        ");
  }

  private generateForm(
    context: GenerationContext,
    options: {
      schemaKey: keyof ExtractedSchemas;
      formType: "Create" | "Edit";
      formAction: "create" | "edit";
    }
  ): GeneratedFile {
    const { tag, schemas } = context;
    const { schemaKey, formType, formAction } = options;
    const entityName = this.toPascalCase(tag);
    const camelCaseTag = this.toCamelCase(tag);

    const schema = schemas[schemaKey];
    if (!schema) {
      throw new Error(`Schema ${schemaKey} not found for ${tag}`);
    }

    const fieldCount = this.fieldDetector.countRelevantFields(schema.definition);
    const layout = LayoutSelector.selectFormLayout(fieldCount);

    let template: string;
    switch (layout.formType) {
      case FormLayoutType.MODAL:
        template = MODAL_FORM_TEMPLATE;
        break;
      case FormLayoutType.STEPPER:
        template = STEPPER_FORM_TEMPLATE;
        break;
      case FormLayoutType.STANDARD:
      default:
        template = STANDARD_FORM_TEMPLATE;
        break;
    }

    const formFields = this.generateFormFields(schema.definition, entityName);

    const stepDefinitions = layout.formType === FormLayoutType.STEPPER
      ? this.generateStepDefinitions(schema.definition)
      : "";

    const variables = {
      entityName,
      camelCaseTag,
      requestType: `${formType}${entityName}Request`,
      formType,
      formAction,
      formFields,
      stepDefinitions,
      relationshipImports: this.generateRelationshipImports(schema.definition),
      relationshipHooksImports: this.generateRelationshipHookImports(schema.definition, entityName),
      relationshipHooks: this.generateRelationshipHook(schema.definition),
      initialDataProp: formType === "Edit" ? "initialData?: Partial<" + formType + entityName + "Request>" : "",
      initialDataParam: formType === "Edit" ? "initialData," : "",
      initialDataSpread: formType === "Edit" ? "...initialData," : "",
    };

    const content = this.processTemplate(template, variables);
    const fileName = `${entityName}${formType}Form.tsx`;
    const filePath = `features/${camelCaseTag}/components/${fileName}`;

    return { path: filePath, content };
  }

  private generateStepDefinitions(schema: any): string {
    const fields = this.fieldDetector.filterRelevantFields(schema);
    const fieldNames = fields.map(([name]) => name);

    const stepGroups = LayoutSelector.getStepGroups(fieldNames, 6);

    return stepGroups.map((group, index) => {
      const stepTitle = `Step ${index + 1}`;
      const stepFields = group.map(field => `"${field}"`).join(", ");

      return `    {
      title: t("${stepTitle}"),
      fields: [${stepFields}],
      content: (
        <>
          ${group.map(fieldName => `{/* Field: ${fieldName} */}`).join("\n          ")}
        </>
      )
    }`;
    }).join(",\n");
  }

  private generateRelationshipImports(schema?: any): string {
    if (!schema?.properties) return "";

    const hasRelationshipFields = Object.keys(schema.properties).some(
      (fieldName) => this.isRelationshipField(fieldName)
    );

    if (!hasRelationshipFields) return "";

    return `import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/shared/components/ui/command"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/shared/lib/utils"`;
  }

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

  private getUniqueEntities(schema?: any): string[] {
    if (!schema?.properties) return [];

    const relationshipFields = Object.keys(schema.properties).filter(
      (fieldName) => this.isRelationshipField(fieldName)
    );

    if (relationshipFields.length === 0) return [];

    return [
      ...new Set(
        relationshipFields.map((fieldName) => {
          const entityName = this.getEntityNameFromRelationshipField(fieldName);
          return entityName;
        })
      ),
    ];
  }

  private generateRelationshipHookImports(schema?: any, entityName?: string): string {
    const uniqueEntities = this.getUniqueEntities(schema);
    if (uniqueEntities.length === 0) return "";

    return uniqueEntities
      .map(
        (relationnalEntityName) => `import { get${relationnalEntityName}OptionsQuery } from "@/features/${entityName?.toLowerCase()}/hooks/use${entityName}Options"`
      )
      .join("\n");
  }

  private generateRelationshipHook(schema?: any): string {
    const uniqueEntities = this.getUniqueEntities(schema);
    if (uniqueEntities.length === 0) return "";
    return uniqueEntities
      .map((entityName) => {
        const entityNameToLowerCase = entityName.toLowerCase();
        return `const { data: ${entityNameToLowerCase}DropdownData, isLoading: is${entityName}Loading } = get${entityName}OptionsQuery()
        const ${entityNameToLowerCase}Options = ${entityNameToLowerCase}DropdownData && ${entityNameToLowerCase}DropdownData.data ? ${entityNameToLowerCase}DropdownData.data.map((c) => ({ value: c.id, label: c.name })) : []`;
      })
      .join("\n");
  }
}
