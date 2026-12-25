/**
 * The 11 languages Bulbul and Saaras share. `stt` and `tts` hold the code each
 * API wants, because Odia differs between them: the realtime socket says
 * or-IN while text to speech says od-IN.
 */
export interface Language {
  /** Our own stable id, used in URLs and the database. */
  readonly id: string;
  /** The name written in its own script, for the picker. */
  readonly nativeName: string;
  readonly englishName: string;
  /** language_code for /speech-to-text-realtime/ws */
  readonly sttRealtime: string;
  /** language_code for text to speech, translate and REST speech to text */
  readonly tts: string;
  /** Script, so the web app loads only the Anek face it needs. */
  readonly script: "latin" | "devanagari" | "bengali" | "gujarati" | "gurmukhi" | "kannada" | "malayalam" | "odia" | "tamil" | "telugu";
}

export const languages: readonly Language[] = [
  { id: "en", nativeName: "English", englishName: "English", sttRealtime: "en-IN", tts: "en-IN", script: "latin" },
  { id: "hi", nativeName: "हिन्दी", englishName: "Hindi", sttRealtime: "hi-IN", tts: "hi-IN", script: "devanagari" },
  { id: "bn", nativeName: "বাংলা", englishName: "Bengali", sttRealtime: "bn-IN", tts: "bn-IN", script: "bengali" },
  { id: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", sttRealtime: "gu-IN", tts: "gu-IN", script: "gujarati" },
  { id: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada", sttRealtime: "kn-IN", tts: "kn-IN", script: "kannada" },
  { id: "ml", nativeName: "മലയാളം", englishName: "Malayalam", sttRealtime: "ml-IN", tts: "ml-IN", script: "malayalam" },
  { id: "mr", nativeName: "मराठी", englishName: "Marathi", sttRealtime: "mr-IN", tts: "mr-IN", script: "devanagari" },
  { id: "od", nativeName: "ଓଡ଼ିଆ", englishName: "Odia", sttRealtime: "or-IN", tts: "od-IN", script: "odia" },
  { id: "pa", nativeName: "ਪੰਜਾਬੀ", englishName: "Punjabi", sttRealtime: "pa-IN", tts: "pa-IN", script: "gurmukhi" },
  { id: "ta", nativeName: "தமிழ்", englishName: "Tamil", sttRealtime: "ta-IN", tts: "ta-IN", script: "tamil" },
  { id: "te", nativeName: "తెలుగు", englishName: "Telugu", sttRealtime: "te-IN", tts: "te-IN", script: "telugu" },
] as const;

export const defaultLanguageId = "en";

export function languageById(id: string): Language | undefined {
  return languages.find((l) => l.id === id);
}

/** The id list, handy for zod enums and route validation. */
export const languageIds: readonly string[] = languages.map((l) => l.id);
