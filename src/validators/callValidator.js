import { z } from "zod";

export const callValidator = z.object({
  body: z.object({
    schemaId: z.string().uuid().optional(),
    schemaName: z.string().min(2).optional(),
    prompt: z.string().min(1),
    model: z.string().min(1).optional()
  }).refine((data) => data.schemaId || data.schemaName, {
    message: "Either schemaId or schemaName is required",
    path: ["schemaId"]
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});
