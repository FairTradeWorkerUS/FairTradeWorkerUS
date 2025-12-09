// Enterprise CRM - Transform Pipeline
// v2.2.0-400K-CRUISE-CONTROL
// Data transformation pipeline

export type Transformer<T, R> = (input: T) => R | Promise<R>;

/**
 * Transform Pipeline
 * Chain multiple transformations together
 */
export class TransformPipeline<T> {
  private transformers: Array<Transformer<any, any>> = [];

  /**
   * Add transformer to pipeline
   */
  pipe<R>(transformer: Transformer<T, R>): TransformPipeline<R> {
    const pipeline = new TransformPipeline<R>();
    pipeline.transformers = [...this.transformers, transformer] as any;
    return pipeline as any;
  }

  /**
   * Execute pipeline
   */
  async execute(input: T): Promise<any> {
    let result: any = input;

    for (const transformer of this.transformers) {
      result = await transformer(result);
    }

    return result;
  }

  /**
   * Execute pipeline synchronously (if all transformers are sync)
   */
  executeSync(input: T): any {
    let result: any = input;

    for (const transformer of this.transformers) {
      result = transformer(result);
    }

    return result;
  }

  /**
   * Create new pipeline
   */
  static create<T>(): TransformPipeline<T> {
    return new TransformPipeline<T>();
  }
}
