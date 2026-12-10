import jwt from 'jsonwebtoken';
import { store } from '../data/store.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'estatehub_super_secret_jwt_key_2026';

export const signToken = (user) =>
  jwt.sign(
    { id: user.id || user._id?.toString(), role: user.role, email: user.email },
    getJwtSecret(),
    { expiresIn: '7d' }
  );

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Missing Bearer token.' });
    }
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await store.findUserById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Invalid token user.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired JWT token.' });
  }
};

export const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await store.findUserById(decoded.id);
      if (user) req.user = user;
    }
  } catch {
    // ignore optional auth failure
  }
  next();
};

export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Access denied. Required role: ${roles.join(' or ')}.`
    });
  }
  next();
};
