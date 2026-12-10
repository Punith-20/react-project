import express from 'express';
import { store } from '../data/store.js';
import { protect, authorizeRoles, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      search = '',
      listingType = '',
      propertyType = '',
      city = '',
      minPrice,
      maxPrice,
      bedrooms,
      featured,
      sort = 'newest',
      includeAll = 'false'
    } = req.query;

    let items = await store.listProperties();

    // Public view only shows admin-approved properties
    const isAdmin = req.user?.role === 'admin';
    if (!(includeAll === 'true' && isAdmin)) {
      items = items.filter((p) => p.approvalStatus === 'approved');
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.propertyType.toLowerCase().includes(q)
      );
    }

    if (listingType && listingType !== 'all') {
      items = items.filter((p) => p.listingType === listingType);
    }

    if (propertyType && propertyType !== 'all') {
      const types = propertyType.split(',').map((t) => t.trim().toLowerCase());
      items = items.filter((p) => types.includes(p.propertyType.toLowerCase()));
    }

    if (city && city !== 'all') {
      const cities = city.split(',').map((c) => c.trim().toLowerCase());
      items = items.filter((p) => cities.some((c) => p.city.toLowerCase().includes(c)));
    }

    if (minPrice !== undefined && minPrice !== '') {
      items = items.filter((p) => Number(p.price) >= Number(minPrice));
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      items = items.filter((p) => Number(p.price) <= Number(maxPrice));
    }

    if (bedrooms !== undefined && bedrooms !== '' && bedrooms !== 'all') {
      const beds = Number(bedrooms);
      items = items.filter((p) => (beds >= 4 ? p.bedrooms >= 4 : p.bedrooms === beds));
    }

    if (featured === 'true') {
      items = items.filter((p) => p.isFeatured);
    }

    if (sort === 'price_asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.json({ properties: items, total: items.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load properties.' });
  }
});

router.get('/mine', protect, authorizeRoles('owner', 'admin'), async (req, res) => {
  try {
    const all = await store.listProperties();
    const items = req.user.role === 'admin' ? all : all.filter((p) => p.ownerId === req.user.id);
    res.json({ properties: items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch owner properties.' });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const prop = await store.findPropertyById(req.params.id);
    if (!prop) return res.status(404).json({ message: 'Property not found.' });
    const updated = await store.updateProperty(prop.id, { views: (prop.views || 0) + 1 });
    res.json({ property: updated || prop });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load property.' });
  }
});

router.post('/', protect, authorizeRoles('owner', 'admin'), async (req, res) => {
  try {
    const body = req.body;
    if (!body.title || !body.price || !body.address || !body.city) {
      return res.status(400).json({ message: 'Title, price, address, and city are required.' });
    }
    if (Number(body.price) <= 0 || Number.isNaN(Number(body.price))) {
      return res.status(400).json({ message: 'Price must be a positive number.' });
    }
    const listingType = body.listingType === 'rent' ? 'rent' : 'buy';
    const created = await store.createProperty({
      title: body.title,
      description: body.description || '',
      listingType,
      propertyType: body.propertyType || 'Apartment',
      status: body.status || (listingType === 'rent' ? 'For Rent' : 'For Sale'),
      approvalStatus: req.user.role === 'admin' ? 'approved' : 'pending',
      isFeatured: Boolean(body.isFeatured),
      price: Number(body.price),
      bedrooms: Number(body.bedrooms ?? 2),
      bathrooms: Number(body.bathrooms ?? 2),
      areaSqft: Number(body.areaSqft ?? 1400),
      parking: Number(body.parking ?? 1),
      yearBuilt: Number(body.yearBuilt ?? 2024),
      address: body.address,
      city: body.city,
      country: body.country || 'India',
      lat: Number(body.lat ?? 12.9716),
      lng: Number(body.lng ?? 77.5946),
      images:
        Array.isArray(body.images) && body.images.length
          ? body.images
          : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
      amenities: Array.isArray(body.amenities) ? body.amenities : [],
      ownerId: req.user.id,
      ownerName: req.user.name,
      ownerEmail: req.user.email,
      ownerPhone: req.user.phone || '+91 98450 12345'
    });
    res.status(201).json({ property: created });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create property.' });
  }
});

router.put('/:id', protect, authorizeRoles('owner', 'admin'), async (req, res) => {
  try {
    const existing = await store.findPropertyById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Property not found.' });
    if (req.user.role !== 'admin' && existing.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to edit this property.' });
    }
    const updated = await store.updateProperty(existing.id, req.body);
    res.json({ property: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update property.' });
  }
});

router.delete('/:id', protect, authorizeRoles('owner', 'admin'), async (req, res) => {
  try {
    const existing = await store.findPropertyById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Property not found.' });
    if (req.user.role !== 'admin' && existing.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this property.' });
    }
    await store.deleteProperty(existing.id);
    res.json({ message: 'Property deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete property.' });
  }
});

export default router;
