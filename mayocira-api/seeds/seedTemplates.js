require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Template = require('../models/Template');

const templates = [
  {
    name: 'كشف المناديب',
    config: {
      location: 'delegates',
      header: {
        showCompanyNameAr: true,
        showCompanyNameEn: true,
        showLogo: true,
        showDate: true,
      },
      primaryEntityTable: 'delegates',
      rowCount: 50,
      columns: [
        { id: 'col_1', title: 'م', table: 'delegates', field: 'code', isPrimaryEntity: true },
        { id: 'col_2', title: 'المندوب', table: 'delegates', field: 'nameAr', isPrimaryEntity: false },
        { id: 'col_3', title: 'هاتف مصري', table: 'delegates', field: 'phoneEgypt', isPrimaryEntity: false },
        { id: 'col_4', title: 'هاتف سعودي', table: 'delegates', field: 'phoneSaudi', isPrimaryEntity: false },
        { id: 'col_5', title: 'حالة التسجيل', table: 'delegates', field: 'registrationStatus', isPrimaryEntity: false },
        { id: 'col_6', title: 'ملاحظات', table: 'delegates', field: 'notes', isPrimaryEntity: false },
      ],
      mergeRules: [],
      boxes: [],
      entityColors: {},
    },
  },
  {
    name: 'كشف رحلات العمرة',
    config: {
      location: 'umrah',
      header: {
        showCompanyNameAr: true,
        showCompanyNameEn: true,
        showLogo: true,
        showDate: true,
      },
      primaryEntityTable: 'pilgrims',
      rowCount: 100,
      columns: [
        { id: 'col_1', title: 'م', table: 'pilgrims', field: 'name', isPrimaryEntity: true },
        { id: 'col_2', title: 'الاسم', table: 'pilgrims', field: 'name', isPrimaryEntity: false },
        { id: 'col_3', title: 'المندوب', table: 'pilgrims', field: 'delegateId', isPrimaryEntity: false },
        { id: 'col_4', title: 'نوع الغرفة', table: 'pilgrims', field: 'roomType', isPrimaryEntity: false },
        { id: 'col_5', title: 'رقم الغرفة', table: 'pilgrims', field: 'roomNumber', isPrimaryEntity: false },
        { id: 'col_6', title: 'ملاحظات', table: 'pilgrims', field: 'notes', isPrimaryEntity: false },
      ],
      mergeRules: [],
      boxes: [],
      entityColors: {},
    },
  },
  {
    name: 'كشف التسكين للعمرة',
    config: {
      location: 'umrah',
      header: {
        showCompanyNameAr: true,
        showCompanyNameEn: true,
        showLogo: true,
        showDate: true,
      },
      primaryEntityTable: 'pilgrims',
      rowCount: 100,
      columns: [
        { id: 'col_1', title: 'م', table: 'pilgrims', field: 'name', isPrimaryEntity: true },
        { id: 'col_2', title: 'الاسم', table: 'pilgrims', field: 'name', isPrimaryEntity: false },
        { id: 'col_3', title: 'نوع الغرفة', table: 'pilgrims', field: 'roomType', isPrimaryEntity: false },
        { id: 'col_4', title: 'رقم الغرفة', table: 'pilgrims', field: 'roomNumber', isPrimaryEntity: false },
        { id: 'col_5', title: 'ملاحظات', table: 'pilgrims', field: 'notes', isPrimaryEntity: false },
      ],
      mergeRules: [],
      boxes: [],
      entityColors: {},
    },
  },
  {
    name: 'كشف الحج',
    config: {
      location: 'hajj',
      header: {
        showCompanyNameAr: true,
        showCompanyNameEn: true,
        showLogo: true,
        showDate: true,
      },
      primaryEntityTable: 'hajj_applicants',
      rowCount: 100,
      columns: [
        { id: 'col_1', title: 'م', table: 'hajj_applicants', field: 'name', isPrimaryEntity: true },
        { id: 'col_2', title: 'الاسم', table: 'hajj_applicants', field: 'name', isPrimaryEntity: false },
        { id: 'col_3', title: 'الرقم القومي', table: 'hajj_applicants', field: 'nationalId', isPrimaryEntity: false },
        { id: 'col_4', title: 'التوريد', table: 'hajj_applicants', field: 'supplyStatus', isPrimaryEntity: false },
        { id: 'col_5', title: 'الصلة', table: 'hajj_applicants', field: 'relationshipType', isPrimaryEntity: false },
        { id: 'col_6', title: 'ملاحظات', table: 'hajj_applicants', field: 'notes', isPrimaryEntity: false },
      ],
      mergeRules: [],
      boxes: [],
      entityColors: {},
    },
  },
  {
    name: 'كشف المناديب في الحج',
    config: {
      location: 'hajj',
      header: {
        showCompanyNameAr: true,
        showCompanyNameEn: true,
        showLogo: true,
        showDate: true,
      },
      primaryEntityTable: 'hajj_applicants',
      rowCount: 100,
      columns: [
        { id: 'col_1', title: 'م', table: 'hajj_applicants', field: 'name', isPrimaryEntity: true },
        { id: 'col_2', title: 'الاسم', table: 'hajj_applicants', field: 'name', isPrimaryEntity: false },
        { id: 'col_3', title: 'الرقم القومي', table: 'hajj_applicants', field: 'nationalId', isPrimaryEntity: false },
        { id: 'col_4', title: 'المندوب', table: 'hajj_applicants', field: 'delegateId', isPrimaryEntity: false },
        { id: 'col_5', title: 'نوع الترابط', table: 'hajj_applicants', field: 'linkageType', isPrimaryEntity: false },
        { id: 'col_6', title: 'ملاحظات', table: 'hajj_applicants', field: 'notes', isPrimaryEntity: false },
      ],
      mergeRules: [],
      boxes: [],
      entityColors: {},
    },
  },
  {
    name: 'كشف رحلات الطيران',
    config: {
      location: 'reports',
      header: {
        showCompanyNameAr: true,
        showCompanyNameEn: true,
        showLogo: true,
        showDate: true,
      },
      primaryEntityTable: 'flight_routes',
      rowCount: 50,
      columns: [
        { id: 'col_1', title: 'م', table: 'flight_routes', field: 'routeCode', isPrimaryEntity: true },
        { id: 'col_2', title: 'شركة الطيران', table: 'flight_routes', field: 'airlineName', isPrimaryEntity: false },
        { id: 'col_3', title: 'تاريخ الذهاب', table: 'flight_routes', field: 'departureDate', isPrimaryEntity: false },
        { id: 'col_4', title: 'تاريخ العودة', table: 'flight_routes', field: 'returnDate', isPrimaryEntity: false },
        { id: 'col_5', title: 'تفاصيل الرحلة', table: 'flight_routes', field: 'autoGeneratedSummary', isPrimaryEntity: false },
        { id: 'col_6', title: 'المقاعد', table: 'flight_routes', field: 'seatBlock', isPrimaryEntity: false },
      ],
      mergeRules: [],
      boxes: [],
      entityColors: {},
    },
  },
  {
    name: 'حصر الحاج الشريبتلي',
    config: {
      location: 'delegates',
      header: {
        showCompanyNameAr: true,
        showCompanyNameEn: true,
        showLogo: true,
        showDate: true,
      },
      primaryEntityTable: 'hajj_applicants',
      rowCount: 100,
      columns: [
        { id: 'col_1', title: 'م', table: 'hajj_applicants', field: 'name', isPrimaryEntity: true },
        { id: 'col_2', title: 'الاسم', table: 'hajj_applicants', field: 'name', isPrimaryEntity: false },
        { id: 'col_3', title: 'الرقم القومي', table: 'hajj_applicants', field: 'nationalId', isPrimaryEntity: false },
        { id: 'col_4', title: 'التوريد', table: 'hajj_applicants', field: 'supplyStatus', isPrimaryEntity: false },
        { id: 'col_5', title: 'حالة التأشيرة', table: 'hajj_applicants', field: 'visaStatus', isPrimaryEntity: false },
        { id: 'col_6', title: 'حالة السفر', table: 'hajj_applicants', field: 'travelStatus', isPrimaryEntity: false },
      ],
      mergeRules: [],
      boxes: [],
      entityColors: {},
    },
  },
];

const seedTemplates = async () => {
  try {
    await connectDB();

    for (const tmpl of templates) {
      const existing = await Template.findOne({ name: tmpl.name });
      if (existing) {
        await Template.findByIdAndUpdate(existing._id, tmpl);
        console.log(`Updated template: ${tmpl.name}`);
      } else {
        await Template.create(tmpl);
        console.log(`Created template: ${tmpl.name}`);
      }
    }

    console.log('All export templates seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed templates failed:', error.message);
    process.exit(1);
  }
};

seedTemplates();
