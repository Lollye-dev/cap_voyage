const { z } = require("zod");

const CLIMATES = ["chaud", "doux", "frais"];
const AMBIANCES = ["nordique", "mediterraneenne", "tropicale"];
const CUISINES = ["locale", "exotique", "classique"];
const REGIONS = ["europe", "afrique", "asie", "ameriques", "oceanie"];
const PAYSAGES = ["plage", "montagne", "foret", "safari", "ville"];
const SORTS = ["price_asc", "price_desc", "duration_asc", "duration_desc"];

const month = z.number().int().min(1).max(12);

const etapeSchema = z.object({
  dayNumber: z.number().int().positive(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).nullable().optional(),
});

const formuleBodySchema = z
  .object({
    title: z.string().trim().min(3).max(200),
    description: z.string().trim().min(10).max(5000),
    destinationId: z.number().int().positive(),
    pricePerPerson: z.number().positive().max(999999.99),
    durationDays: z.number().int().positive().max(365),
    flightHours: z.number().min(0).max(99.9).nullable().optional(),
    seasonStart: month,
    seasonEnd: month,
    climate: z.enum(CLIMATES),
    ambiance: z.enum(AMBIANCES),
    cuisine: z.enum(CUISINES),
    familyFriendly: z.boolean().default(false),
    isPublished: z.boolean().default(false),
    imageUrl: z.url().max(500).nullable().optional(),
    paysageIds: z.array(z.number().int().positive()).min(1),
    etapes: z.array(etapeSchema).min(1),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (new Set(data.paysageIds).size !== data.paysageIds.length) {
      ctx.addIssue({
        code: "custom",
        path: ["paysageIds"],
        message: "Un paysage ne peut apparaître qu'une fois.",
      });
    }

    const days = data.etapes.map((etape) => etape.dayNumber);
    if (new Set(days).size !== days.length) {
      ctx.addIssue({
        code: "custom",
        path: ["etapes"],
        message: "Deux étapes ne peuvent pas avoir le même numéro de jour.",
      });
    }
    if (days.some((day) => day > data.durationDays)) {
      ctx.addIssue({
        code: "custom",
        path: ["etapes"],
        message: "Une étape ne peut pas dépasser la durée de la formule.",
      });
    }
  });

const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const catalogueQuerySchema = z
  .object({
    region: z.enum(REGIONS).optional(),
    paysage: z.enum(PAYSAGES).optional(),
    maxPrice: z.coerce.number().positive().optional(),
    minDays: z.coerce.number().int().positive().optional(),
    maxDays: z.coerce.number().int().positive().optional(),
    sort: z.enum(SORTS).optional(),
  })
  .strict()
  .refine(
    (q) =>
      q.minDays === undefined ||
      q.maxDays === undefined ||
      q.minDays <= q.maxDays,
    {
      path: ["minDays"],
      message: "minDays doit être inférieur ou égal à maxDays.",
    },
  );

module.exports = { formuleBodySchema, idParamsSchema, catalogueQuerySchema };
