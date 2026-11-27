let ioInstance = null;

function setIO(io) {
  ioInstance = io;
}

function getIO() {
  return ioInstance;
}

function emitToUser(userId, event, payload) {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId.toString()}`).emit(event, payload);
}

function emitToContest(contestId, event, payload) {
  if (!ioInstance || !contestId) return;
  ioInstance.to(`contest:${contestId.toString()}`).emit(event, payload);
}

module.exports = {
  setIO,
  getIO,
  emitToUser,
  emitToContest,
};
