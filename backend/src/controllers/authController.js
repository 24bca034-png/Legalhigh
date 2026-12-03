const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  res.status(201).json({ success: true, message: 'Registration successful.', data });
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  res.status(200).json({ success: true, message: 'Login successful.', data });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: authService.sanitizeUser(req.user) });
});

const logout = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

const updateProfile = asyncHandler(async (req, res) => {
  const data = await authService.updateProfile(req.user.id, req.body);
  res.status(200).json({ success: true, data });
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  res.status(200).json({ success: true, message: 'Password updated successfully.' });
});

const addAddress = asyncHandler(async (req, res) => {
  const data = await authService.addAddress(req.user.id, req.body);
  res.status(201).json({ success: true, data });
});

module.exports = { register, login, me, logout, updateProfile, changePassword, addAddress };
