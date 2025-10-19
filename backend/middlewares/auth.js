const jwt = require('jsonwebtoken');

module.exports = function auth(req, res, next) {
  try {
    const token = req.cookies?.jwt;
    if (!token) return res.status(401).json({ message: 'Unauthorized' });
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_jwt_secret');
    req.userId = payload?.sub;
    if (!req.userId) return res.status(401).json({ message: 'Unauthorized' });
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
};
