const asyncHandler = require('../utils/asyncHandler');
const sprintService = require('../services/sprintService');

const listSprints = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { sprints: await sprintService.listSprints(req.user) } });
});

const getSprint = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { sprint: await sprintService.getSprint(req.params.id, req.user) } });
});

module.exports = { listSprints, getSprint };
