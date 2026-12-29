/**
 * Interface text in English, Hindi and Tamil.
 *
 * Every Hindi and Tamil line here was written by Claude, not by a native
 * speaker, and none of it has been checked by one. docs/LANGUAGES.md records
 * that. A language with no line falls back to English rather than showing a
 * key, because English a learner can read beats a blank they cannot.
 */
export type UiLanguage = "en" | "hi" | "ta";

export const uiLanguages: readonly UiLanguage[] = ["en", "hi", "ta"];

export function isUiLanguage(id: string): id is UiLanguage {
  return (uiLanguages as readonly string[]).includes(id);
}

type Dictionary = Record<string, string>;

const en: Dictionary = {
  "nav.skills": "Skills",
  "nav.today": "Today",
  "nav.progress": "Progress",
  "nav.work": "Work with me",
  "nav.learnAnything": "Learn anything",
  "nav.results": "Results",

  "home.tagline": "It watches you work and helps you get it right.",
  "home.secondLine": "AI can do it for you. Koavo teaches you to do it yourself.",
  "home.buildPage": "Build a web page now",
  "home.helpWithWork": "Help me with my work",
  "home.getPaper": "Get a sheet of paper",
  "home.phoneNote": "One sheet of A4 and your camera. Ten minutes. No sign up.",
  "home.laptopNote": "Nothing to install, no sign up. On a phone, start with a sheet of paper instead.",
  "home.whichLanguage": "Which language should I speak?",
  "home.oneCoach": "One coach, whatever you are doing",
  "home.oneCoachBody":
    "The same engine checks a web page, a sheet of paper and a spreadsheet. What changes is how it sees your work.",
  "home.caught": "Caught:",
  "home.seeSkill": "See the skill",
  "home.startWithPage": "Start with a web page",
  "home.allSkills": "See all the skills",
  "home.willNotPass": "It will not pass a step it cannot confirm",

  "way.code": "Code",
  "way.camera": "Camera",
  "way.screen": "Screen",
  "way.voice": "Voice",

  "footer.cannotTouch":
    "Koavo watches and talks. It cannot click, type or change anything on your computer.",
  "footer.howItWorks": "How it works",
  "footer.privacy": "Privacy",
  "footer.terms": "Terms",
  "footer.contact": "Contact",
  "footer.signIn": "Sign in",

  "common.loading": "Loading",
  "common.start": "Start this skill",
  "common.steps": "steps",
  "common.minutes": "minutes",
  "common.notMeasured": "Not measured yet",
  "wake.slow": "Still waking the coach up. Lessons work already.",
  "hero.broken": "Our homepage is broken. Fix it.",
  "hero.filename": "index.html",
  "hero.editorLabel": "The broken line of HTML. Edit it to fix the page.",
  "hero.prompt": "One character is missing. Find it.",
  "hero.tapPrompt": "Tap the character that is missing:",
  "hero.fixedNote": "Fixed. A real test checked that, in your browser.",
  "hero.previewBroken": "The heading never closes, so the page below it is swallowed.",
  "hero.wellDone": "That is it. You just fixed a real bug.",
  "hero.skip": "Skip, show me the site",
  "hero.whatIsIt": "Koavo watches you work and tells you what to fix. Not a video. Not a quiz.",
  "coach.stepOf": "Step {n} of {total}",
  "coach.yourHtml": "Your HTML",
  "coach.yourPage": "Your page",
  "coach.stuck": "I am stuck",
  "coach.anotherHint": "Another hint",
  "coach.checkedCorrect": "Checked and correct.",
  "coach.soundOn": "Sound on",
  "coach.soundOff": "Sound off",
  "coach.builtIt": "You built a web page.",
  "coach.previewNote": "A live preview of the page you are writing.",
  "coach.emptyPage": "Nothing on the page yet. What you write shows up here.",
  "lang.machineNote": "Machine translated, and not yet checked by a native speaker.",
  "hero.fixedHeadline": "You fixed it. That is Koavo.",
  "hero.liveCheck": "Checked in your browser, by a real test.",
  "promise.lesson": "A real lesson, not made up as it goes.",
  "promise.lessonSub": "Every check is written before you start.",
  "promise.notForYou": "It will not do it for you.",
  "promise.notForYouSub": "A hint, a bigger hint, then one small example.",
  "promise.cannotTell": "It says when it cannot tell.",
  "promise.cannotTellSub": "A step it cannot see is never a pass.",
  "promise.proves": "It proves you can do it.",
  "promise.provesSub": "The last task is from memory, with no help.",
  "boat.drag": "Drag the boat.",
  "boat.folds": "One fold for each way it watches you work.",
  "lang.handNote": "Hindi was machine translated and then rewritten by hand. No native speaker has checked it yet.",
};

