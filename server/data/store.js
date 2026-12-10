import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { isMongoConnected } from '../config/db.js';
import User from '../models/User.js';
import Property from '../models/Property.js';
import Booking from '../models/Booking.js';
import Enquiry from '../models/Enquiry.js';
import { createInitialData } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbFile = path.join(__dirname, 'db.json');

const normalizeDoc = (doc) => {
  if (!doc) return null;
  const plain = doc.toObject ? doc.toObject() : { ...doc };
  if (!plain.id && plain._id) plain.id = plain._id.toString();
  return plain;
};

const buildIdQuery = (id) =>
  mongoose.Types.ObjectId.isValid(id) ? { $or: [{ _id: id }, { id }] } : { id };

const readJsonDb = () => {
  if (!fs.existsSync(dbFile)) {
    const initial = createInitialData();
    fs.writeFileSync(dbFile, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(dbFile, 'utf-8'));
};

const writeJsonDb = (data) => {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
};

export const seedIfEmpty = async () => {
  if (!isMongoConnected()) {
    readJsonDb();
    return;
  }
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const initial = createInitialData();
    await User.insertMany(initial.users);
    await Property.insertMany(initial.properties);
    await Booking.insertMany(initial.bookings);
    await Enquiry.insertMany(initial.enquiries);
    console.log('[DB] Seeded initial EstateHub data into MongoDB.');
  }
};

export const store = {
  // Users
  async findUserByEmail(email) {
    const target = email.toLowerCase().trim();
    if (isMongoConnected()) {
      return normalizeDoc(await User.findOne({ email: target }));
    }
    const db = readJsonDb();
    return db.users.find((u) => u.email.toLowerCase() === target) || null;
  },

  async findUserById(id) {
    if (isMongoConnected()) {
      return normalizeDoc(await User.findOne(buildIdQuery(id)));
    }
    const db = readJsonDb();
    return db.users.find((u) => u.id === id) || null;
  },

  async listUsers() {
    if (isMongoConnected()) {
      const docs = await User.find().sort({ createdAt: -1 });
      return docs.map(normalizeDoc);
    }
    return readJsonDb().users;
  },

  async createUser(userData) {
    if (isMongoConnected()) {
      const created = await User.create(userData);
      return normalizeDoc(created);
    }
    const db = readJsonDb();
    const newUser = {
      id: `usr-${Date.now()}`,
      favorites: [],
      status: 'active',
      phone: '',
      city: '',
      avatar: '',
      bio: '',
      ...userData,
      createdAt: new Date().toISOString()
    };
    db.users.unshift(newUser);
    writeJsonDb(db);
    return newUser;
  },

  async updateUser(id, updates) {
    if (isMongoConnected()) {
      const updated = await User.findOneAndUpdate(buildIdQuery(id), updates, { new: true });
      return normalizeDoc(updated);
    }
    const db = readJsonDb();
    const idx = db.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...updates };
    writeJsonDb(db);
    return db.users[idx];
  },

  async deleteUser(id) {
    if (isMongoConnected()) {
      await User.findOneAndDelete(buildIdQuery(id));
      return true;
    }
    const db = readJsonDb();
    db.users = db.users.filter((u) => u.id !== id);
    writeJsonDb(db);
    return true;
  },

  // Properties
  async listProperties() {
    if (isMongoConnected()) {
      const docs = await Property.find().sort({ createdAt: -1 });
      return docs.map(normalizeDoc);
    }
    return readJsonDb().properties;
  },

  async findPropertyById(id) {
    if (isMongoConnected()) {
      return normalizeDoc(await Property.findOne(buildIdQuery(id)));
    }
    return readJsonDb().properties.find((p) => p.id === id) || null;
  },

  async createProperty(propData) {
    if (isMongoConnected()) {
      const created = await Property.create(propData);
      return normalizeDoc(created);
    }
    const db = readJsonDb();
    const newProp = {
      id: `prop-${Date.now()}`,
      views: 0,
      rating: 4.8,
      isFeatured: false,
      approvalStatus: 'pending',
      ...propData,
      createdAt: new Date().toISOString()
    };
    db.properties.unshift(newProp);
    writeJsonDb(db);
    return newProp;
  },

  async updateProperty(id, updates) {
    if (isMongoConnected()) {
      const updated = await Property.findOneAndUpdate(buildIdQuery(id), updates, { new: true });
      return normalizeDoc(updated);
    }
    const db = readJsonDb();
    const idx = db.properties.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    db.properties[idx] = { ...db.properties[idx], ...updates };
    writeJsonDb(db);
    return db.properties[idx];
  },

  async deleteProperty(id) {
    if (isMongoConnected()) {
      await Property.findOneAndDelete(buildIdQuery(id));
      return true;
    }
    const db = readJsonDb();
    db.properties = db.properties.filter((p) => p.id !== id);
    writeJsonDb(db);
    return true;
  },

  // Bookings
  async listBookings() {
    if (isMongoConnected()) {
      const docs = await Booking.find().sort({ createdAt: -1 });
      return docs.map(normalizeDoc);
    }
    return readJsonDb().bookings;
  },

  async createBooking(bookingData) {
    if (isMongoConnected()) {
      const created = await Booking.create(bookingData);
      return normalizeDoc(created);
    }
    const db = readJsonDb();
    const newBooking = {
      id: `bk-${Date.now().toString().slice(-5)}`,
      status: 'pending',
      ...bookingData,
      createdAt: new Date().toISOString()
    };
    db.bookings.unshift(newBooking);
    writeJsonDb(db);
    return newBooking;
  },

  async updateBooking(id, updates) {
    if (isMongoConnected()) {
      const updated = await Booking.findOneAndUpdate(buildIdQuery(id), updates, { new: true });
      return normalizeDoc(updated);
    }
    const db = readJsonDb();
    const idx = db.bookings.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    db.bookings[idx] = { ...db.bookings[idx], ...updates };
    writeJsonDb(db);
    return db.bookings[idx];
  },

  // Enquiries
  async listEnquiries() {
    if (isMongoConnected()) {
      const docs = await Enquiry.find().sort({ createdAt: -1 });
      return docs.map(normalizeDoc);
    }
    return readJsonDb().enquiries;
  },

  async createEnquiry(enquiryData) {
    if (isMongoConnected()) {
      const created = await Enquiry.create(enquiryData);
      return normalizeDoc(created);
    }
    const db = readJsonDb();
    const newEnquiry = {
      id: `enq-${Date.now().toString().slice(-5)}`,
      status: 'open',
      reply: '',
      ...enquiryData,
      createdAt: new Date().toISOString()
    };
    db.enquiries.unshift(newEnquiry);
    writeJsonDb(db);
    return newEnquiry;
  },

  async updateEnquiry(id, updates) {
    if (isMongoConnected()) {
      const updated = await Enquiry.findOneAndUpdate(buildIdQuery(id), updates, { new: true });
      return normalizeDoc(updated);
    }
    const db = readJsonDb();
    const idx = db.enquiries.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    db.enquiries[idx] = { ...db.enquiries[idx], ...updates };
    writeJsonDb(db);
    return db.enquiries[idx];
  }
};
