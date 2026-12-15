const KNOWN_ERRORS = {
  ER_NO_REFERENCED_ROW_2: {
    status: 404,
    message: "Une ressource référencée n'existe pas.",
  },
  ER_ROW_IS_REFERENCED_2: {
    status: 409,
    message:
      "Cette ressource est utilisée ailleurs et ne peut pas être supprimée.",
  },
  ER_DUP_ENTRY: { status: 409, message: "Cette ressource existe déjà." },
  ER_CHECK_CONSTRAINT_VIOLATED: {
    status: 400,
    message: "Une contrainte de la base de données n'est pas respectée.",
  },
};

const errorHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: {
        status: 400,
        message: "Le corps de la requête n'est pas un JSON valide.",
      },
    });
  }

  const known = KNOWN_ERRORS[err.code];
  if (known) {
    return res.status(known.status).json({ error: known });
  }

  console.error(err);
  return res.status(500).json({
    error: { status: 500, message: "Erreur interne du serveur." },
  });
};

module.exports = errorHandler;
