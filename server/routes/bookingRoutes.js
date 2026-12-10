import express from 'express';
import { store } from '../data/store.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const all = await store.listBookings();
    let filtered = all;
    if (req.user.role === 'customer') {
      filtered = all.filter((b) => b.customerId === req.user.id);
    } else if (req.user.role === 'owner') {
      filtered = all.filter((b) => b.ownerId === req.user.id);
    }
    res.json({ bookings: filtered });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch bookings.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { propertyId, visitDate, visitTime, notes = '' } = req.body;
    if (!propertyId || !visitDate || !visitTime) {
      return res.status(400).json({ message: 'Property, visit date, and time slot are required.' });
    }
    const prop = await store.findPropertyById(propertyId);
    if (!prop) return res.status(404).json({ message: 'Property not found.' });

    const booking = await store.createBooking({
      propertyId: prop.id,
      propertyTitle: prop.title,
      propertyCity: prop.city,
      propertyImage: prop.images?.[0] || '',
      customerId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      ownerId: prop.ownerId,
      visitDate,
      visitTime,
      notes
    });
    res.status(201).json({ booking });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create booking.' });
  }
});

router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status.' });
    }
    const all = await store.listBookings();
    const target = all.find((b) => b.id === req.params.id);
    if (!target) return res.status(404).json({ message: 'Booking not found.' });

    if (
      req.user.role === 'customer' &&
      (target.customerId !== req.user.id || status !== 'cancelled')
    ) {
      return res.status(403).json({ message: 'Customers may only cancel their own bookings.' });
    }
    if (req.user.role === 'owner' && target.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this booking.' });
    }

    const updated = await store.updateBooking(target.id, { status });
    res.json({ booking: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update booking.' });
  }
});

export default router;
