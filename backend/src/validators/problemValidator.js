const { z } = require('zod');
const { DIFFICULTIES, PROBLEM_CATEGORIES } = require('../utils/constants');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const exampleSchema = z.object({
  input: z.string().min(1, 'Example input is required'),
  output: z.string().min(1, 'Example output is required'),
  explanation: z.string().optional().default(''),
});

const sampleTestCaseSchema = z.object({
  input: z.string(),
  expectedOutput: z.string(),
});

const hiddenTestCaseSchema = z.object({
  input: z.string(),
  expectedOutput: z.string(),
  order: z.number().int().min(0).optional(),
  weight: z.number().int().min(1).optional().default(1),
});

const starterCodeSchema = z.object({
  python: z.string().optional().default(''),
  javascript: z.string().optional().default(''),
  java: z.string().optional().default(''),
  cpp17: z.string().optional().default(''),
});

const createProblemSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
      .optional(),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    inputFormat: z.string().optional().default(''),
    outputFormat: z.string().optional().default(''),
    constraints: z.array(z.string()).optional().default([]),
    difficulty: z.enum(DIFFICULTIES),
    tags: z.array(z.enum(PROBLEM_CATEGORIES)).optional().default([]),
    examples: z.array(exampleSchema).min(1, 'At least one example is required'),
    expectedTimeComplexity: z.string().optional().default(''),
    expectedSpaceComplexity: z.string().optional().default(''),
    editorial: z.string().optional().default(''),
    starterCode: starterCodeSchema.optional().default({}),
    sampleTestCases: z.array(sampleTestCaseSchema).min(1, 'At least one sample test case is required'),
    hiddenTestCases: z.array(hiddenTestCaseSchema).optional().default([]),
    timeLimit: z.number().min(0.5).max(15).optional().default(2),
    memoryLimit: z.number().min(16000).max(512000).optional().default(256000),
    isPublished: z.boolean().optional().default(true),
  }),
});

const updateProblemSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid problem ID'),
  }),
  body: z.object({
    title: z.string().trim().min(3).max(160).optional(),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/)
      .optional(),
    description: z.string().min(10).optional(),
    inputFormat: z.string().optional(),
    outputFormat: z.string().optional(),
    constraints: z.array(z.string()).optional(),
    difficulty: z.enum(DIFFICULTIES).optional(),
    tags: z.array(z.enum(PROBLEM_CATEGORIES)).optional(),
    examples: z.array(exampleSchema).optional(),
    expectedTimeComplexity: z.string().optional(),
    expectedSpaceComplexity: z.string().optional(),
    editorial: z.string().optional(),
    starterCode: starterCodeSchema.optional(),
    sampleTestCases: z.array(sampleTestCaseSchema).optional(),
    hiddenTestCases: z.array(hiddenTestCaseSchema).optional(),
    timeLimit: z.number().min(0.5).max(15).optional(),
    memoryLimit: z.number().min(16000).max(512000).optional(),
    isPublished: z.boolean().optional(),
  }),
});

const problemIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid problem ID'),
  }),
});

const addTestCasesSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid problem ID'),
  }),
  body: z.object({
    testCases: z.array(hiddenTestCaseSchema).min(1, 'Provide at least one test case'),
  }),
});

const deleteTestCaseSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid problem ID'),
    tcId: z.string().regex(objectIdRegex, 'Invalid test case ID'),
  }),
});

module.exports = {
  createProblemSchema,
  updateProblemSchema,
  problemIdParamSchema,
  addTestCasesSchema,
  deleteTestCaseSchema,
};
