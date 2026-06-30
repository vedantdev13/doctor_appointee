const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const aiService = require('../services/ai.service');

exports.getChatHistory = catchAsync(async (req, res, next) => {
  const history = await aiService.getChatHistory(req.user.id);
  res.status(200).json(new ApiResponse(200, { history }, 'Chat history retrieved successfully'));
});

exports.generateResponse = catchAsync(async (req, res, next) => {
  const { message } = req.body;
  const aiResponse = await aiService.generateResponse(req.user.id, message);
  
  res.status(200).json(new ApiResponse(200, { response: aiResponse }, 'AI response generated successfully'));
});

exports.deleteChatHistory = catchAsync(async (req, res, next) => {
  await aiService.deleteChatHistory(req.user.id);
  res.status(200).json(new ApiResponse(200, null, 'Chat history deleted successfully'));
});
