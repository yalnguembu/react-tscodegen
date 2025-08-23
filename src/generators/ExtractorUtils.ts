import { OpenApiSpec, SchemaDefinition, EndpointDefinition } from "../types.js"

export interface TaggedEndpoint {
  tag: string
  method: string
  path: string
  operationId?: string
  requestBodySchema?: string
  responseSchema?: string
  parameters?: any[]
}

export interface EndpointsByTag {
  create?: TaggedEndpoint
  update?: TaggedEndpoint
  getById?: TaggedEndpoint
  details?: TaggedEndpoint
  search?: TaggedEndpoint
  dropdown?: TaggedEndpoint
  list?: TaggedEndpoint
}

export interface EndpointTreeNode {
  path: string
  method?: string
  endpoint?: TaggedEndpoint
  children: Map<string, EndpointTreeNode>
  isLeaf: boolean
  tag?: string
}

export interface EndpointTree {
  root: EndpointTreeNode
  getAllEndpoints(): TaggedEndpoint[]
  getEndpointsByTag(tag: string): TaggedEndpoint[]
  traverse(callback: (node: EndpointTreeNode, depth: number) => void): void
}

export interface ExtractedSchemas {
  createRequest?: { name: string; definition: SchemaDefinition }
  updateRequest?: { name: string; definition: SchemaDefinition }
  entity?: { name: string; definition: SchemaDefinition }
  searchRequest?: { name: string; definition: SchemaDefinition }
  searchResponse?: { name: string; definition: SchemaDefinition }
  details?: { name: string; definition: SchemaDefinition }
}

export class EndpointExtractor {
  constructor(private spec: OpenApiSpec) {}

  /**
   * Build endpoint tree structure from OpenAPI spec
   */
  buildEndpointTree(): EndpointTree {
    const root: EndpointTreeNode = {
      path: '',
      children: new Map(),
      isLeaf: false
    }

    if (!this.spec.paths) {
      return this.createEndpointTree(root)
    }

    Object.entries(this.spec.paths).forEach(([path, pathItem]) => {
      if (!pathItem) return

      Object.entries(pathItem).forEach(([method, operation]) => {
        if (!operation || !operation.tags || operation.tags.length === 0) return

        const tag = operation.tags[0]
        const upperMethod = method.toUpperCase()
        const endpoint = this.createTaggedEndpoint(tag, upperMethod, path, operation)
        
        this.insertEndpointIntoTree(root, path, method, endpoint, tag)
      })
    })

    return this.createEndpointTree(root)
  }

  /**
   * Extract endpoints grouped by OpenAPI tags
   */
  extractEndpointsByTag(): Record<string, EndpointsByTag> {
    const endpointsByTag: Record<string, EndpointsByTag> = {}
    
    if (!this.spec.paths) return endpointsByTag

    Object.entries(this.spec.paths).forEach(([path, pathItem]) => {
      if (!pathItem) return

      Object.entries(pathItem).forEach(([method, operation]) => {
        if (!operation || !operation.tags || operation.tags.length === 0) return

        const tag = operation.tags[0]
        const upperMethod = method.toUpperCase()
        const endpoint = this.createTaggedEndpoint(tag, upperMethod, path, operation)

        if (!endpointsByTag[tag]) {
          endpointsByTag[tag] = {}
        }

        this.categorizeEndpoint(endpointsByTag[tag], endpoint, upperMethod, path)
      })
    })

    return endpointsByTag
  }

  /**
   * Extract schemas for a specific tag based on its endpoints
   */
  extractSchemasForTag(tag: string, endpoints: EndpointsByTag): ExtractedSchemas {
    const schemas: ExtractedSchemas = {}

    // Extract create request schema
    if (endpoints.create?.requestBodySchema) {
      const schema = this.getSchemaByName(endpoints.create.requestBodySchema)
      if (schema) {
        schemas.createRequest = { 
          name: endpoints.create.requestBodySchema, 
          definition: schema 
        }
      }
    }

    // Extract update request schema
    if (endpoints.update?.requestBodySchema) {
      const schema = this.getSchemaByName(endpoints.update.requestBodySchema)
      if (schema) {
        schemas.updateRequest = { 
          name: endpoints.update.requestBodySchema, 
          definition: schema 
        }
      }
    }

    // Extract entity schema from getById response
    if (endpoints.getById?.responseSchema) {
      const schema = this.getSchemaByName(endpoints.getById.responseSchema)
      if (schema) {
        schemas.entity = { 
          name: endpoints.getById.responseSchema, 
          definition: schema 
        }
      }
    }

    // Extract search schemas
    if (endpoints.search?.requestBodySchema) {
      const schema = this.getSchemaByName(endpoints.search.requestBodySchema)
      if (schema) {
        schemas.searchRequest = { 
          name: endpoints.search.requestBodySchema, 
          definition: schema 
        }
      }
    }

    if (endpoints.search?.responseSchema) {
      const schema = this.getSchemaByName(endpoints.search.responseSchema)
      if (schema) {
        schemas.searchResponse = { 
          name: endpoints.search.responseSchema, 
          definition: schema 
        }
      }
    }

    // Extract details schema
    if (endpoints.details?.responseSchema) {
      const schema = this.getSchemaByName(endpoints.details.responseSchema)
      if (schema) {
        schemas.details = { 
          name: endpoints.details.responseSchema, 
          definition: schema 
        }
      }
    }

    return schemas
  }

