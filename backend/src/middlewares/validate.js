const validate =
  (schema, source = "body") =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return res.status(400).json({
        error: {
          status: 400,
          message: "Les données envoyées sont invalides.",
          details: result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
      });
    }

    req.validated = { ...req.validated, [source]: result.data };
    return next();
  };

module.exports = validate;
