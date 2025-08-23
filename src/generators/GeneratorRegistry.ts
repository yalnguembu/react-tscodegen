import { BaseSpecializedGenerator, GenerationContext } from "./BaseSpecializedGenerator.js"
import { FormGenerator } from "./FormGenerator.js"
import { ListPageGenerator } from "./ListPageGenerator.js"
import { HookGenerator } from "./HookGenerator.js"
import { StoreGenerator } from "./StoreGenerator.js"

export class GeneratorRegistry {
  private generators: BaseSpecializedGenerator[] = []

  constructor() {
    this.registerDefaultGenerators()
  }

  /**
   * Register all default generators
   */
  private registerDefaultGenerators(): void {
    this.generators.push(
      new FormGenerator(),
      new ListPageGenerator(),
      new HookGenerator(),
      new StoreGenerator()
    )
  }

  /**
   * Register a custom generator
   */
  registerGenerator(generator: BaseSpecializedGenerator): void {
    this.generators.push(generator)
  }

  /**
   * Get all generators that should run for the given context
   */
  getApplicableGenerators(context: GenerationContext): BaseSpecializedGenerator[] {
    return this.generators.filter(generator => generator.shouldGenerate(context))
  }

  /**
   * Get all registered generators
   */
  getAllGenerators(): BaseSpecializedGenerator[] {
    return [...this.generators]
  }

  /**
   * Remove a generator by type
   */
  removeGenerator(generatorClass: new () => BaseSpecializedGenerator): void {
    this.generators = this.generators.filter(
      generator => !(generator instanceof generatorClass)
    )
  }

  /**
   * Clear all generators
   */
  clearGenerators(): void {
    this.generators = []
  }
}