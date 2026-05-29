export const validateRequest = (schema) => (req, res, next) => {
  const parsed = schema.parse({
    body: req.body,
    params: req.params,
    query: req.query
  });

  req.body = parsed.body;
  req.params = parsed.params;
  req.validatedQuery = parsed.query;
  next();
};
