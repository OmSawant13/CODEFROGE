const { z } = require('zod');
const { SUPPORTED_LANGUAGES } = require('../utils/constants');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const runCodeSchema = z.object({
  body: z.object({
    problemId: z.string().regex(objectIdRegex, 'Invalid problem ID'),
    language: z.enum(SUPPORTED_LANGUAGES, {
      errorMap: () => ({ message: 'Unsupported programming language' }),
    }),
    sourceCode: z
      .string({ required_error: 'Source code is required' })
      .min(1, 'Source code cannot be empty')
      .max(65536, 'Source code cannot exceed 64 KB'),
    customInput: z.string().max(16384).optional(),
  }),
});

const submitCodeSchema = z.object({
  body: z.object({
    problemId: z.string().regex(objectIdRegex, 'Invalid problem ID'),
    contestId: z.string().regex(objectIdRegex, 'Invalid contest ID').optional().nullable(),
    language: z.enum(SUPPORTED_LANGUAGES, {
      errorMap: () => ({ message: 'Unsupported programming language' }),
    }),
    sourceCode: z
      .string({ required_error: 'Source code is required' })
      .min(1, 'Source code cannot be empty')
      .max(65536, 'Source code cannot exceed 64 KB'),
  }),
});

const submissionIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid submission ID'),
  }),
});

module.exports = {
  runCodeSchema,
  submitCodeSchema,
  submissionIdParamSchema,
};
