export interface OpenApiSpec {
  paths: Record<string, Record<string, EndpointDefinition>>
  components: {
    schemas: Record<string, SchemaDefinition>
    parameters?: Record<string, ParameterDefinition>
    responses?: Record<string, ResponseDefinition>
  }
}

export interface EndpointDefinition {
  tags?: string[]
  summary?: string
  requestBody?: {
    required: boolean
    content: {
      "application/json": {
        schema: SchemaReference | SchemaDefinition
      }
    }
  }
  responses: Record<
    string,
    {
      description: string
      content?: {
        "application/json": {
          schema: SchemaReference | SchemaDefinition
        }
      }
    }
  >
  parameters?: ParameterDefinition[]
  operationId?: string
}

export interface SchemaDefinition {
  type?: string
  properties?: Record<string, any>
  required?: string[]
  items?: SchemaDefinition
  enum?: string[]
  format?: string
  allOf?: (SchemaDefinition | SchemaReference)[]
}

export interface SchemaReference {
  $ref: string
}

export interface ParameterDefinition {
  name: string
  in: "path" | "query" | "header"
  required?: boolean
  schema: SchemaDefinition
}

export interface ResponseDefinition {
  description: string
  content?: {
    "application/json": {
      schema: SchemaDefinition | SchemaReference
    }
  }
}

export interface EndpointInfo {
  path: string
  method: HttpMethod
  endpoint: EndpointDefinition
  operationId: string
}

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH"

export interface GeneratorOptions {
  spec?: string
  output?: string
  outDir?: string
  hooks?: boolean | string
  services?: boolean | string
  components?: boolean | string
  autoComponents?: boolean | string
  entities?: boolean | string
  mocks?: boolean | string
  fakesData?: boolean | string
  input?: string
  forms?: boolean
  list?: boolean
  fromAll?: boolean
}

export type GeneratorType = "hooks" | "components" | "autoComponents" | "mocks" | "fakesData" | "entities" | "services"
