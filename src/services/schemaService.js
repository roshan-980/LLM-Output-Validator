import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { buildZodSchema } from "../utils/zodSchemaBuilder.js";

export const schemaService = {
  async create(data) {
    try {
      buildZodSchema(data.schemaJson);
    } catch (error) {
      throw new AppError(`Invalid JSON schema: ${error.message}`, 400);
    }

    const existingSchema = await prisma.schemaRegistry.findUnique({
      where: { name: data.name }
    });

    if (existingSchema) {
      throw new AppError(`Schema with name "${data.name}" already exists`, 409);
    }

    return prisma.schemaRegistry.create({ data });
  },

  async findAll() {
    return prisma.schemaRegistry.findMany({
      orderBy: { createdAt: "desc" }
    });
  },

  async findByIdOrName({ schemaId, schemaName }) {
    const schema = await prisma.schemaRegistry.findFirst({
      where: schemaId ? { id: schemaId } : { name: schemaName }
    });

    if (!schema) {
      throw new AppError("Schema not found", 404);
    }

    return schema;
  }
};
