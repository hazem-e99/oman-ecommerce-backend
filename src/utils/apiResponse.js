function sendSuccess(res, data, statusCode = 200, extra = {}) {
  return res.status(statusCode).json({
    status: "success",
    ...extra,
    data,
  });
}

function sendMessage(res, message, statusCode = 200, extra = {}) {
  return res.status(statusCode).json({
    status: "success",
    message,
    ...extra,
  });
}

module.exports = { sendSuccess, sendMessage };
