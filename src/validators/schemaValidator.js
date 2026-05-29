import { z } from "zod";

export const createSchemaValidator = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    description: z.string().max(500).optional(),
    schemaJson: z.record(z.string(), z.any())
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});
