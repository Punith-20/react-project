import express from 'express';
import { store } from '../data/store.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const all = await store.listEnquiries();
    let filtered = all;
    if (req.user.role === 'customer') {
      filtered = all.filter((e) => e.customerId === req.user.id);
    } else if (req.user.role === 'owner') {
      filtered = all.filter((e) => e.ownerId === req.user.id);
    }
    res.json({ enquiries: filtered });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch enquiries.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { propertyId, subject = 'Property Enquiry', message, customerPhone = '' } = req.body;
    if (!propertyId || !message) {
      return res.status(400).json({ message: 'Property and message are required.' });
    }
    const prop = await store.findPropertyById(propertyId);
    if (!prop) return res.status(404).json({ message: 'Property not found.' });

    const enquiry = await store.createEnquiry({
      propertyId: prop.id,
      propertyTitle: prop.title,
      customerId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      customerPhone: customerPhone || req.user.phone || '',
      ownerId: prop.ownerId,
      subject,
      message
    });
    res.status(201).json({ enquiry });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit enquiry.' });
  }
});

router.patch('/:id/reply', protect, async (req, res) => {
  try {
    const { reply, status = 'replied' } = req.body;
    const all = await store.listEnquiries();
    const target = all.find((e) => e.id === req.params.id);
    if (!target) return res.status(404).json({ message: 'Enquiry not found.' });

    if (req.user.role !== 'admin' && target.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Only the property owner or admin can reply.' });
    }

    const updated = await store.updateEnquiry(target.id, {
      reply: reply ?? target.reply,
      status
    });
    res.json({ enquiry: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update enquiry.' });
  }
});

export default router;
