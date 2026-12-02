const asyncHandler = require('../utils/asyncHandler');
const sprintService = require('../services/sprintService');

const listSprints = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { sprints: await sprintService.listSprints(req.user) } });
});

const getSprint = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { sprint: await sprintService.getSprint(req.params.id, req.user) } });
});

const saveProgress = asyncHandler(async (req, res) => {
  const progress = await sprintService.saveLessonProgress(req.params.id, req.user, req.body || {});
  res.json({ success: true, data: { progress } });
});

module.exports = { listSprints, getSprint, saveProgress };
