require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Setting = require('../models/Setting');
const Employee = require('../models/Employee');

const DEVICE_VISITOR_ID = '1fc23c6080d7008bd08129d0ecf1df5f';

const seed = async () => {
  try {
    await connectDB();

    let admin = await Admin.findOne();
    if (!admin) {
      const defaultPin = '0000';
      const passwordHash = await bcrypt.hash(defaultPin, 12);
      admin = await Admin.create({
        name: 'admin',
        passwordHash,
      });
      console.log(`Admin created — PIN: ${defaultPin} (change immediately after first login)`);
    } else {
      console.log(`Admin already exists: ${admin.name}`);
    }

    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({
        companyNameAr: 'مايوركا للسياحة',
        companyNameEn: 'MAYORCA Travel',
        brandingColor: '#D90429',
        exportFormat: 'PDF',
        enableNotifications: true,
      });
      console.log(`Settings created: ${settings.companyNameAr}`);
    } else {
      console.log(`Settings already exists: ${settings.companyNameAr}`);
    }

    const employees = await Employee.find();
    for (const emp of employees) {
      const hasDevice = (emp.allowedDevices || []).some(d => d.visitorId === DEVICE_VISITOR_ID);
      if (!hasDevice) {
        emp.allowedDevices = emp.allowedDevices || [];
        emp.allowedDevices.push({ visitorId: DEVICE_VISITOR_ID, active: true });
        await emp.save();
        console.log(`Added device to employee: ${emp.name}`);
      }
    }

    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
