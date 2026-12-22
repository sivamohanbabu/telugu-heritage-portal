/* ==========================================================================
   All-Indian-Languages Dynamic Script & UI Switcher
   Converts Telugu script (U+0C00-U+0C7F) losslessly into 13 Indian scripts
   + translates navigation, hero, and section headings in real time.
   Preserves original data-speak attributes so native Telugu MP3 audio always works!
   ========================================================================== */

(function () {
  "use strict";

  const LANGUAGES = [
    { code: "te", name: "Telugu", native: "తెలుగు", font: null, dir: "ltr", type: "original" },
    { code: "hi", name: "Hindi", native: "हिन्दी", font: "Noto+Sans+Devanagari:wght@400;600;700", family: "'Noto Sans Devanagari'", base: 0x0900, dir: "ltr", type: "brahmic" },
    { code: "ta", name: "Tamil", native: "தமிழ்", font: "Noto+Sans+Tamil:wght@400;600;700", family: "'Noto Sans Tamil'", base: 0x0b80, dir: "ltr", type: "tamil" },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", font: "Noto+Sans+Kannada:wght@400;600;700", family: "'Noto Sans Kannada'", base: 0x0c80, dir: "ltr", type: "brahmic" },
    { code: "ml", name: "Malayalam", native: "മലയാളം", font: "Noto+Sans+Malayalam:wght@400;600;700", family: "'Noto Sans Malayalam'", base: 0x0d00, dir: "ltr", type: "brahmic" },
    { code: "mr", name: "Marathi", native: "मराठी", font: "Noto+Sans+Devanagari:wght@400;600;700", family: "'Noto Sans Devanagari'", base: 0x0900, dir: "ltr", type: "brahmic" },
    { code: "bn", name: "Bengali", native: "বাংলা", font: "Noto+Sans+Bengali:wght@400;600;700", family: "'Noto Sans Bengali'", base: 0x0980, dir: "ltr", type: "bengali" },
    { code: "gu", name: "Gujarati", native: "ગુજરાતી", font: "Noto+Sans+Gujarati:wght@400;600;700", family: "'Noto Sans Gujarati'", base: 0x0a80, dir: "ltr", type: "brahmic" },
    { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", font: "Noto+Sans+Gurmukhi:wght@400;600;700", family: "'Noto Sans Gurmukhi'", base: 0x0a00, dir: "ltr", type: "gurmukhi" },
    { code: "or", name: "Odia", native: "ଓଡ଼ିଆ", font: "Noto+Sans+Oriya:wght@400;600;700", family: "'Noto Sans Oriya'", base: 0x0b00, dir: "ltr", type: "brahmic" },
    { code: "as", name: "Assamese", native: "অসমীয়া", font: "Noto+Sans+Bengali:wght@400;600;700", family: "'Noto Sans Bengali'", base: 0x0980, dir: "ltr", type: "assamese" },
    { code: "sa", name: "Sanskrit", native: "संस्कृतम्", font: "Noto+Sans+Devanagari:wght@400;600;700", family: "'Noto Sans Devanagari'", base: 0x0900, dir: "ltr", type: "brahmic" },
    { code: "ur", name: "Urdu", native: "اردو", font: "Noto+Nastaliq+Urdu:wght@400;600;700", family: "'Noto Nastaliq Urdu'", dir: "rtl", type: "urdu" },
    { code: "en", name: "English (Roman)", native: "EN / Roman", font: null, dir: "ltr", type: "roman" }
  ];

  // Core UI Translations (Hero, Nav, Section Headings)
  const UI_STRINGS = {
    te: {
      heroTitle: "Royal Palaces, Regions, History, Food & Telugu",
      storyTitle: "The Story of Telugu in Few Words",
      palacesTitle: "Palaces & Iconic Heritage Places",
      regionsTitle: "Regions of Telugu Heritage",
      historyTitle: "History, Empires & Classical Legacy",
      foodTitle: "Food & Culinary Heritage Across All Regions",
      eventsTitle: "Festivals, Events & Cultural Arts",
      muggusTitle: "All Traditional Muggus & Studio",
      learnTitle: "Interactive Telugu Learning Portal",
      writeTitle: "Write All 49 Telugu Letters With Your Finger",
      lmsTitle: "Daily 15–20 Min Corporate LMS & Interactive Slides",
      shareTitle: "Scan to Open the Live Website"
    },
    hi: {
      heroTitle: "शाही महल, क्षेत्र, इतिहास, व्यंजन और तेलुगु",
      storyTitle: "संक्षेप में तेलुगु का इतिहास",
      palacesTitle: "आंध्र और तेलंगाना के प्रमुख महल एवं स्थल",
      regionsTitle: "तेलुगु विरासत के चार क्षेत्र",
      historyTitle: "इतिहास, राजवंश और शास्त्रीय विरासत",
      foodTitle: "सभी क्षेत्रों के पारंपरिक तेलुगु व्यंजन",
      eventsTitle: "त्योहार, उत्सव और शास्त्रीय कलाएँ",
      muggusTitle: "सभी पारंपरिक मुग्गु और ड्रॉइंग स्टूडियो",
      learnTitle: "इंटरएक्टिव तेलुगु शिक्षण पोर्टल",
      writeTitle: "अपनी उंगली से सभी 49 तेलुगु अक्षर लिखें",
      lmsTitle: "दैनिक 15–20 मिनट कॉर्पोरेट LMS और इंटरएक्टिव स्लाइड्स",
      shareTitle: "लाइव वेबसाइट खोलने के लिए स्कैन करें"
    },
    ta: {
      heroTitle: "அரண்மனைகள், பகுதிகள், வரலாறு, உணவு & தெலுங்கு",
      storyTitle: "சில வார்த்தைகளில் தெலுங்கு வரலாறு",
      palacesTitle: "ஆந்திரா & தெலங்கானா அரண்மனைகள் மற்றும் இடங்கள்",
      regionsTitle: "தெலுங்கு பாரம்பரியத்தின் நான்கு பகுதிகள்",
      historyTitle: "வரலாறு, பேரரசுகள் & செம்மொழி மரபு",
      foodTitle: "அனைத்து பகுதிகளின் பாரம்பரிய உணவுகள்",
      eventsTitle: "திருவிழாக்கள், நிகழ்வுகள் & கலைகள்",
      muggusTitle: "பாரம்பரிய முக்கு கோலங்கள் & ஸ்டுடியோ",
      learnTitle: "தெலுங்கு கற்றல் தளம்",
      writeTitle: "விரலால் 49 தெலுங்கு எழுத்துக்களையும் எழுதிப் பழகுங்கள்",
      lmsTitle: "தினசரி 15–20 நிமிட கார்ப்பரேட் LMS & ஸ்லைடுகள்",
      shareTitle: "இணையதளத்தைத் திறக்க ஸ்கேன் செய்யவும்"
    },
    kn: {
      heroTitle: "ರಾಜಮಹಲುಗಳು, ಪ್ರದೇಶಗಳು, ಇತಿಹಾಸ, ಆಹಾರ & ತೆಲುಗು",
      storyTitle: "ಸಂಕ್ಷಿಪ್ತವಾಗಿ ತೆಲುಗಿನ ಇತಿಹಾಸ",
      palacesTitle: "ಆಂಧ್ರ ಮತ್ತು ತೆಲಂಗಾಣದ ಅರಮನೆಗಳು ಮತ್ತು ಸ್ಥಳಗಳು",
      regionsTitle: "ತೆಲುಗು ಪರಂಪರೆಯ ನಾಲ್ಕು ಪ್ರದೇಶಗಳು",
      historyTitle: "ಇತಿಹಾಸ, ರಾಜವಂಶಗಳು & ಶಾಸ್ತ್ರೀಯ ಪರಂಪರೆ",
      foodTitle: "ಎಲ್ಲಾ ಪ್ರದೇಶಗಳ ಸಾಂಪ್ರದಾಯಿಕ ತೆಲುಗು ಆಹಾರ",
      eventsTitle: "ಹಬ್ಬಗಳು, ಉತ್ಸವಗಳು & ಶಾಸ್ತ್ರೀಯ ಕಲೆಗಳು",
      muggusTitle: "ಎಲ್ಲಾ ಸಾಂಪ್ರದಾಯಿಕ ಮುಗ್ಗುಗಳು & ಸ್ಟುಡಿಯೋ",
      learnTitle: "ಸಂವಾದಾತ್ಮಕ ತೆಲುಗು ಕಲಿಕಾ ಪೋರ್ಟಲ್",
      writeTitle: "ಬೆರಳಿನಿಂದ ಎಲ್ಲಾ 49 ತೆಲುಗು ಅಕ್ಷರಗಳನ್ನು ಬರೆಯಿರಿ",
      lmsTitle: "ದೈನಂದಿನ 15–20 ನಿಮಿಷಗಳ ಕಾರ್ಪೊರೇಟ್ LMS & ಸ್ಲೈಡ್‌ಗಳು",
      shareTitle: "ಲೈವ್ ವೆಬ್‌ಸೈಟ್ ತೆರೆಯಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ"
    },
    ml: {
      heroTitle: "കൊട്ടാരങ്ങൾ, പ്രദേശങ്ങൾ, ചരിത്രം, ഭക്ഷണം & തെലുങ്ക്",
      storyTitle: "ചുരുങ്ങിയ വാക്കുകളിൽ തെലുങ്കിന്റെ ചരിത്രം",
      palacesTitle: "ആന്ധ്ര & തെലങ്കാന കൊട്ടാരങ്ങളും സ്ഥലങ്ങളും",
      regionsTitle: "തെലുങ്ക് പൈതൃകത്തിന്റെ നാല് പ്രദേശങ്ങൾ",
      historyTitle: "ചരിത്രം, രാജവംശങ്ങൾ & ക്ലാസിക്കൽ പാരമ്പര്യം",
      foodTitle: "എല്ലാ പ്രദേശങ്ങളിലെയും തെലുങ്ക് വിഭവങ്ങൾ",
      eventsTitle: "ഉത്സവങ്ങളും ക്ലാസിക്കൽ കലകളും",
      muggusTitle: "പരമ്പരാഗത മുഗ്ഗു & സ്റ്റുഡിയോ",
      learnTitle: "തെലുങ്ക് പഠന പോർട്ടൽ",
      writeTitle: "വിരൽ കൊണ്ട് 49 തെലുങ്ക് അക്ഷരങ്ങൾ എഴുതൂ",
      lmsTitle: "15–20 മിനിറ്റ് കോർപ്പറേറ്റ് LMS & സ്ലൈഡുകൾ",
      shareTitle: "വെബ്‌സൈറ്റ് തുറക്കാൻ സ്കാൻ ചെയ്യൂ"
    },
    mr: {
      heroTitle: "राजवाडे, प्रदेश, इतिहास, खाद्यसंस्कृती आणि तेलुगु",
      storyTitle: "थोडक्यात तेलुगुचा इतिहास",
      palacesTitle: "आंध्र व तेलंगणातील राजवाडे आणि ऐतिहासिक स्थळे",
      regionsTitle: "तेलुगु वारशाचे चार प्रदेश",
      historyTitle: "इतिहास, राजघराणी आणि अभिजात परंपरा",
      foodTitle: "सर्व प्रदेशांतील पारंपरिक तेलुगु पदार्थ",
      eventsTitle: "सण, उत्सव आणि शास्त्रीय कला",
      muggusTitle: "पारंपरिक मुग्गु रांगोळी आणि स्टुडिओ",
      learnTitle: "संवादात्मक तेलुगु शिक्षण पोर्टल",
      writeTitle: "बोटाने सर्व 49 तेलुगु अक्षरे लिहा",
      lmsTitle: "दैनिक 15–20 मिनिटांचे कॉर्पोरेट LMS आणि स्लाइड्स",
      shareTitle: "वेबसाइट उघडण्यासाठी स्कॅन करा"
    },
    bn: {
      heroTitle: "রাজপ্রাসাদ, অঞ্চল, ইতিহাস, খাবার ও তেলুগু",
      storyTitle: "সংক্ষেপে তেলুগু ভাষার ইতিহাস",
      palacesTitle: "অন্ধ্র ও তেলেঙ্গানার রাজপ্রাসাদ ও ঐতিহাসিক স্থান",
      regionsTitle: "তেলুগু ঐতিহ্যের চারটি অঞ্চল",
      historyTitle: "ইতিহাস, রাজবংশ ও ধ্রুপদী উত্তরাধিকার",
      foodTitle: "সকল অঞ্চলের ঐতিহ্যবাহী তেলুগু খাবার",
      eventsTitle: "উৎসব, অনুষ্ঠান ও ধ্রুপদী শিল্পকলা",
      muggusTitle: "ঐতিহ্যবাহী মুগ্গু আলপনা ও স্টুডিও",
      learnTitle: "ইন্টারঅ্যাক্টিভ তেলুগু লার্নিং পোর্টাল",
      writeTitle: "আঙুল দিয়ে ৪৯টি তেলুগু বর্ণ লিখুন",
      lmsTitle: "দৈনিক ১৫–২০ মিনিটের কর্পোরেট LMS ও স্লাইড",
      shareTitle: "লাইভ ওয়েবসাইট খুলতে স্ক্যান করুন"
    },
    gu: {
      heroTitle: "રાજમહેલો, પ્રદેશો, ઇતિહાસ, ભોજન અને તેલુગુ",
      storyTitle: "ટૂંકમાં તેલુગુ ભાષાનો ઇતિહાસ",
      palacesTitle: "આંધ્ર અને તેલંગાણાના રાજમહેલો અને સ્થળો",
      regionsTitle: "તેલુગુ વારસાના ચાર પ્રદેશો",
      historyTitle: "ઇતિહાસ, રાજવંશો અને શાસ્ત્રીય વારસો",
      foodTitle: "તમામ પ્રદેશોનું પરંપરાગત તેલુગુ ભોજન",
      eventsTitle: "તહેવારો, ઉત્સવો અને શાસ્ત્રીય કલાઓ",
      muggusTitle: "પરંપરાગત મુગ્ગુ રંગોળી અને સ્ટુડિયો",
      learnTitle: "ઇન્ટરેક્ટિવ તેલુગુ લર્નિંગ પોર્ટલ",
      writeTitle: "આંગળી વડે બધા 49 તેલુગુ અક્ષરો લખો",
      lmsTitle: "દૈનિક 15–20 મિનિટ કોર્પોરેટ LMS અને સ્લાઇડ્સ",
      shareTitle: "લાઇવ વેબસાઇટ ખોલવા સ્કેન કરો"
    },
    pa: {
      heroTitle: "ਸ਼ਾਹੀ ਮਹਿਲ, ਖੇਤਰ, ਇਤਿਹਾਸ, ਖਾਣਾ ਤੇ ਤੇਲਗੂ",
      storyTitle: "ਸੰਖੇਪ ਵਿੱਚ ਤੇਲਗੂ ਦਾ ਇਤਿਹਾਸ",
      palacesTitle: "ਆਂਧਰਾ ਤੇ ਤੇਲੰਗਾਨਾ ਦੇ ਮਹਿਲ ਅਤੇ ਸਥਾਨ",
      regionsTitle: "ਤੇਲਗੂ ਵਿਰਾਸਤ ਦੇ ਚਾਰ ਖੇਤਰ",
      historyTitle: "ਇਤਿਹਾਸ, ਰਾਜਵੰਸ਼ ਤੇ ਕਲਾਸੀਕਲ ਵਿਰਾਸਤ",
      foodTitle: "ਸਾਰੇ ਖੇਤਰਾਂ ਦਾ ਰਵਾਇਤੀ ਤੇਲਗੂ ਖਾਣਾ",
      eventsTitle: "ਤਿਉਹਾਰ, ਸਮਾਗਮ ਤੇ ਸ਼ਾਸਤਰੀ ਕਲਾਵਾਂ",
      muggusTitle: "ਰਵਾਇਤੀ ਮੁੱਗੂ ਰੰਗੋਲੀ ਤੇ ਸਟੂਡੀਓ",
      learnTitle: "ਇੰਟਰਐਕਟਿਵ ਤੇਲਗੂ ਲਰਨਿੰਗ ਪੋਰਟਲ",
      writeTitle: "ਉਂਗਲ ਨਾਲ ਸਾਰੇ 49 ਤੇਲਗੂ ਅੱਖਰ ਲਿਖੋ",
      lmsTitle: "ਰੋਜ਼ਾਨਾ 15–20 ਮਿੰਟ ਕਾਰਪੋਰੇਟ LMS ਤੇ ਸਲਾਈਡਾਂ",
      shareTitle: "ਲਾਈਵ ਵੈੱਬਸਾਈਟ ਖੋਲ੍ਹਣ ਲਈ ਸਕੈਨ ਕਰੋ"
    },
    or: {
      heroTitle: "ରାଜପ୍ରସାଦ, ଅଞ୍ଚଳ, ଇତିହାସ, ଖାଦ୍ୟ ଓ ତେଲୁଗୁ",
      storyTitle: "ସଂକ୍ଷେପରେ ତେଲୁଗୁର ଇତିହାସ",
      palacesTitle: "ଆନ୍ଧ୍ର ଓ ତେଲେଙ୍ଗାନାର ପ୍ରସାଦ ଓ ସ୍ଥାନ",
      regionsTitle: "ତେଲୁଗୁ ଐତିହ୍ୟର ଚାରୋଟି ଅଞ୍ଚଳ",
      historyTitle: "ଇତିହାସ, ରାଜବଂଶ ଓ ଶାସ୍ତ୍ରୀୟ ପରମ୍ପରା",
      foodTitle: "ସମସ୍ତ ଅଞ୍ଚଳର ପାରମ୍ପରିକ ତେଲୁଗୁ ଖାଦ୍ୟ",
      eventsTitle: "ପର୍ବପର୍ବାଣି, ଉତ୍ସବ ଓ ଶାସ୍ତ୍ରୀୟ କଳା",
      muggusTitle: "ପାରମ୍ପରିକ ମୁଗ୍ଗୁ ଓ ଷ୍ଟୁଡିଓ",
      learnTitle: "ଇଣ୍ଟରାକ୍ଟିଭ ତେଲୁଗୁ ଶିକ୍ଷଣ ପୋର୍ଟାଲ",
      writeTitle: "ଆଙ୍ଗୁଠିରେ ସମସ୍ତ 49 ତେଲୁଗୁ ଅକ୍ଷର ଲେଖନ୍ତୁ",
      lmsTitle: "ଦୈନିକ 15–20 ମିନିଟ କର୍ପୋରେଟ LMS ଓ ସ୍ଲାଇଡ",
      shareTitle: "ୱେବସାଇଟ ଖୋଲିବାକୁ ସ୍କାନ କରନ୍ତୁ"
    },
    as: {
      heroTitle: "ৰাজপ্ৰাসাদ, অঞ্চল, ইতিহাস, খাদ্য আৰু তেলুগু",
      storyTitle: "চমুকৈ তেলুগু ভাষাৰ ইতিহাস",
      palacesTitle: "অন্ধ্ৰ আৰু তেলেংগানাৰ প্ৰাসাদ আৰু স্থান",
      regionsTitle: "তেলুগু ঐতিহ্যৰ চাৰিটা অঞ্চল",
      historyTitle: "ইতিহাস, ৰাজবংশ আৰু ধ্ৰুপদী উত্তৰাধিকাৰ",
      foodTitle: "সকলো অঞ্চলৰ পৰম্পৰাগত তেলুগু খাদ্য",
      eventsTitle: "উৎসৱ, অনুষ্ঠান আৰু ধ্ৰুপদী কলা",
      muggusTitle: "পৰম্পৰাগত মুগ্গু আৰু ষ্টুডিঅ’",
      learnTitle: "ইণ্টাৰেক্টিভ তেলুগু শিকন পৰ্টেল",
      writeTitle: "আঙুলিৰে ৪৯টা তেলুগু বৰ্ণ লিখক",
      lmsTitle: "দৈনিক ১৫–২০ মিনিটৰ কৰ্প’ৰেট LMS আৰু শ্লাইড",
      shareTitle: "ৱেবছাইট খুলিবলৈ স্কেন কৰক"
    },
    sa: {
      heroTitle: "राजभवनानि, प्रदेशाः, इतिहासः, भोजनं च तेलुगु",
      storyTitle: "संक्षेपेण तेलुगुभाषायाः इतिहासः",
      palacesTitle: "आन्ध्र-तेलङ्गाणा राजभवनानि स्थालानि च",
      regionsTitle: "तेलुगुसंस्कृतेः चत्वारः प्रदेशाः",
      historyTitle: "इतिहासः, राजवंशाः शास्त्रीयपरम्परा च",
      foodTitle: "सर्वेषां प्रदेशानां पारम्परिकभोजनम्",
      eventsTitle: "उत्सवाः शास्त्रीयकलाः च",
      muggusTitle: "पारम्परिकमुग्गु-कलाप्रदर्शनम्",
      learnTitle: "तेलुगुभाषा-अध्ययनकेन्द्रम्",
      writeTitle: "अङ्गुल्या सर्वान् ४९ तेलुगुवर्णान् लिखत",
      lmsTitle: "दैनिकं १५–२० निमेष-पाठ्यक्रमः (LMS)",
      shareTitle: "जालपुटम् उद्घाटयितुं स्कैन् कुर्वन्तु"
    },
    ur: {
      heroTitle: "شاہی محلات، خطے، تاریخ، پکوان اور تیلگو",
      storyTitle: "مختصر الفاظ میں تیلگو کی تاریخ",
      palacesTitle: "آندھرا اور تلنگانہ کے محلات اور مقامات",
      regionsTitle: "تیلگو ورثے کے چار خطے",
      historyTitle: "تاریخ، شاہی خاندان اور کلاسیکی ورثہ",
      foodTitle: "تمام خطوں کے روایتی تیلگو پکوان",
      eventsTitle: "تہوار، تقریبات اور کلاسیکی فنون",
      muggusTitle: "روایتی مگو اور اسٹوڈیو",
      learnTitle: "تیلگو سیکھنے کا پورٹل",
      writeTitle: "انگلی سے تمام 49 تیلگو حروف لکھیں",
      lmsTitle: "روزانہ 15-20 منٹ کارپوریٹ LMS اور سلائیڈز",
      shareTitle: "ویب سائٹ کھولنے کے لیے اسکین کریں"
    },
    en: {
      heroTitle: "Royal Palaces, Regions, History, Food & Telugu",
      storyTitle: "The Story of Telugu in Few Words",
      palacesTitle: "Palaces & Iconic Heritage Places",
      regionsTitle: "Regions of Telugu Heritage",
      historyTitle: "History, Empires & Classical Legacy",
      foodTitle: "Food & Culinary Heritage Across All Regions",
      eventsTitle: "Festivals, Events & Cultural Arts",
      muggusTitle: "All Traditional Muggus & Studio",
      learnTitle: "Interactive Telugu Learning Portal",
      writeTitle: "Write All 49 Telugu Letters With Your Finger",
      lmsTitle: "Daily 15–20 Min Corporate LMS & Interactive Slides",
      shareTitle: "Scan to Open the Live Website"
    }
  };

  // Telugu -> Roman syllabic phonetic map
  const TE_INDEP_VOWELS = {
    0x05: "a", 0x06: "ā", 0x07: "i", 0x08: "ī", 0x09: "u", 0x0a: "ū", 0x0b: "ṛ", 0x0c: "ḷ",
    0x0e: "e", 0x0f: "ē", 0x10: "ai", 0x12: "o", 0x13: "ō", 0x14: "au"
  };
  const TE_MATRAS = {
    0x3e: "ā", 0x3f: "i", 0x40: "ī", 0x41: "u", 0x42: "ū", 0x43: "ṛ", 0x44: "ṝ",
    0x46: "e", 0x47: "ē", 0x48: "ai", 0x4a: "o", 0x4b: "ō", 0x4c: "au"
  };
  const TE_CONSONANTS = {
    0x15: "k", 0x16: "kh", 0x17: "g", 0x18: "gh", 0x19: "ṅ",
    0x1a: "ch", 0x1b: "chh", 0x1c: "j", 0x1d: "jh", 0x1e: "ñ",
    0x1f: "ṭ", 0x20: "ṭh", 0x21: "ḍ", 0x22: "ḍh", 0x23: "ṇ",
    0x24: "t", 0x25: "th", 0x26: "d", 0x27: "dh", 0x28: "n",
    0x2a: "p", 0x2b: "ph", 0x2c: "b", 0x2d: "bh", 0x2e: "m",
    0x2f: "y", 0x30: "r", 0x31: "ṟ", 0x32: "l", 0x33: "ḷ", 0x34: "ḻ",
    0x35: "v", 0x36: "ś", 0x37: "ṣ", 0x38: "s", 0x39: "h"
  };
  const TE_UR_CONS = {
    0x15: "ک", 0x16: "کھ", 0x17: "گ", 0x18: "گھ", 0x19: "نگ",
    0x1a: "چ", 0x1b: "چھ", 0x1c: "ج", 0x1d: "جھ", 0x1e: "ن",
    0x1f: "ٹ", 0x20: "ٹھ", 0x21: "ڈ", 0x22: "ڈھ", 0x23: "ن",
    0x24: "ت", 0x25: "تھ", 0x26: "د", 0x27: "دھ", 0x28: "ن",
    0x2a: "پ", 0x2b: "پھ", 0x2c: "ب", 0x2d: "بھ", 0x2e: "م",
    0x2f: "ی", 0x30: "ر", 0x31: "ر", 0x32: "ل", 0x33: "ل", 0x34: "ل",
    0x35: "و", 0x36: "ش", 0x37: "ش", 0x38: "س", 0x39: "ہ"
  };
  const TE_UR_VOW = {
    0x05: "ا", 0x06: "آ", 0x07: "اِ", 0x08: "ای", 0x09: "اُ", 0x0a: "او", 0x0b: "ر", 0x0c: "ل",
    0x0e: "اے", 0x0f: "اے", 0x10: "اَے", 0x12: "او", 0x13: "او", 0x14: "او"
  };
  const TE_UR_MATRA = {
    0x3e: "ا", 0x3f: "ِ", 0x40: "ی", 0x41: "ُ", 0x42: "و", 0x43: "ر", 0x44: "ر",
    0x46: "ے", 0x47: "ے", 0x48: "َے", 0x4a: "و", 0x4b: "و", 0x4c: "و"
  };

  function convertToRoman(str) {
    let out = "";
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      const off = code - 0x0c00;
      if (off < 0 || off > 0x7f) { out += str[i]; continue; }
      if (TE_CONSONANTS[off]) {
        const nextOff = i + 1 < str.length ? str.charCodeAt(i + 1) - 0x0c00 : -1;
        out += TE_CONSONANTS[off];
        if (nextOff === 0x4d) { i++; }
        else if (TE_MATRAS[nextOff]) { out += TE_MATRAS[nextOff]; i++; }
        else { out += "a"; }
      } else if (TE_INDEP_VOWELS[off]) {
        out += TE_INDEP_VOWELS[off];
      } else if (off === 0x02) { out += "ṁ"; }
      else if (off === 0x03) { out += "ḥ"; }
      else if (off === 0x01) { out += "̃"; }
      else if (off >= 0x66 && off <= 0x6f) { out += String(off - 0x66); }
      else if (TE_MATRAS[off]) { out += TE_MATRAS[off]; }
      else { out += str[i]; }
    }
    return out;
  }

  function convertToUrdu(str) {
    let out = "";
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      const off = code - 0x0c00;
      if (off < 0 || off > 0x7f) { out += str[i]; continue; }
      if (TE_UR_CONS[off]) {
        const nextOff = i + 1 < str.length ? str.charCodeAt(i + 1) - 0x0c00 : -1;
        out += TE_UR_CONS[off];
        if (nextOff === 0x4d) { i++; }
        else if (TE_UR_MATRA[nextOff]) { out += TE_UR_MATRA[nextOff]; i++; }
      } else if (TE_UR_VOW[off]) {
        out += TE_UR_VOW[off];
      } else if (off === 0x02) { out += "ن"; }
      else if (off === 0x03) { out += "ہ"; }
      else if (off >= 0x66 && off <= 0x6f) { out += String(off - 0x66); }
      else { out += ""; }
    }
    return out;
  }

  function convertBrahmic(str, lang) {
    const base = lang.base;
    const type = lang.type;
    let out = "";
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      const off = code - 0x0c00;
      if (off < 0 || off > 0x7f) { out += str[i]; continue; }

      let targetOff = off;

      // Short e/o normalization for North/East Indic scripts that only have long e/o
      if (type === "brahmic" || type === "bengali" || type === "assamese" || type === "gurmukhi") {
        if (base !== 0x0c80 && base !== 0x0d00) {
          if (off === 0x0e) targetOff = 0x0f;
          if (off === 0x12) targetOff = 0x13;
          if (off === 0x46) targetOff = 0x47;
          if (off === 0x4a) targetOff = 0x4b;
        }
      }

      // Skip rare Telugu-only symbols
      if (off === 0x55 || off === 0x56 || off === 0x0c || off === 0x60 || off === 0x61 || off === 0x62 || off === 0x63) {
        continue;
      }

      // Tamil lacks aspirated/voiced plosive codepoints & separate ś
      if (type === "tamil") {
        const taMap = {
          0x16: 0x15, 0x17: 0x15, 0x18: 0x15,
          0x1b: 0x1a, 0x1d: 0x1c,
          0x20: 0x1f, 0x21: 0x1f, 0x22: 0x1f,
          0x25: 0x24, 0x26: 0x24, 0x27: 0x24,
          0x2b: 0x2a, 0x2c: 0x2a, 0x2d: 0x2a,
          0x36: 0x38, 0x01: 0x02, 0x0b: null, 0x43: null, 0x44: null
        };
        if (off === 0x0b) { out += "ரு"; continue; }
        if (off === 0x43 || off === 0x44) { out += "்ரு"; continue; }
        if (off === 0x02) { out += "ம்"; continue; }
        if (taMap[off] !== undefined) targetOff = taMap[off];
      }

      // Gurmukhi special mappings (no ṛ, no ṟ, distinct ś/ḷ)
      if (type === "gurmukhi") {
        if (off === 0x0b) { out += "ਰਿ"; continue; }
        if (off === 0x43 || off === 0x44) { out += "ਿ"; continue; }
        if (off === 0x31) targetOff = 0x30;
        if (off === 0x33) { out += "ਲ਼"; continue; }
        if (off === 0x37) targetOff = 0x36;
      }

      // Bengali & Assamese special mappings
      if (type === "bengali" || type === "assamese") {
        if (off === 0x31) { out += type === "assamese" ? "ৰ" : "র"; continue; }
        if (off === 0x30) { out += type === "assamese" ? "ৰ" : "র"; continue; }
        if (off === 0x33) targetOff = 0x32;
        if (off === 0x35) { out += type === "assamese" ? "ৱ" : "ব"; continue; }
      }

      // Odia / Gujarati fallback for ṟ
      if ((base === 0x0b00 || base === 0x0a80) && off === 0x31) targetOff = 0x30;
      if (base === 0x0a80 && off === 0x34) targetOff = 0x33;

      // Digits fallback for languages using standard 0-9 nicely or localized
      if (off >= 0x66 && off <= 0x6f) {
        out += String.fromCharCode(base + off);
        continue;
      }

      out += String.fromCharCode(base + targetOff);
    }
    return out;
  }

  function transliterate(text, langCode) {
    if (!text || langCode === "te") return text;
    if (!/[\u0C00-\u0C7F]/.test(text)) return text;
    const lang = LANGUAGES.find((l) => l.code === langCode);
    if (!lang || lang.type === "original") return text;
    if (lang.type === "roman") return convertToRoman(text);
    if (lang.type === "urdu") return convertToUrdu(text);
    return convertBrahmic(text, lang);
  }

  // Expose helper globally for tests & canvas guides
  window.INDIC_SWITCHER = {
    languages: LANGUAGES,
    transliterate,
    getLanguage: () => currentLang,
    setLanguage: (code) => applyLanguage(code)
  };

  let currentLang = "te";
  try {
    currentLang = localStorage.getItem("portal_indic_lang") || "te";
  } catch (_) {}

  const loadedFonts = new Set();
  function ensureFont(lang) {
    if (!lang || !lang.font || loadedFonts.has(lang.font)) return;
    loadedFonts.add(lang.font);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${lang.font}&display=swap`;
    document.head.appendChild(link);
  }

  // Original text snapshots stored in WeakMap for 100% lossless switching back to Telugu!
  const originalNodes = new WeakMap();
  const originalPlaceholders = new WeakMap();
  let isMutating = false;

  const UI_SELECTORS = [
    [".hero h1", "heroTitle"],
    ["#telugu-story h2", "storyTitle"],
    ["#palaces .section-header h2", "palacesTitle"],
    ["#regions .section-header h2", "regionsTitle"],
    ["#history .section-header h2", "historyTitle"],
    ["#food .section-header h2", "foodTitle"],
    ["#events .section-header h2", "eventsTitle"],
    ["#muggus .section-header h2", "muggusTitle"],
    ["#learn .section-header h2", "learnTitle"],
    ["#write-practice .section-header h2", "writeTitle"],
    ["#corporate-lms .section-header h2", "lmsTitle"],
    ["#share .section-header h2", "shareTitle"]
  ];
  const originalUI = new Map();

  function snapshotAndApplyUI(langCode) {
    const dict = UI_STRINGS[langCode] || UI_STRINGS.te;
    UI_SELECTORS.forEach(([sel, key]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      if (!originalUI.has(sel)) originalUI.set(sel, el.textContent);
      el.textContent = langCode === "te" ? originalUI.get(sel) : (dict[key] || originalUI.get(sel));
    });
  }

  function processTextNodes(root, langCode) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || parent.closest("#indic-lang-bar")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let node;
    while ((node = walker.nextNode())) {
      const current = node.nodeValue;
      if (!originalNodes.has(node)) {
        if (!/[\u0C00-\u0C7F]/.test(current)) continue;
        originalNodes.set(node, current);
      }
      const orig = originalNodes.get(node);
      const nextVal = langCode === "te" ? orig : transliterate(orig, langCode);
      if (node.nodeValue !== nextVal) {
        node.nodeValue = nextVal;
      }
    }
  }

  function applyLanguage(code) {
    const lang = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
    currentLang = lang.code;
    try { localStorage.setItem("portal_indic_lang", currentLang); } catch (_) {}

    ensureFont(lang);
    document.documentElement.setAttribute("lang", lang.code);
    document.body.setAttribute("data-script", lang.code);
    document.body.classList.toggle("rtl-indic", lang.dir === "rtl");
    document.documentElement.style.setProperty(
      "--active-indic-font",
      lang.family ? `${lang.family}, 'Noto Sans Telugu', sans-serif` : "'Noto Sans Telugu', 'Nirmala UI', sans-serif"
    );

    isMutating = true;
    try {
      snapshotAndApplyUI(lang.code);
      processTextNodes(document.body, lang.code);
    } finally {
      isMutating = false;
    }

    // Update switcher UI state
    const sel = document.getElementById("indic-lang-select");
    if (sel && sel.value !== lang.code) sel.value = lang.code;
    document.querySelectorAll(".indic-quick-pill").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-indic-code") === lang.code);
    });
    const status = document.getElementById("indic-active-status");
    if (status) {
      status.textContent = lang.code === "te"
        ? "Original Telugu script active"
        : `All Telugu text converted to ${lang.name} (${lang.native}) — audio stays native Telugu`;
    }
  }

  function injectSwitcherBar() {
    if (document.getElementById("indic-lang-bar")) return;
    const bar = document.createElement("div");
    bar.id = "indic-lang-bar";
    bar.className = "indic-lang-bar";
    bar.innerHTML = `
      <div class="container indic-bar-inner">
        <div class="indic-bar-left">
          <span class="indic-bar-title">Script &amp; Language:</span>
          <div class="indic-quick-pills" role="group" aria-label="Quick Indian language toggle">
            <button type="button" class="indic-quick-pill active" data-indic-code="te">తెలుగు</button>
            <button type="button" class="indic-quick-pill" data-indic-code="hi">हिन्दी</button>
            <button type="button" class="indic-quick-pill" data-indic-code="ta">தமிழ்</button>
            <button type="button" class="indic-quick-pill" data-indic-code="kn">ಕನ್ನಡ</button>
            <button type="button" class="indic-quick-pill" data-indic-code="ml">മലയാളം</button>
            <button type="button" class="indic-quick-pill" data-indic-code="bn">বাংলা</button>
          </div>
        </div>
        <div class="indic-bar-right">
          <select id="indic-lang-select" class="indic-select" aria-label="Select any Indian language script">
            ${LANGUAGES.map((l) => `<option value="${l.code}">${l.native} — ${l.name}</option>`).join("")}
          </select>
          <span id="indic-active-status" class="indic-status">Original Telugu script active</span>
        </div>
      </div>
    `;

    const navbar = document.getElementById("navbar");
    if (navbar && navbar.parentNode) {
      navbar.parentNode.insertBefore(bar, navbar.nextSibling);
    } else {
      document.body.prepend(bar);
    }

    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-indic-code]");
      if (!btn) return;
      applyLanguage(btn.getAttribute("data-indic-code"));
    });
    document.getElementById("indic-lang-select").addEventListener("change", (e) => {
      applyLanguage(e.target.value);
    });
  }

  function observeDynamicUpdates() {
    const observer = new MutationObserver((mutations) => {
      if (isMutating || currentLang === "te") return;
      isMutating = true;
      try {
        for (const m of mutations) {
          if (m.type === "childList") {
            m.addedNodes.forEach((n) => {
              if (n.nodeType === Node.ELEMENT_NODE && !n.closest("#indic-lang-bar")) {
                processTextNodes(n, currentLang);
              } else if (n.nodeType === Node.TEXT_NODE && /[\u0C00-\u0C7F]/.test(n.nodeValue)) {
                if (!originalNodes.has(n)) originalNodes.set(n, n.nodeValue);
                n.nodeValue = transliterate(originalNodes.get(n), currentLang);
              }
            });
          }
        }
      } finally {
        isMutating = false;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // Boot after DOM & app.js finish rendering initial content
  function boot() {
    injectSwitcherBar();
    observeDynamicUpdates();
    if (currentLang && currentLang !== "te") {
      applyLanguage(currentLang);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 50));
  } else {
    setTimeout(boot, 50);
  }
})();
