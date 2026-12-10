import express from 'express';
import bcrypt from 'bcryptjs';
import { store } from '../data/store.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/analytics', async (_req, res) => {
  try {
    const [properties, users, bookings, enquiries] = await Promise.all([
      store.listProperties(),
      store.listUsers(),
      store.listBookings(),
      store.listEnquiries()
    ]);

    const totalViews = properties.reduce((acc, p) => acc + (p.views || 0), 0);
    const approvedCount = properties.filter((p) => p.approvalStatus === 'approved').length;
    const pendingCount = properties.filter((p) => p.approvalStatus === 'pending').length;

    const typeCounts = properties.reduce((acc, p) => {
      acc[p.propertyType] = (acc[p.propertyType] || 0) + 1;
      return acc;
    }, {});

    const typeDistribution = Object.entries(typeCounts).map(([type, count]) => ({
      type,
      count,
      percentage: Math.round((count / Math.max(properties.length, 1)) * 100)
    }));

    const monthlyTrends = [
      { month: 'Jul', avgPrice: 72, enquiries: 18 },
      { month: 'Aug', avgPrice: 78, enquiries: 24 },
      { month: 'Sep', avgPrice: 84, enquiries: 29 },
      { month: 'Oct', avgPrice: 81, enquiries: 35 },
      { month: 'Nov', avgPrice: 92, enquiries: 42 },
      { month: 'Dec', avgPrice: 98, enquiries: 48 }
    ];

    res.json({
      kpis: {
        totalProperties: properties.length,
        approvedProperties: approvedCount,
        pendingApprovals: pendingCount,
        totalUsers: users.length,
        totalBookings: bookings.length,
        totalEnquiries: enquiries.length,
        totalViews,
        avgCommission: 3.2
      },
      typeDistribution,
      monthlyTrends,
      featuredProperties: properties.filter((p) => p.approvalStatus === 'approved').slice(0, 4)
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load analytics.' });
  }
});

router.get('/users', async (_req, res) => {
  try {
    const users = await store.listUsers();
    res.json({
      users: users.map(({ passwordHash, ...rest }) => rest)
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users.' });
  }
});

router.post('/users', async (req, res) => {
  try {
    const { name, email, password = 'password123', role = 'customer', city = '' } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }
    const existing = await store.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email already registered.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const created = await store.createUser({
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      city,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0f766e&color=fff`
    });
    const { passwordHash: _pw, ...safeUser } = created;
    res.status(201).json({ user: safeUser });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create user.' });
  }
});

router.patch('/users/:id', async (req, res) => {
  try {
    const { role, status } = req.body;
    const updates = {};
    if (role && ['customer', 'owner', 'admin'].includes(role)) updates.role = role;
    if (status && ['active', 'suspended'].includes(status)) updates.status = status;
    const updated = await store.updateUser(req.params.id, updates);
    if (!updated) return res.status(404).json({ message: 'User not found.' });
    const { passwordHash: _pw, ...safeUser } = updated;
    res.json({ user: safeUser });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update user.' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'You cannot remove your own admin account.' });
    }
    await store.deleteUser(req.params.id);
    res.json({ message: 'User removed.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove user.' });
  }
});

router.patch('/properties/:id/approval', async (req, res) => {
  try {
    const { approvalStatus, isFeatured } = req.body;
    const updates = {};
    if (approvalStatus && ['pending', 'approved', 'denied'].includes(approvalStatus)) {
      updates.approvalStatus = approvalStatus;
    }
    if (typeof isFeatured === 'boolean') {
      updates.isFeatured = isFeatured;
    }
    const updated = await store.updateProperty(req.params.id, updates);
    if (!updated) return res.status(404).json({ message: 'Property not found.' });
    res.json({ property: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update property approval.' });
  }
});

router.get('/reports', async (_req, res) => {
  try {
    const [properties, users, bookings, enquiries] = await Promise.all([
      store.listProperties(),
      store.listUsers(),
      store.listBookings(),
      store.listEnquiries()
    ]);

    const totalInventoryValue = properties
      .filter((p) => p.listingType === 'buy')
      .reduce((acc, p) => acc + Number(p.price || 0), 0);

    const monthlyRentalVolume = properties
      .filter((p) => p.listingType === 'rent')
      .reduce((acc, p) => acc + Number(p.price || 0), 0);

    const citySummary = Object.values(
      properties.reduce((acc, p) => {
        if (!acc[p.city]) {
          acc[p.city] = { city: p.city, count: 0, views: 0, avgPrice: 0, totalPrice: 0 };
        }
        acc[p.city].count += 1;
        acc[p.city].views += p.views || 0;
        acc[p.city].totalPrice += Number(p.price || 0);
        acc[p.city].avgPrice = Math.round(acc[p.city].totalPrice / acc[p.city].count);
        return acc;
      }, {})
    );

    res.json({
      summary: {
        totalInventoryValue,
        monthlyRentalVolume,
        bookingConversionRate: Math.round(
          (bookings.filter((b) => b.status === 'confirmed' || b.status === 'completed').length /
            Math.max(bookings.length, 1)) *
            100
        ),
        enquiryResponseRate: Math.round(
          (enquiries.filter((e) => e.status === 'replied' || e.status === 'closed').length /
            Math.max(enquiries.length, 1)) *
            100
        ),
        activeUsers: users.filter((u) => u.status === 'active').length
      },
      citySummary,
      recentBookings: bookings.slice(0, 10),
      recentProperties: properties.slice(0, 10)
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate reports.' });
  }
});

export default router;
