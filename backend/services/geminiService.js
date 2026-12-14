const { GoogleGenAI, Type } = require('@google/genai');

const MODEL = 'gemini-3.5-flash-lite';
const ANGLES = ['top', 'left', 'right', 'bottom'];
const CONDITIONS = [
  'Acne',
  'Eczema',
  'Dark Spots',
  'Rosacea',
  'Dry Skin',
  'Healthy Skin',
];
const MAX_IMAGE_BASE64_LENGTH = 1_500_000;
const PLACEHOLDER_API_KEYS = new Set([
  'your_gemini_api_key_here',
  'your_google_ai_studio_api_key_here',
  'your_api_key_here',
  'your_api_key',
  'placeholder',
  'change_me',
  'change-me',
  'changeme',
]);

let client;

const createError = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

const extractJpegBase64 = (value, angle) => {
  const match =
    typeof value === 'string' &&
    /^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(value);
  if (!match || match[1].toLowerCase() !== 'image/jpeg') {
    throw createError(400, `The ${angle} image must be a JPEG data URL.`);
  }

  const data = match[2];
  if (
    data.length === 0 ||
    data.length > MAX_IMAGE_BASE64_LENGTH ||
    data.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(data)
  ) {
    throw createError(400, `The ${angle} image has invalid or excessive image data.`);
  }

  const bytes = Buffer.from(data, 'base64');
  if (
    bytes.length < 4 ||
    bytes[0] !== 0xff ||
    bytes[1] !== 0xd8 ||
    bytes[2] !== 0xff ||
    bytes.toString('base64') !== data
  ) {
    throw createError(400, `The ${angle} image is not a valid JPEG.`);
  }

  return data;
};

const validateResult = (value) => {
  const valid =
    value &&
    typeof value === 'object' &&
    typeof value.faceDetected === 'boolean' &&
    CONDITIONS.includes(value.detectedIllness) &&
    typeof value.confidence === 'number' &&
    Number.isFinite(value.confidence) &&
    value.confidence >= 0 &&
    value.confidence <= 1 &&
    typeof value.observations === 'string' &&
    value.observations.trim().length > 0 &&
    value.observations.length <= 500;

  if (!valid) {
    throw createError(502, 'Gemini returned an invalid skin analysis response.');
  }

  return {
    faceDetected: value.faceDetected,
    detectedIllness: value.detectedIllness,
    confidence: value.confidence,
    observations: value.observations.trim(),
  };
};

const analyzeFaceImages = async (images) => {
  if (!images || typeof images !== 'object' || Array.isArray(images)) {
    throw createError(400, 'Four face images are required.');
  }

  const imageParts = ANGLES.map((angle) => {
    const data = extractJpegBase64(images[angle], angle);
    return [
      { text: `${angle.toUpperCase()} FACE ANGLE:` },
      { inlineData: { mimeType: 'image/jpeg', data } },
    ];
  }).flat();

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_API_KEYS.has(apiKey.toLowerCase())) {
    throw createError(503, 'Gemini analysis is not configured on the server.');
  }

  if (!client) {
    client = new GoogleGenAI({ apiKey });
  }

  const prompt = [
    'Carefully inspect the TOP/FRONT, LEFT, RIGHT, and BOTTOM images individually, then compare all four angles. Do not overlook mild, early, or localized visible signs that appear in only one clear angle.',
    'First determine whether a clear human face is visible. If no clear face is visible, set faceDetected to false, detectedIllness to "Healthy Skin", confidence to 0, and put a helpful retake instruction in observations.',
    'For a visible face, look carefully for mild or early acne signs such as small blemishes or clogged pores; dry skin signs such as fine flaking, scaling, or rough texture; visible darker spots or uneven pigmentation; rosacea-like redness; and eczema-like dry or irritated patches.',
    'Choose exactly one primary visible appearance category: Acne, Eczema, Dark Spots, Rosacea, Dry Skin, or Healthy Skin. If a subtle but visible sign is present, choose the closest matching category and lower confidence when uncertain. Do not invent signs or infer a condition from image artifacts.',
    'Only choose "Healthy Skin" when the face is clear and sufficiently visible in all four angles and there are no visible blemishes, redness, dryness or flaking, or spots/discoloration.',
    'This is a non-diagnostic visual estimate, not a medical diagnosis. Do not infer identity, age, ethnicity, cause, or anything not visibly supported.',
    'Return only the requested JSON. Keep observations neutral and concise, in 1–2 sentences.',
  ].join(' ');

  let response;
  try {
    response = await client.models.generateContent({
      model: MODEL,
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }, ...imageParts],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            faceDetected: { type: Type.BOOLEAN },
            detectedIllness: { type: Type.STRING, enum: CONDITIONS },
            confidence: { type: Type.NUMBER, minimum: 0, maximum: 1 },
            observations: { type: Type.STRING },
          },
          required: ['faceDetected', 'detectedIllness', 'confidence', 'observations'],
        },
      },
    });
  } catch (error) {
    const wrappedError = createError(
      502,
      'Gemini skin analysis is temporarily unavailable.'
    );
    wrappedError.cause = error;
    throw wrappedError;
  }

  let result;
  try {
    if (typeof response.text !== 'string') {
      throw new Error('Gemini response did not contain text.');
    }

    const responseText = response.text.trim();
    const fencedJson = responseText.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    result = JSON.parse(fencedJson ? fencedJson[1].trim() : responseText);
  } catch {
    throw createError(502, 'Gemini returned an unreadable skin analysis response.');
  }

  return validateResult(result);
};

module.exports = { analyzeFaceImages };