  /**
   * Create a TaggedEndpoint from raw data
   */
  private createTaggedEndpoint(
    tag: string, 
    method: string, 
    path: string, 
    operation: EndpointDefinition
  ): TaggedEndpoint {
    const endpoint: TaggedEndpoint = {
      tag,
      method,
      path,
      operationId: operation.operationId
    }

    // Extract request body schema
    if (operation.requestBody?.content?.["application/json"]?.schema) {
      const schema = operation.requestBody.content["application/json"].schema
      if ("$ref" in schema) {
        endpoint.requestBodySchema = this.extractSchemaNameFromRef(schema.$ref)
      }
    }

    // Extract response schema
    if (operation.responses?.["200"]?.content?.["application/json"]?.schema) {
      const schema = operation.responses["200"].content["application/json"].schema
      if ("$ref" in schema) {
        endpoint.responseSchema = this.extractSchemaNameFromRef(schema.$ref)
      }
    }

    endpoint.parameters = operation.parameters

    return endpoint
  }

  /**
   * Categorize endpoint based on method and path pattern
   */
  private categorizeEndpoint(
    endpointGroup: EndpointsByTag, 
    endpoint: TaggedEndpoint, 
    method: string, 
    path: string
  ): void {
    switch (method) {
      case "POST":
        if (/\/search$/.test(path)) {
          endpointGroup.search = endpoint
        } else if (/^\/[\w-]+$/.test(path) && !path.includes('{')) {
          // Match paths like /basic-users, /clubs, /coaches, etc. (but not paths with parameters)
          endpointGroup.create = endpoint
        } else if (/^\/[\w-]+\/[\w-]+$/.test(path) && !path.includes('{')) {
          // Match paths like /club-staff, /document-types, etc.
          endpointGroup.create = endpoint
        }
        break
      
      case "PUT":
      case "PATCH":
        if (/\/[{]id[}]$/.test(path)) {
          endpointGroup.update = endpoint
        }
        break
      
      case "GET":
        if (/\/detail\/[{]id[}]$/.test(path)) {
          endpointGroup.details = endpoint
        } else if (/\/[{]id[}]$/.test(path)) {
          endpointGroup.getById = endpoint
        } else if (/\/dropdown$/.test(path)) {
          endpointGroup.dropdown = endpoint
        } else if (/^\/[\w-]+$/.test(path) || /\/list$/.test(path)) {
          endpointGroup.list = endpoint
        }
        break
    }
  }

  /**
   * Get schema definition by name from components
   */
  private getSchemaByName(schemaName: string): SchemaDefinition | undefined {
    return this.spec.components?.schemas?.[schemaName]
  }

  /**
   * Extract schema name from $ref
   */
  private extractSchemaNameFromRef(ref: string): string {
    return ref.split("/").pop() || "Unknown"
  }

  /**
   * Insert endpoint into tree structure
   */
  private insertEndpointIntoTree(
    root: EndpointTreeNode,
    path: string,
    method: string,
    endpoint: TaggedEndpoint,
    tag: string
  ): void {
    const segments = path.split('/').filter(segment => segment !== '')
    let currentNode = root

    // Traverse/create tree structure for each path segment
    segments.forEach((segment, index) => {
      const isLastSegment = index === segments.length - 1
      
      if (!currentNode.children.has(segment)) {
        currentNode.children.set(segment, {
          path: segment,
          children: new Map(),
          isLeaf: false
        })
      }
      
      currentNode = currentNode.children.get(segment)!
      
      if (isLastSegment) {
        // This is a leaf node containing the actual endpoint
        if (!currentNode.children.has(method)) {
          currentNode.children.set(method, {
            path: method,
            method,
            endpoint,
            tag,
            children: new Map(),
            isLeaf: true
          })
        }
      }
    })
  }

  /**
   * Create EndpointTree instance with traversal methods
   */
  private createEndpointTree(root: EndpointTreeNode): EndpointTree {
    return {
      root,
      getAllEndpoints(): TaggedEndpoint[] {
        const endpoints: TaggedEndpoint[] = []
        this.traverse((node) => {
          if (node.isLeaf && node.endpoint) {
            endpoints.push(node.endpoint)
          }
        })
        return endpoints
      },
      getEndpointsByTag(tag: string): TaggedEndpoint[] {
        const endpoints: TaggedEndpoint[] = []
        this.traverse((node) => {
          if (node.isLeaf && node.endpoint && node.tag === tag) {
            endpoints.push(node.endpoint)
          }
        })
        return endpoints
      },
      traverse(callback: (node: EndpointTreeNode, depth: number) => void): void {
        const traverseRecursive = (node: EndpointTreeNode, depth: number) => {
          callback(node, depth)
          node.children.forEach(child => {
            traverseRecursive(child, depth + 1)
          })
        }
        traverseRecursive(this.root, 0)
      }
    }
  }
}