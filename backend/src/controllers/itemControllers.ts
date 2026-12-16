import type { Request, Response } from "express";
import models from "../models/index.js";

interface Item {
  id?: number;
  title: string;
}

const browse = (req: Request, res: Response): void => {
  models.item
    .findAll()
    .then(([rows]) => res.send(rows))
    .catch((err: Error) => {
      console.error(err);
      res.sendStatus(500);
    });
};

const read = (req: Request, res: Response): void => {
  models.item
    .find(Number(req.params.id))
    .then(([rows]) => {
      if (rows[0] == null) {
        res.sendStatus(404);
      } else {
        res.send(rows[0]);
      }
    })
    .catch((err: Error) => {
      console.error(err);
      res.sendStatus(500);
    });
};

const edit = (req: Request, res: Response): void => {
  const item: Item = {
    ...req.body,
    id: Number(req.params.id),
  };

  models.item
    .update(item)
    .then(([result]) => {
      if (result.affectedRows === 0) {
        res.sendStatus(404);
      } else {
        res.sendStatus(204);
      }
    })
    .catch((err: Error) => {
      console.error(err);
      res.sendStatus(500);
    });
};

const add = (req: Request, res: Response): void => {
  const item: Item = req.body;

  models.item
    .insert(item)
    .then(([result]) => {
      res.location(`/items/${result.insertId}`).sendStatus(201);
    })
    .catch((err: Error) => {
      console.error(err);
      res.sendStatus(500);
    });
};

const destroy = (req: Request, res: Response): void => {
  models.item
    .delete(Number(req.params.id))
    .then(([result]) => {
      if (result.affectedRows === 0) {
        res.sendStatus(404);
      } else {
        res.sendStatus(204);
      }
    })
    .catch((err: Error) => {
      console.error(err);
      res.sendStatus(500);
    });
};

export default { browse, read, edit, add, destroy };