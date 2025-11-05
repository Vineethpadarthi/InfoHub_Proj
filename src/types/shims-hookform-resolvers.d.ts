declare module '@hookform/resolvers/zod' {
  import { Resolver, FieldValues } from 'react-hook-form';
  import { z } from 'zod';

  export function zodResolver<TFieldValues extends FieldValues>(
    schema: z.ZodSchema<TFieldValues, any, any>,
    schemaOptions?: Partial<z.ParseParams>,
    resolverOptions?: { mode?: 'async' | 'sync'; raw?: boolean }
  ): Resolver<z.infer<typeof schema>>;

  export * from '@hookform/resolvers/zod/dist/zod';
}
