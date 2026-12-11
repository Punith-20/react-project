import express from 'express';
import bcrypt from 'bcryptjs';
import { store } from '../data/store.js';
import { protect, signToken } from '../middleware/auth.js';

const router = express.Router();

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return rest;
};

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'customer', phone = '', city = '' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    const safeRole = ['customer', 'owner'].includes(role) ? role : 'customer';

    if (safeRole === 'owner' && !cleanEmail.endsWith('@estatehub.com')) {
      return res.status(400).json({
        message: 'Owner accounts must use an @estatehub.com email address so Admin can monitor them.'
      });
    }

    const existing = await store.findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const created = await store.createUser({
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      role: safeRole,
      phone,
      city,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=0f766e&color=fff`
    });
    const token = signToken(created);
    res.status(201).json({ token, user: sanitizeUser(created) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'This account is suspended. Contact admin.' });
    }
    if (user.role === 'owner' && !user.email.toLowerCase().endsWith('@estatehub.com')) {
      return res.status(403).json({
        message: 'Owner login is restricted to @estatehub.com email accounts.'
      });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed.' });
  }
});

router.post('/google', async (req, res) => {
  try {
    const { email, name, avatar = '' } = req.body;
    if (!email || !name) {
      return res.status(400).json({ message: 'Google account name and email are required.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    let user = await store.findUserByEmail(cleanEmail);

    if (user && user.role !== 'customer') {
      return res.status(403).json({
        message: 'Google Sign-In is only available for Customer accounts. Owners must sign in with @estatehub.com.'
      });
    }

    if (!user) {
      const passwordHash = await bcrypt.hash(`google_oauth_${Date.now()}`, 10);
      user = await store.createUser({
        name: name.trim(),
        email: cleanEmail,
        passwordHash,
        role: 'customer',
        city: 'Bengaluru, KA',
        avatar:
          avatar ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=0f766e&color=fff`
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'This account is suspended. Contact admin.' });
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Google authentication failed.' });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, city, bio, avatar } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (city !== undefined) updates.city = city;
    if (bio !== undefined) updates.bio = bio;
    if (avatar !== undefined) updates.avatar = avatar;
    const updated = await store.updateUser(req.user.id, updates);
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile.' });
  }
});

router.post('/favorites/:propertyId', protect, async (req, res) => {
  try {
    const { propertyId } = req.params;
    const currentFavs = Array.isArray(req.user.favorites) ? req.user.favorites : [];
    const exists = currentFavs.includes(propertyId);
    const favorites = exists
      ? currentFavs.filter((id) => id !== propertyId)
      : [...currentFavs, propertyId];
    const updated = await store.updateUser(req.user.id, { favorites });
    res.json({ favorites: updated.favorites, user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update favorites.' });
  }
});

export default router;
