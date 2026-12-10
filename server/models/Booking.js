import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    propertyId: { type: String, required: true },
    propertyTitle: { type: String, required: true },
    propertyCity: { type: String, default: '' },
    propertyImage: { type: String, default: '' },
    customerId: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    ownerId: { type: String, required: true },
    visitDate: { type: String, required: true },
    visitTime: { type: String, required: true },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
