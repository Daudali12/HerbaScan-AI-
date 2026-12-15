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

const homemadeStepsByHerb = {
  'Aloe vera gel': [
    'Only prepare aloe if a qualified clinician has approved it for you. Rinse a clean leaf, cut off the base, and stand it cut-side down for 15 minutes so the yellow latex can drain; discard the latex.',
    'With a clean knife, remove the outer rind and scoop out only the clear inner gel. Rinse the gel with clean drinking water and discard any part that remains yellow.',
    'Blend the clear gel using a clean utensil, make only a single-use amount, and discard leftovers immediately. Do not add lemon juice, baking soda, essential oils, or fragrance.',
    'Fresh gel is not sterile and may still irritate skin. Do not apply it to your face unless your clinician approves the exact preparation.',
  ],
  'Green tea extract': [
    'A kitchen tea infusion is not the same as a standardized green tea extract; do not concentrate or extract it at home.',
    'For a simple infusion only, steep one plain green tea bag or teaspoon of leaves in about 240 ml of freshly boiled drinking water for 3–5 minutes.',
    'Let it cool completely and strain it with a clean utensil. Prepare a small fresh amount and discard leftovers the same day; do not store it as a cosmetic.',
  ],
  'Calendula extract': [
    'Do not make a concentrated calendula extract or oil infusion at home; its strength and cleanliness cannot be reliably controlled.',
    'If a qualified clinician approves calendula for you, use a sealed, clearly labeled product and follow its storage instructions.',
    'Avoid calendula if you have a known allergy to calendula, marigold, or related daisy-family plants.',
  ],
  'Colloidal oatmeal': [
    'Choose plain, unsweetened oats without flavorings or added ingredients.',
    'Grind a small amount into a very fine powder and sift out any coarse pieces.',
    'Immediately before use, mix a little powder with cool, clean drinking water to make a smooth slurry. Make only what is needed and discard leftovers.',
  ],
  'Chamomile extract': [
    'Do not concentrate chamomile or make a stored extract at home.',
    'For a simple infusion only, steep one plain chamomile tea bag in about 240 ml of freshly boiled drinking water for 5 minutes.',
    'Cool it completely and strain with a clean utensil. Make a fresh small amount and discard leftovers the same day.',
    'Avoid chamomile if you have a known chamomile, ragweed, or related daisy-family allergy.',
  ],
  'Sunflower seed oil': [
    'Do not press or extract oil from seeds at home; the result may be contaminated or unsuitable for skin.',
    'If a qualified clinician approves it, use a sealed, cosmetic-grade sunflower oil with a clear ingredient label.',
    'Keep it in its original container and follow the product expiry and storage directions; do not add fragrances or essential oils.',
  ],
  'Licorice root extract': [
    'Do not boil, soak, or concentrate licorice root for facial use; a home preparation has an unknown strength and may be irritating.',
    'If a qualified clinician approves licorice extract for you, use a sealed, standardized product with a clear ingredient list.',
    'Do not mix the extract with other active ingredients or store a diluted homemade mixture.',
  ],
  Rosewater: [
    'A fresh petal infusion is not sterile or preserved rosewater and is not equivalent to a cosmetic product.',
    'If preparing an infusion for demonstration, use only pesticide-free, food-grade rose petals (never florist flowers); rinse them and place a small handful in a clean heatproof cup.',
    'Pour over about 240 ml of freshly boiled drinking water, cover for 15 minutes, then cool completely and strain through a clean filter.',
    'Make only a small fresh amount and discard leftovers the same day. For facial use, use only if a qualified clinician approves it.',
  ],
  'Turmeric extract': [
    'Do not make concentrated turmeric extract or a turmeric face paste at home; turmeric can stain skin and may cause irritation.',
    'If a qualified clinician approves turmeric extract for you, use a sealed, clearly labeled product and follow its directions.',
    'Do not combine it with lemon juice, baking soda, essential oils, or other active ingredients.',
  ],
  'Jojoba oil': [
    'Jojoba oil is not practical to extract safely at home from seeds.',
    'If a qualified clinician approves it, choose a sealed, cosmetic-grade product labeled as pure jojoba oil.',
    'Do not add fragrance or essential oils, and keep it in its original container according to the label.',
  ],
  'Shea butter': [
    'Do not attempt to extract or refine shea butter at home; cleanliness and product quality cannot be confirmed.',
    'If a qualified clinician approves it, choose a sealed, refined, fragrance-free cosmetic product with a clear ingredient label.',
    'Do not heat it in a microwave or mix it with kitchen ingredients; follow the product storage and expiry directions.',
  ],
};

const detailedUsageSteps = [
  'These prototype catalogue entries are not proven treatments. Do not apply a homemade mixture to your face unless a qualified clinician has reviewed the exact ingredients and approved them for you.',
  'If approved, use only the exact amount and duration specified by the clinician or product label. This catalogue has no validated facial dose or leave-on time, so do not guess or leave a product on longer.',
  'Before any wider use, test only the approved amount on a small area of unaffected skin. Follow the clinician or label instructions for leave-on or rinse-off; if told to rinse, remove gently with cool or lukewarm water without scrubbing.',
  'Wait 24–48 hours after a patch test before considering wider use. A patch test does not guarantee safety. Keep products away from the eyes, lips, nostrils, broken skin, and irritated skin.',
  'Stop immediately and rinse if burning, redness, itching, swelling, or discomfort occurs. Seek medical advice for severe or persistent symptoms.',
];

for (const remedy of remedies) {
  const homemadeSteps = homemadeStepsByHerb[remedy.herbName];
  if (!homemadeSteps) {
    throw new Error(`Missing home preparation steps for ${remedy.herbName}.`);
  }

  remedy.homemadeSteps = homemadeSteps;
  remedy.detailedUsageSteps = detailedUsageSteps;
}

const seedRemedies = async () => {
  let exitCode = 0;

  try {
    await connectDB();
    const savedRemedies = await Promise.all(
      remedies.map((remedy) =>
        HerbalRemedy.findOneAndUpdate(
          { illness: remedy.illness, herbName: remedy.herbName },
          { $set: remedy },
          {
            returnDocument: 'after',
            runValidators: true,
            setDefaultsOnInsert: true,
            upsert: true,
          }
        )
      )
    );
    console.log(`Updated or seeded ${savedRemedies.length} herbal remedies.`);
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