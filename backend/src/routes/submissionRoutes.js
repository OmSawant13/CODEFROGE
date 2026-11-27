const express = require('express');
const submissionController = require('../controllers/submissionController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { submissionLimiter } = require('../middleware/rateLimitMiddleware');
const {
  runCodeSchema,
  submitCodeSchema,
  submissionIdParamSchema,
} = require('../validators/submissionValidator');

const router = express.Router();

router.use(protect);

router.post('/run', submissionLimiter, validate(runCodeSchema), submissionController.runCode);
router.post('/', submissionLimiter, validate(submitCodeSchema), submissionController.submitCode);
router.get('/', submissionController.getSubmissions);
router.get('/:id', validate(submissionIdParamSchema), submissionController.getSubmissionById);

module.exports = router;