const hi: Dictionary = {
  "nav.skills": "कौशल",
  "nav.today": "आज",
  "nav.progress": "प्रगति",
  "nav.work": "मेरे काम में मदद",
  "nav.learnAnything": "कुछ भी सीखें",
  "nav.results": "नतीजे",

  "home.tagline": "यह आपको काम करते हुए देखता है और सही करना सिखाता है।",
  "home.secondLine": "AI आपके लिए काम कर सकता है। Koavo आपको खुद करना सिखाता है।",
  "home.buildPage": "अभी एक वेब पेज बनाएं",
  "home.helpWithWork": "मेरे काम में मदद करें",
  "home.getPaper": "एक कागज़ लीजिए",
  "home.phoneNote": "एक A4 कागज़ और आपका कैमरा। दस मिनट। कोई साइन अप नहीं।",
  "home.laptopNote": "कुछ इंस्टॉल नहीं करना, कोई साइन अप नहीं। फ़ोन पर कागज़ से शुरू करें।",
  "home.whichLanguage": "मैं किस भाषा में बोलूं?",
  "home.oneCoach": "एक ही कोच, आप चाहे कुछ भी कर रहे हों",
  "home.oneCoachBody":
    "यही इंजन वेब पेज, कागज़ और स्प्रेडशीट तीनों जांचता है। बस देखने का तरीका बदलता है।",
  "home.caught": "पकड़ा:",
  "home.seeSkill": "यह कौशल देखें",
  "home.startWithPage": "एक वेब पेज से शुरू करें",
  "home.allSkills": "सारे कौशल देखें",
  "home.willNotPass": "जो कदम यह पक्का नहीं देख पाता, उसे पास नहीं करता",

  "way.code": "कोड",
  "way.camera": "कैमरा",
  "way.screen": "स्क्रीन",
  "way.voice": "आवाज़",

  "footer.cannotTouch":
    "Koavo देखता है और बोलता है। यह आपके कंप्यूटर पर क्लिक, टाइप या कोई बदलाव नहीं कर सकता।",
  "footer.howItWorks": "यह कैसे काम करता है",
  "footer.privacy": "निजता",
  "footer.terms": "शर्तें",
  "footer.contact": "संपर्क",
  "footer.signIn": "साइन इन",

  "common.loading": "लोड हो रहा है",
  "common.start": "यह कौशल शुरू करें",
  "common.steps": "कदम",
  "common.minutes": "मिनट",
  "common.notMeasured": "अभी मापा नहीं गया",
  "wake.slow": "कोच अभी जाग रहा है। पाठ अभी भी चलते हैं।",
  "hero.broken": "हमारा होमपेज टूटा हुआ है। इसे ठीक कीजिए।",
  "hero.filename": "index.html",
  "hero.editorLabel": "एचटीएमएल की टूटी हुई लाइन। पेज ठीक करने के लिए इसे बदलिए।",
  "hero.prompt": "एक कैरेक्टर गायब है। उसे ढूँढिए।",
  "hero.tapPrompt": "जो कैरेक्टर गायब है, उस पर टैप कीजिए:",
  "hero.fixedNote": "ठीक हो गया। यह जाँच आपके ब्राउज़र में एक असली टेस्ट ने की।",
  "hero.previewBroken": "हेडिंग कभी बंद नहीं होती, इसलिए नीचे का पूरा पेज उसी के अंदर चला जाता है।",
  "hero.wellDone": "बस यही था। आपने एक असली बग ठीक कर दिया।",
  "hero.skip": "रहने दीजिए, साइट दिखाइए",
  "hero.whatIsIt": "कोआवो आपको काम करते हुए देखता है और बताता है कि क्या ठीक करना है। न वीडियो, न क्विज़।",
  "coach.stepOf": "स्टेप {n} / {total}",
  "coach.yourHtml": "आपका एचटीएमएल",
  "coach.yourPage": "आपका पेज",
  "coach.stuck": "मुझे मदद चाहिए",
  "coach.anotherHint": "एक और हिंट",
  "coach.checkedCorrect": "जाँच हो गई, सही है।",
  "coach.soundOn": "आवाज़ चालू",
  "coach.soundOff": "आवाज़ बंद",
  "coach.builtIt": "आपने एक वेब पेज बना लिया।",
  "coach.previewNote": "आप जो पेज लिख रहे हैं, उसकी लाइव झलक।",
  "coach.emptyPage": "पेज अभी खाली है। आप जो लिखेंगे वह यहाँ दिखेगा।",
  "lang.machineNote": "मशीन से अनुवाद किया गया है, किसी मातृभाषी ने अभी इसे जाँचा नहीं है।",
  "hero.fixedHeadline": "आपने ठीक कर दिया। यही Koavo है।",
  "hero.liveCheck": "असली टेस्ट ने आपके ब्राउज़र में यह जाँचा।",
  "promise.lesson": "असली सबक, मनगढ़ंत नहीं।",
  "promise.lessonSub": "हर जाँच शुरू होने से पहले लिखी जाती है।",
  "promise.notForYou": "यह आपका काम खुद नहीं करेगा।",
  "promise.notForYouSub": "पहले इशारा, फिर बड़ा इशारा, फिर एक छोटा उदाहरण।",
  "promise.cannotTell": "न दिखे तो साफ़ कह देता है।",
  "promise.cannotTellSub": "जो कदम दिखता नहीं, वह कभी पास नहीं होता।",
  "promise.proves": "यह साबित करता है कि आप कर सकते हैं।",
  "promise.provesSub": "आख़िरी काम याद से, बिना किसी मदद के।",
  "boat.drag": "नाव को खींचकर देखिए।",
  "boat.folds": "यह जिन तरीकों से देखता है, हर एक के लिए एक मोड़।",
  "lang.handNote": "हिन्दी का अनुवाद मशीन से हुआ, फिर उसे हाथ से दोबारा लिखा गया। किसी हिन्दीभाषी ने अभी इसे जाँचा नहीं है।",
};

