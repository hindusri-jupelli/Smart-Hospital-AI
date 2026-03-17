// simple seeding script for development
const mongoose = require('mongoose');
// use the modern faker package; the old `faker` module has been deprecated
const { faker } = require('@faker-js/faker');
const Hospital = require('./models/Hospital');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
const Appointment = require('./models/Appointment');
const env = require('./config/env');

async function seed() {
  await mongoose.connect(env.MONGO_URI); // options not needed with mongoose 6+
  console.log('connected to db');

  // clear existing docs (use with caution)
  await Promise.all([
    Hospital.deleteMany({}),
    Doctor.deleteMany({}),
    User.deleteMany({}),
    Appointment.deleteMany({})
  ]);
  console.log('cleared collections');

  // create hospitals
  const hospitals = [];
  for (let i = 0; i < 20; i++) {
    const h = await Hospital.create({
      name: faker.company.name() + ' Hospital',
      address: faker.location.streetAddress(),
      image: faker.image.urlPicsumPhotos({ width: 400, height: 300 }),
      icuBeds: faker.number.int({ min: 5, max: 50 }),
      generalBeds: faker.number.int({ min: 20, max: 200 }),
      location: {
        type: 'Point',
        coordinates: [
          parseFloat(faker.location.longitude()),
          parseFloat(faker.location.latitude())
        ]
      }
    });
    hospitals.push(h);
  }
  console.log('hospitals created');

  // create doctors
  const specializations = ['Cardiologist','Neurologist','Pediatrician','Orthopedist','Dermatologist','Psychiatrist','General Physician'];
  const doctors = [];
  for (let i = 0; i < 20; i++) {
    const doc = await Doctor.create({
      name: 'Dr. ' + faker.person.fullName(),
      specialization: faker.helpers.arrayElement(specializations),
      hospital: faker.helpers.arrayElement(hospitals)._id,
      image: faker.image.avatar(),
      consultationFee: faker.number.int({ min: 50, max: 300 }),
      available: true
    });
    doctors.push(doc);
  }
  console.log('doctors created');

  // create users: 20 patients, 1 admin, 20 doctors accounts
  const bcrypt = require('bcryptjs');
  const patients = [];
  for (let i = 0; i < 20; i++) {
    const pw = await bcrypt.hash('password', 10);
    const u = await User.create({
      name: faker.person.fullName(),
      email: `patient${i}@example.com`,
      password: pw,
      role: 'patient'
    });
    patients.push(u);
  }
  const adminPw = await bcrypt.hash('admin123', 10);
  await User.create({ name: 'Admin', email: 'admin@example.com', password: adminPw, role: 'admin' });
  for (let i = 0; i < doctors.length; i++) {
    const pw = await bcrypt.hash('password', 10);
    const u = await User.create({
      name: doctors[i].name,
      email: `doctor${i}@example.com`,
      password: pw,
      role: 'doctor'
    });
    // associate user with doctor record
    doctors[i].user = u._id;
    await doctors[i].save();
  }
  console.log('users created');

  // appointments: random pairings
  const slots = [];
  for (let p of patients) {
    const doc = faker.helpers.arrayElement(doctors);
    const date = faker.date.soon(30);
    await Appointment.create({ patient: p._id, doctor: doc._id, date, status: 'pending' });
  }
  console.log('appointments created');

  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});