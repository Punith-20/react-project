import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    listingType: { type: String, enum: ['buy', 'rent'], default: 'buy' },
    propertyType: {
      type: String,
      enum: ['Apartment', 'Villa', 'House', 'Townhouse', 'Penthouse', 'Studio', 'Commercial'],
      default: 'Apartment'
    },
    status: { type: String, enum: ['For Sale', 'For Rent', 'Sold/Rented'], default: 'For Sale' },
    approvalStatus: { type: String, enum: ['pending', 'approved', 'denied'], default: 'pending' },
    isFeatured: { type: Boolean, default: false },
    price: { type: Number, required: true },
    bedrooms: { type: Number, default: 2 },
    bathrooms: { type: Number, default: 2 },
    areaSqft: { type: Number, default: 1200 },
    parking: { type: Number, default: 1 },
    yearBuilt: { type: Number, default: 2022 },
    address: { type: String, required: true },
    city: { type: String, required: true },
    country: { type: String, default: 'India' },
    lat: { type: Number, default: 12.9716 },
    lng: { type: Number, default: 77.5946 },
    images: [{ type: String }],
    amenities: [{ type: String }],
    rating: { type: Number, default: 4.8 },
    views: { type: Number, default: 0 },
    ownerId: { type: String, required: true },
    ownerName: { type: String, default: '' },
    ownerEmail: { type: String, default: '' },
    ownerPhone: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Property', propertySchema);
