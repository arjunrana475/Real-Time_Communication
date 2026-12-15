import { z } from "zod";

export const onboardingSchema = z.object({
    name: z.string()
        .trim()
        .min(1, "Name is required")
        .max(50, "Name cannot exceed 50 characters"),

    username: z.string()
        .trim()
        .toLowerCase()
        .min(3, "Username must have at least 3 characters")
        .max(30, "Username cannot exceed 30 characters")
        .regex(/^[a-z0-9_]+$/, "Only letters, numbers and underscores are allowed"),

    bio: z.string()
        .trim()
        .max(150, "Bio cannot exceed 150 characters")
        .optional()
});