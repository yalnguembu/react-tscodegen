import { BaseSpecializedGenerator, GenerationContext } from "./BaseSpecializedGenerator.js"
import { FormGenerator } from "./FormGenerator.js"
import { ListPageGenerator } from "./ListPageGenerator.js"
import { HookGenerator } from "./HookGenerator.js"
import { StoreGenerator } from "./StoreGenerator.js"
import { DataGridGenerator } from "./DataGridGenerator.js"
import { RouteGenerator } from "./RouteGenerator.js"

export class GeneratorRegistry {
  private generators: BaseSpecializedGenerator[] = []

  constructor() {
    this.registerDefaultGenerators()
  }

  private registerDefaultGenerators(): void {
    this.generators.push(
      new HookGenerator(),
      new StoreGenerator(),
      new FormGenerator(),
      new DataGridGenerator(),
      new ListPageGenerator(),
      new RouteGenerator()
    )
  }

  registerGenerator(generator: BaseSpecializedGenerator): void {
    this.generators.push(generator)
  }

  getApplicableGenerators(context: GenerationContext): BaseSpecializedGenerator[] {
    return this.generators.filter(generator => generator.shouldGenerate(context))
  }

  getAllGenerators(): BaseSpecializedGenerator[] {
    return [...this.generators]
  }

  removeGenerator(generatorClass: new () => BaseSpecializedGenerator): void {
    this.generators = this.generators.filter(
      generator => !(generator instanceof generatorClass)
    )
  }

  clearGenerators(): void {
    this.generators = []
  }
}