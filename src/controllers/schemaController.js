import { schemaService } from "../services/schemaService.js";

export const createSchema = async (req, res) => {
  const schema = await schemaService.create(req.body);
  res.status(201).json({ success: true, data: schema });
};

export const getSchemas = async (req, res) => {
  const schemas = await schemaService.findAll();
  res.json({ success: true, data: schemas });
};
