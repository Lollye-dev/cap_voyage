const MYSQL_ERRORS = {
  ER_NO_REFERENCED_ROW_2: {
    status: 400,
    message: "Une référence (destination ou paysage) n'existe pas.",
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

  const known = MYSQL_ERRORS[err.code];
  if (known) {
    return res.status(known.status).json({ message: known.message });
  }

  console.error(err);
  return res.status(500).json({ message: "Erreur interne du serveur." });
};

module.exports = errorHandler;
