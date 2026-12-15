
const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body, { abortEarly: false, stripUnknown: true });

    if (!result.success) {
      return res.status(400).json({
        message: "Données invalides.",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req.body = result.data;
    return next();
  };

module.exports = validate;