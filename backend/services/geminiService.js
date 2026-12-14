const { GoogleGenAI, Type } = require('@google/genai');

const MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-2.5-flash-lite';
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1_500;
const ANGLES = ['top', 'left', 'right', 'bottom'];
const CONDITIONS = [
  'Acne',
  'Eczema',
  'Dark Spots',
  'Rosacea',
  'Dry Skin',
  'Healthy Skin',
];
const MAX_IMAGE_BASE64_LENGTH = 3_500_000;
const ANALYSIS_TIMEOUT_MS = 60_000;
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

const getProviderStatus = (error) => {
  const rawStatus =
    error?.status ??
    error?.statusCode ??
    error?.response?.status ??
    error?.error?.code;
  const status = Number(rawStatus);
  return Number.isInteger(status) && status >= 100 && status <= 599
    ? status
    : null;
};

const isTransientProviderError = (error) => {
  const status = getProviderStatus(error);
  if (status === 429 || status === 503) return true;

  const details = [
    error?.code,
    error?.statusText,
    error?.message,
    error?.error?.status,
    error?.error?.message,
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  return /\bUNAVAILABLE\b|HIGH[\s_-]*DEMAND|RESOURCE_EXHAUSTED|(?:HTTP|STATUS)\s*(?:429|503)\b/.test(
    details
  );
};

const generateContentWithRetries = async (model, request) => {
  let retryCount = 0;

  while (true) {
    try {
      return await client.models.generateContent({ model, ...request });
    } catch (error) {
      if (!isTransientProviderError(error) || retryCount >= MAX_RETRIES) {
        throw error;
      }

      retryCount += 1;
      console.warn(
        `Gemini model ${model} is busy; retry ${retryCount}/${MAX_RETRIES} in ${RETRY_DELAY_MS}ms.`
      );
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
};

const generateAnalysisWithFallback = async (request) => {
  try {
    return {
      response: await generateContentWithRetries(MODEL, request),
      model: MODEL,
    };
  } catch (primaryError) {
    if (!FALLBACK_MODEL || !isTransientProviderError(primaryError)) {
      throw primaryError;
    }

    console.warn(
      `Gemini model ${MODEL} remains overloaded; switching to ${FALLBACK_MODEL}.`
    );
    return {
      response: await generateContentWithRetries(FALLBACK_MODEL, request),
      model: FALLBACK_MODEL,
    };
  }
};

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

const parseAnalysisResponse = (response) => {
  if (typeof response.text !== 'string') {
    throw createError(502, 'Gemini returned an unreadable skin analysis response.');
  }

  const responseText = response.text.trim();
  const fencedJson = responseText.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);

  try {
    return JSON.parse(fencedJson ? fencedJson[1].trim() : responseText);
  } catch (error) {
    console.error(
      'Could not parse Gemini skin analysis response:',
      error instanceof Error ? error.message : String(error)
    );
    throw createError(502, 'Gemini returned an unreadable skin analysis response.');
  }
};

const hasDetailedHealthyEvidence = (observations) =>
  !/\bprominent\b/i.test(observations) &&
  /\bforehead\b/i.test(observations) &&
  /\bcheeks?\b/i.test(observations) &&
  /\bnose\b/i.test(observations) &&
  /\bchin\b/i.test(observations) &&
  /\bblackheads?|black dots?|pores?\b/i.test(observations);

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
    client = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: ANALYSIS_TIMEOUT_MS },
    });
  }

  const prompt = [
    'Act as a detailed visual skincare observer, not a clinician. Describe visible appearance only; do not diagnose, infer causes, or make claims beyond the images.',
    'Inspect the forehead, both cheeks, nose, and chin closely in each of the TOP/FRONT, LEFT, RIGHT, and BOTTOM views. Compare all four angles and look for even minor or subtle signs, including small dots and localized changes. Do not overlook a sign because it appears in only one clear view.',
    'Classify visible signs using these categories: pimples, whiteheads, blackheads, bumps, or clogged pores -> "Acne"; dark spots, dots, hyperpigmentation, post-acne marks, or uneven patches -> "Dark Spots"; redness, flushing, or visible irritation -> "Rosacea"; flaky, rough, dull, or dehydrated patches -> "Dry Skin"; inflamed, itchy-looking, scaly, or cracked patches -> "Eczema".',
    'Before assigning detectedIllness, use observations to list the exact facial area or areas and the specific visual signs noticed. Be concrete and concise, for example: "Minor dark spots on left cheek and mild redness near nose." If no signs are visible, state which areas were clearly inspected.',
    'Select the single best matching primary category when signs are visible. If different signs are present, choose the most visually prominent category and mention other visible signs in observations. Lower confidence for subtle or uncertain findings; do not invent findings or treat image noise, shadows, or compression artifacts as skin signs.',
    'Treat Healthy Skin as a strict conclusion, not a default. There is no "prominent" threshold: small visible dots, blackheads, spots, or blemishes count. Inspect the nose and cheeks especially for tiny black dots or blackheads. Do NOT default to Healthy Skin if any visible spots, dots, blemishes, redness, or dryness are present.',
    'For a Healthy Skin result, observations must explicitly mention the forehead, cheeks, nose, and chin, and say whether blackheads/black dots or visible pores were checked. Never use generic wording such as "without prominent signs" to dismiss subtle details. Only return Healthy Skin when all four angles are detailed enough to verify the skin is clear and even-toned.',
    'First confirm that a clear human face is visible. If no clear face is visible, set faceDetected to false, detectedIllness to "Healthy Skin", confidence to 0, and provide a helpful retake instruction in observations.',
    'Return only the requested JSON. This is a non-diagnostic visual estimate, not medical advice.',
  ].join(' ');

  const request = {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }, ...imageParts],
      },
    ],
    config: {
      responseMimeType: 'application/json',
      temperature: 0.2,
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
  };

  let usedModel = MODEL;
  const generateAnalysis = async (analysisRequest) => {
    try {
      const generated = await generateAnalysisWithFallback(analysisRequest);
      usedModel = generated.model;
      return generated.response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const isTimeout =
        error?.name === 'TimeoutError' ||
        error?.name === 'AbortError' ||
        /\btime(?:d?\s*out|out)\b/i.test(errorMessage);
      const isOverloaded = isTransientProviderError(error);
      const providerStatus = getProviderStatus(error);
      const wrappedError = createError(
        isTimeout ? 504 : isOverloaded ? 503 : 502,
        isTimeout
          ? 'Gemini analysis timed out. Please retry with clear photos and a stable connection.'
          : isOverloaded
            ? 'Gemini is experiencing high demand. Please retry shortly.'
            : 'Gemini skin analysis is temporarily unavailable.'
      );
      wrappedError.providerStatus = providerStatus;
      wrappedError.cause = error;
      console.error('Gemini analysis provider request failed:', {
        model: usedModel,
        providerStatus,
        message: errorMessage,
      });
      throw wrappedError;
    }
  };

  const firstResult = validateResult(
    parseAnalysisResponse(await generateAnalysis(request))
  );
  let result = firstResult;

  if (
    firstResult.faceDetected &&
    firstResult.detectedIllness === 'Healthy Skin' &&
    !hasDetailedHealthyEvidence(firstResult.observations)
  ) {
    const focusedReviewPrompt = [
      prompt,
      'Independently re-check these same images; do not assume the previous Healthy Skin result was correct.',
      'Specifically inspect for tiny black dots, blackheads, visible pores, and small spots on the nose and both cheeks. Do not dismiss anything as not prominent. If any sign is visible, select its matching category and name the exact area.',
      'If returning Healthy Skin, explicitly state that you checked for black dots/blackheads or visible pores and describe the forehead, cheeks, nose, and chin. If the image detail is insufficient to verify this, keep Healthy Skin but use low confidence and state that a closer, brighter retake is needed.',
    ].join(' ');
    const focusedReviewRequest = {
      ...request,
      contents: [
        {
          ...request.contents[0],
          parts: [{ text: focusedReviewPrompt }, ...imageParts],
        },
      ],
    };
    const reviewedResult = validateResult(
      parseAnalysisResponse(await generateAnalysis(focusedReviewRequest))
    );

    if (
      reviewedResult.faceDetected &&
      reviewedResult.detectedIllness === 'Healthy Skin' &&
      !hasDetailedHealthyEvidence(reviewedResult.observations)
    ) {
      result = {
        ...reviewedResult,
        needsRetake: true,
        confidence: Math.min(reviewedResult.confidence, 0.3),
        observations:
          'The face is visible, but the captured detail was not clear enough to reliably check for small dots or blackheads. Retake all four views closer to the camera in bright, even light.',
      };
    } else {
      result = reviewedResult;
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    const debugResponse = {
      model: usedModel,
      generatedAt: new Date().toISOString(),
      result,
    };

    try {
      const fs = require('fs');
      const path = require('path');
      fs.writeFileSync(
        path.join(__dirname, '..', 'debug_response.json'),
        `${JSON.stringify(debugResponse, null, 2)}\n`
      );
    } catch (error) {
      console.warn(
        'Could not write debug_response.json:',
        error instanceof Error ? error.message : String(error)
      );
    }

    console.log('Gemini analysis response:', JSON.stringify(debugResponse));
  }

  return result;
};

module.exports = { analyzeFaceImages };
