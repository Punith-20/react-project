import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    propertyId: { type: String, required: true },
    propertyTitle: { type: String, required: true },
    customerId: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, default: '' },
    ownerId: { type: String, required: true },
    subject: { type: String, default: 'Property Enquiry' },
    message: { type: String, required: true },
    reply: { type: String, default: '' },
    status: { type: String, enum: ['open', 'replied', 'closed'], default: 'open' }
  },
  { timestamps: true }
);

export default mongoose.model('Enquiry', enquirySchema);
