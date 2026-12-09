import { z } from 'zod';

export const searchPromptBody = z.object({
    body: z.object({
        prompt: z.string("Please provide a prompt.").trim()
            .min(2, "Prompt must be at least 2 characters")
            .max(100, "Maximum number of characters for a prompt is 100.")
    }).strict()
})