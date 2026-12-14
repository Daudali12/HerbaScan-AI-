require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const HerbalRemedy = require('../models/HerbalRemedy');

const catalogueNotice =
  'Prototype catalogue entry only; not a proven treatment or personalized medical advice. Do not use until reviewed by a qualified clinician. Stop use and seek medical advice if irritation occurs.';
const avoidNotes =
  'Do not apply to broken or irritated skin or near the eyes. Patch testing does not guarantee safety. Seek advice from a qualified clinician, especially for persistent or severe symptoms.';

const remedies = [
  {
    illness: 'Acne',
    herbName: 'Aloe vera gel',
    ingredients: ['Aloe vera'],
    allergens: ['aloe vera'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Acne',
    herbName: 'Green tea extract',
    ingredients: ['Green tea extract'],
    allergens: ['green tea extract'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Acne',
    herbName: 'Calendula extract',
    ingredients: ['Calendula extract'],
    allergens: ['calendula extract'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Eczema',
    herbName: 'Colloidal oatmeal',
    ingredients: ['Colloidal oatmeal'],
    allergens: ['colloidal oatmeal'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Eczema',
    herbName: 'Chamomile extract',
    ingredients: ['Chamomile extract'],
    allergens: ['chamomile extract'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Eczema',
    herbName: 'Sunflower seed oil',
    ingredients: ['Sunflower seed oil'],
    allergens: ['sunflower seed oil'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Dark Spots',
    herbName: 'Licorice root extract',
    ingredients: ['Licorice root extract'],
    allergens: ['licorice root extract'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 2,
  },
  {
    illness: 'Dark Spots',
    herbName: 'Rosewater',
    ingredients: ['Rosewater'],
    allergens: ['rosewater'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 2,
  },
  {
    illness: 'Dark Spots',
    herbName: 'Turmeric extract',
    ingredients: ['Turmeric extract'],
    allergens: ['turmeric extract'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 2,
  },
  {
    illness: 'Rosacea',
    herbName: 'Aloe vera gel',
    ingredients: ['Aloe vera'],
    allergens: ['aloe vera'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Rosacea',
    herbName: 'Green tea extract',
    ingredients: ['Green tea extract'],
    allergens: ['green tea extract'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Rosacea',
    herbName: 'Colloidal oatmeal',
    ingredients: ['Colloidal oatmeal'],
    allergens: ['colloidal oatmeal'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Dry Skin',
    herbName: 'Aloe vera gel',
    ingredients: ['Aloe vera'],
    allergens: ['aloe vera'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Dry Skin',
    herbName: 'Jojoba oil',
    ingredients: ['Jojoba oil'],
    allergens: ['jojoba oil'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
  {
    illness: 'Dry Skin',
    herbName: 'Shea butter',
    ingredients: ['Shea butter'],
    allergens: ['shea butter'],
    usageInstructions: catalogueNotice,
    dosageQuantity: 'Not specified; requires qualified clinician review.',
    applicationTimes: ['08:00', '21:00'],
    avoidNotes,
    durationMonths: 1,
  },
];

const seedRemedies = async () => {
  let exitCode = 0;

  try {
    await connectDB();
    await HerbalRemedy.deleteMany({});
    const insertedRemedies = await HerbalRemedy.insertMany(remedies);
    console.log(`Seeded ${insertedRemedies.length} herbal remedies.`);
  } catch (error) {
    console.error(
      'Failed to seed herbal remedies:',
      error instanceof Error ? error.message : error
    );
    exitCode = 1;
  } finally {
    try {
      await mongoose.disconnect();
    } catch (error) {
      console.error(
        'Failed to disconnect from MongoDB:',
        error instanceof Error ? error.message : error
      );
      exitCode = 1;
    }
  }

  if (exitCode !== 0) {
    process.exitCode = exitCode;
  }
};

if (require.main === module) {
  seedRemedies();
}

module.exports = { remedies, seedRemedies };