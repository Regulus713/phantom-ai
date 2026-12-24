import { z } from "zod";

export const projectSpecSummarySchema = z.object({
  id: z.string().min(1),
  filename: z.string().min(1),
  createdAt: z.iso.datetime(),
});

export const projectSpecListResponseSchema = z.object({
  specs: z.array(projectSpecSummarySchema),
});

export type ProjectSpecSummary = z.infer<typeof projectSpecSummarySchema>;
