import { z } from 'zod';

export const registerSchema = z.object({
    body: z.object({
        username: z.string()
                    .trim()
                    .toLowerCase()
                    .min(4, "Username must be at least 4 characters")
                    .regex(
                        /^[A-Za-z][A-Za-z0-9_]*$/, 
                          "Username must start with a letter and contain only letters, numbers, and underscores"
                    ),
    
        password: z.string().min(6, "Password must be at least 6 characters"),
    }).strict()
})

export const loginSchema = z.object({
    body: z.object({
        username: z.string().min(1),
        password: z.string().min(1)
    }).strict()
})