const ta: Dictionary = {
  "nav.skills": "திறன்கள்",
  "nav.today": "இன்று",
  "nav.progress": "முன்னேற்றம்",
  "nav.work": "என் வேலையில் உதவு",
  "nav.learnAnything": "எதையும் கற்றுக்கொள்",
  "nav.results": "முடிவுகள்",

  "home.tagline": "நீங்கள் வேலை செய்வதைப் பார்த்து சரியாகச் செய்ய உதவுகிறது.",
  "home.secondLine": "AI உங்களுக்காகச் செய்யும். Koavo நீங்களே செய்யக் கற்றுத் தருகிறது.",
  "home.buildPage": "இப்போதே ஒரு வலைப்பக்கம் உருவாக்குங்கள்",
  "home.helpWithWork": "என் வேலையில் உதவுங்கள்",
  "home.getPaper": "ஒரு தாள் எடுங்கள்",
  "home.phoneNote": "ஒரு A4 தாள், உங்கள் கேமரா. பத்து நிமிடம். பதிவு தேவையில்லை.",
  "home.laptopNote": "எதுவும் நிறுவ வேண்டாம், பதிவு வேண்டாம். தொலைபேசியில் தாளில் தொடங்குங்கள்.",
  "home.whichLanguage": "நான் எந்த மொழியில் பேச வேண்டும்?",
  "home.oneCoach": "நீங்கள் என்ன செய்தாலும், ஒரே பயிற்சியாளர்",
  "home.oneCoachBody":
    "இதே இயந்திரம் வலைப்பக்கத்தையும், தாளையும், விரிதாளையும் சரிபார்க்கிறது. உங்கள் வேலையைப் பார்க்கும் முறை மட்டுமே மாறுகிறது.",
  "home.caught": "கண்டுபிடித்தது:",
  "home.seeSkill": "இந்தத் திறனைப் பாருங்கள்",
  "home.startWithPage": "ஒரு வலைப் பக்கத்துடன் தொடங்குங்கள்",
  "home.allSkills": "எல்லாத் திறன்களையும் பார்க்க",
  "home.willNotPass": "உறுதியாகப் பார்க்க முடியாத படியை அது சரி எனச் சொல்லாது",

  "way.code": "குறியீடு",
  "way.camera": "கேமரா",
  "way.screen": "திரை",
  "way.voice": "குரல்",

  "footer.cannotTouch":
    "Koavo பார்க்கும், பேசும். உங்கள் கணினியில் சொடுக்கவோ, தட்டச்சு செய்யவோ, எதையும் மாற்றவோ அதனால் முடியாது.",
  "footer.howItWorks": "இது எப்படி வேலை செய்கிறது",
  "footer.privacy": "தனியுரிமை",
  "footer.terms": "விதிமுறைகள்",
  "footer.contact": "தொடர்பு",
  "footer.signIn": "உள்நுழைக",

  "common.loading": "ஏற்றப்படுகிறது",
  "common.start": "இந்தத் திறனைத் தொடங்குங்கள்",
  "common.steps": "படிகள்",
  "common.minutes": "நிமிடங்கள்",
  "common.notMeasured": "இன்னும் அளக்கப்படவில்லை",
  "wake.slow": "பயிற்சியாளர் இன்னும் விழித்துக்கொண்டிருக்கிறார். பாடங்கள் ஏற்கெனவே வேலை செய்கின்றன.",
  "hero.broken": "எங்கள் முகப்புப் பக்கம் உடைந்துள்ளது. சரிசெய்யுங்கள்.",
  "hero.filename": "index.html",
  "hero.editorLabel": "உடைந்த HTML வரி. பக்கத்தைச் சரிசெய்ய இதைத் திருத்துங்கள்.",
  "hero.prompt": "ஒரு எழுத்து விடுபட்டுள்ளது. அதைக் கண்டுபிடியுங்கள்.",
  "hero.tapPrompt": "விடுபட்ட எழுத்தைத் தட்டுங்கள்:",
  "hero.fixedNote": "சரியாகிவிட்டது. உங்கள் உலாவியில் ஒரு உண்மையான சோதனை இதைச் சரிபார்த்தது.",
  "hero.previewBroken": "தலைப்பு மூடப்படவே இல்லை, அதனால் கீழுள்ள பக்கம் அதற்குள் சென்றுவிடுகிறது.",
  "hero.wellDone": "அவ்வளவுதான். நீங்கள் ஒரு உண்மையான பிழையைச் சரிசெய்துவிட்டீர்கள்.",
  "hero.skip": "விட்டுவிடுங்கள், தளத்தைக் காட்டுங்கள்",
  "hero.whatIsIt": "கோவோ நீங்கள் வேலை செய்வதைப் பார்த்து, எதைச் சரிசெய்ய வேண்டும் எனச் சொல்கிறது. வீடியோ அல்ல, வினாடி வினா அல்ல.",
  "coach.stepOf": "படி {n} / {total}",
  "coach.yourHtml": "உங்கள் HTML",
  "coach.yourPage": "உங்கள் பக்கம்",
  "coach.stuck": "எனக்கு உதவி வேண்டும்",
  "coach.anotherHint": "இன்னொரு துப்பு",
  "coach.checkedCorrect": "சரிபார்க்கப்பட்டது, சரியாக உள்ளது.",
  "coach.soundOn": "ஒலி இயக்கத்தில்",
  "coach.soundOff": "ஒலி நிறுத்தம்",
  "coach.builtIt": "நீங்கள் ஒரு வலைப் பக்கத்தை உருவாக்கிவிட்டீர்கள்.",
  "coach.previewNote": "நீங்கள் எழுதும் பக்கத்தின் நேரடிக் காட்சி.",
  "coach.emptyPage": "பக்கம் இன்னும் காலியாக உள்ளது. நீங்கள் எழுதுவது இங்கே தெரியும்.",
  "lang.machineNote": "இயந்திர மொழிபெயர்ப்பு, தாய்மொழி பேசுபவர் இன்னும் சரிபார்க்கவில்லை.",
  "hero.fixedHeadline": "நீங்கள் சரிசெய்துவிட்டீர்கள். இதுதான் Koavo.",
  "hero.liveCheck": "உண்மையான சோதனை உங்கள் உலாவியிலேயே இதைச் சரிபார்த்தது.",
  "promise.lesson": "உண்மையான பாடம், கற்பனை அல்ல.",
  "promise.lessonSub": "ஒவ்வொரு சோதனையும் தொடங்கும் முன்பே எழுதப்படுகிறது.",
  "promise.notForYou": "உங்கள் வேலையை அது செய்து தராது.",
  "promise.notForYouSub": "ஒரு துப்பு, பிறகு பெரிய துப்பு, பிறகு ஓர் எடுத்துக்காட்டு.",
  "promise.cannotTell": "தெரியவில்லை என்றால் அதைச் சொல்லிவிடும்.",
  "promise.cannotTellSub": "பார்க்க முடியாத படிநிலை ஒருபோதும் தேர்ச்சி அல்ல.",
  "promise.proves": "உங்களால் முடியும் என்பதை நிரூபிக்கிறது.",
  "promise.provesSub": "கடைசி வேலை நினைவிலிருந்து, எந்த உதவியும் இல்லாமல்.",
  "boat.drag": "படகை இழுத்துப் பாருங்கள்.",
  "boat.folds": "அது உங்கள் வேலையைப் பார்க்கும் ஒவ்வொரு வழிக்கும் ஒரு மடிப்பு.",
  "lang.handNote": "ஹிந்தி இயந்திரத்தால் மொழிபெயர்க்கப்பட்டு, பின்னர் கையால் மீண்டும் எழுதப்பட்டது. தாய்மொழி பேசுபவர் இன்னும் சரிபார்க்கவில்லை.",
};

const dictionaries: Record<UiLanguage, Dictionary> = { en, hi, ta };

/** The script a language is written in, so the right font is used. */
export const uiScript: Record<UiLanguage, string> = {
  en: "font-sans",
  hi: "font-devanagari",
  ta: "font-tamil",
};

export function textFor(languageId: string): (key: string) => string {
  const dictionary = isUiLanguage(languageId) ? dictionaries[languageId] : en;
  return (key: string) => dictionary[key] ?? en[key] ?? key;
}

/** Every key, so a test can prove nothing is missing. */
export const uiKeys: readonly string[] = Object.keys(en);
export { dictionaries };
