const { z } = require("zod");

const CLIMATES = ["chaud", "doux", "frais"];
const ATMOSPHERES = ["nordique", "mediterraneenne", "tropicale"];
const FOODS = ["locale", "exotique", "classique"];
const REGIONS = ["europe", "afrique", "asie", "ameriques", "oceanie"];
const LANDSCAPES = [
  "plage",
  "montagne",
  "foret",
  "safari",
  "ville",
  "campagne",
];
const SORTS = ["price_asc", "price_desc", "duration_asc", "duration_desc"];

const id = z.number().int().positive();
const month = z.number().int().min(1).max(12);
const optionalText = z.string().trim().max(1000).nullable().optional();

const stepSchema = z
  .object({
    day_number: z.number().int().positive(),
    step_title: z.string().trim().min(1).max(200),
    step_description: z.string().trim().max(5000).nullable().optional(),
  })
  .strict();

const packageBodySchema = z
  .object({
    title: z.string().trim().min(3).max(200),
    description: z.string().trim().min(10).max(5000),
    price_per_person: z.number().positive().max(999999.99),
    duration_days: z.number().int().positive().max(365),
    flight_hours: z.number().min(0).max(99.9),
    season_start: month,
    season_end: month,
    climate: z.enum(CLIMATES),
    atmosphere: z.enum(ATMOSPHERES),
    food: z.enum(FOODS),
    family_friendly: z.boolean().default(false),
    package_image: z.url().max(500),
    included: optionalText,
    not_included: optionalText,
    destination_id: id,
    landscape_ids: z.array(id).min(1),
    steps: z.array(stepSchema).min(1),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (new Set(data.landscape_ids).size !== data.landscape_ids.length) {
      ctx.addIssue({
        code: "custom",
        path: ["landscape_ids"],
        message: "Un paysage ne peut apparaître qu'une fois.",
      });
    }

    const days = data.steps.map((step) => step.day_number);
    if (new Set(days).size !== days.length) {
      ctx.addIssue({
        code: "custom",
        path: ["steps"],
        message: "Deux étapes ne peuvent pas avoir le même numéro de jour.",
      });
    }
    if (days.some((day) => day > data.duration_days)) {
      ctx.addIssue({
        code: "custom",
        path: ["steps"],
        message: "Une étape ne peut pas dépasser la durée de la formule.",
      });
    }
  });

const publicationBodySchema = z
  .object({
    is_published: z.boolean(),
  })
  .strict();

const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const catalogueFilters = {
  max_price: z.coerce.number().positive().optional(),
  min_duration: z.coerce.number().int().positive().optional(),
  max_duration: z.coerce.number().int().positive().optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  landscape: z.enum(LANDSCAPES).optional(),
  region: z.enum(REGIONS).optional(),
  sort: z.enum(SORTS).optional(),
};

const durationRange = (query) =>
  query.min_duration === undefined ||
  query.max_duration === undefined ||
  query.min_duration <= query.max_duration;

const durationRangeError = {
  path: ["min_duration"],
  message: "min_duration doit être inférieur ou égal à max_duration.",
};

const catalogueQuerySchema = z
  .object(catalogueFilters)
  .strict()
  .refine(durationRange, durationRangeError);

const adminCatalogueQuerySchema = z
  .object({
    ...catalogueFilters,
    published: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
  })
  .strict()
  .refine(durationRange, durationRangeError);

module.exports = {
  packageBodySchema,
  publicationBodySchema,
  idParamsSchema,
  catalogueQuerySchema,
  adminCatalogueQuerySchema,
};
