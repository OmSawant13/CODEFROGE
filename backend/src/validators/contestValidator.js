const { z } = require('zod');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const contestProblemInputSchema = z.object({
  problemId: z.string().regex(objectIdRegex, 'Invalid problem ID'),
  points: z.number().int().min(1).max(1000).optional().default(100),
  order: z.number().int().min(0).optional(),
});

const createContestSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/)
      .optional(),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    startTime: z.string().datetime({ message: 'Valid ISO startTime is required' }),
    endTime: z.string().datetime({ message: 'Valid ISO endTime is required' }),
    problemIds: z.array(contestProblemInputSchema).min(1, 'Select at least one problem'),
    scoringRules: z
      .object({
        penaltyMinutesPerWrongSubmission: z.number().int().min(0).max(60).optional().default(5),
        partialScoring: z.boolean().optional().default(false),
      })
      .optional(),
  }),
});

const contestIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid contest ID'),
  }),
});

module.exports = {
  createContestSchema,
  contestIdParamSchema,
};
