import type { Resolver, FieldValues } from 'react-hook-form';
import type { ZodType, ZodTypeDef } from 'zod';

declare module '@hookform/resolvers/zod' {
  export function zodResolver<
    TFieldValues extends FieldValues = FieldValues,
    TContext = unknown,
  >(
    schema: ZodType<TFieldValues, ZodTypeDef, unknown>,
    schemaOptions?: object,
    factoryOptions?: { mode?: 'async' | 'sync' },
  ): Resolver<TFieldValues, TContext>;
}
