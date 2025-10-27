import { z } from "zod";

// Define the shape of the POST body
export const NoteCreate = z.object({
    wine: z.string().min(1, "Wine name is required"),
    rating: z.number().int().min(1).max(5),
    notes: z.string().optional().default("")
});
export type NoteCreate = z.infer<typeof NoteCreate>;

// DB row type (helps with IntelliSense and safety)
export type NoteRow = {
    id: number;
    wine: string;
    rating: number;
    notes: string;
    created_at: string;
};