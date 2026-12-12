import {z} from "zod";
// Browser-provided conversation history is untrusted context, not authenticated facts.
export const chatHistory=z.array(z.object({role:z.enum(["user","assistant"]),text:z.string().trim().min(1).max(400)}).strict()).max(4).optional().default([]);
