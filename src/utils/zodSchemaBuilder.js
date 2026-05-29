import { z } from "zod";

const primitiveBuilders = {
  string: () => z.string(),
  number: () => z.number(),
  integer: () => z.number().int(),
  boolean: () => z.boolean(),
  null: () => z.null()
};

export const buildZodSchema = (jsonSchema) => {
  if (!jsonSchema || typeof jsonSchema !== "object") {
    throw new Error("Schema must be a JSON object");
  }

  return buildNode(jsonSchema);
};

const buildNode = (node) => {
  if (Array.isArray(node.enum)) {
    const literals = node.enum.map((value) => z.literal(value));
    return literals.length === 1 ? literals[0] : z.union(literals);
  }

  if (Array.isArray(node.type)) {
    return z.union(node.type.map((type) => buildNode({ ...node, type })));
  }

  if (node.type === "object" || node.properties) {
    const shape = {};
    const required = new Set(node.required || []);

    for (const [key, value] of Object.entries(node.properties || {})) {
      const fieldSchema = buildNode(value);
      shape[key] = required.has(key) ? fieldSchema : fieldSchema.optional();
    }

    const objectSchema = z.object(shape);
    return node.additionalProperties === true ? objectSchema.passthrough() : objectSchema.strict();
  }

  if (node.type === "array") {
    return z.array(buildNode(node.items || {}));
  }

  if (primitiveBuilders[node.type]) {
    let schema = primitiveBuilders[node.type]();

    if (node.minLength !== undefined && schema.min) schema = schema.min(node.minLength);
    if (node.maxLength !== undefined && schema.max) schema = schema.max(node.maxLength);
    if (node.minimum !== undefined && schema.min) schema = schema.min(node.minimum);
    if (node.maximum !== undefined && schema.max) schema = schema.max(node.maximum);
    if (node.nullable) schema = schema.nullable();

    return schema;
  }

  return z.any();
};
