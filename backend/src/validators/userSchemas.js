const { z } = require("zod");

const userSchema = z.object({
    firstname: z.string().min(2).max(60),
    lastname: z.string().min(2).max(60),
    email: z.email().max(255),
    password: z.string().min(8),
    telephone: z.string().regex(/^[0-9+\-\s\(\)]+$/).optional(),
});

const updateUserSchema = userSchema.omit({ password: true });

module.exports = { userSchema, updateUserSchema };