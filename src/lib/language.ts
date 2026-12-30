export type Language='en'|'hi'|'te';
const en={
  screen:'Live-data screening',intelligence:'Live farm intelligence',claim:'Check a crop claim.',farm:'Know your farm conditions.',
  claimIntro:'Choose a district and weather event. Check real environmental evidence against research rules.',
  farmIntro:'See recent rainfall, temperature, soil moisture and satellite vegetation for a selected district.',
  location:'Choose your location',reference:'District reference point, not a registered farm boundary.',district:'District',event:'What happened?',
  drought:'Drought',flood:'Flood',heatwave:'Heatwave',cyclone:'Cyclone',privacy:'No identity or bank information required.',
  checking:'Checking sources…',refresh:'Refresh readings',runClaim:'Check claim',runFarm:'Get farm conditions',
  scanning:'Reading the field…',scanInfo:'Checking provider dates, readings and satellite quality.',failure:'Could not complete the check',
  noDecision:'No decision has been made.',available:'Available',unavailable:'Unavailable',rainfall_mm:'Rainfall',temp_c:'Temperature',soil_moisture:'Soil moisture',ndvi:'Crop greenness',
  matched:'Rules matched',more:'More evidence needed',notMet:'Rules not met',met:'Prototype rules met',screenResult:'Screening result',
  disclaimer:'Research prototype. This is district-level screening, not insurance approval or an actual payout.',
  receipt:'Evidence receipt',download:'Download receipt',rule:'Rule matched',noRule:'Rule not matched',missing:'Missing input',details:'Reading details'
};
type Words=typeof en;
const hi:Words={
  screen:'वास्तविक डेटा की जाँच',intelligence:'खेती की वर्तमान स्थिति',claim:'फसल बीमा दावे की जाँच करें।',farm:'अपनी खेती की स्थिति जानें।',
  claimIntro:'ज़िला और मौसम की घटना चुनें। वास्तविक पर्यावरण डेटा पर शोध के नियम लागू होंगे।',
  farmIntro:'चुने गए ज़िले की हाल की बारिश, तापमान, मिट्टी की नमी और उपग्रह से वनस्पति की स्थिति देखें।',
  location:'अपना स्थान चुनें',reference:'ज़िले का संदर्भ स्थल, पंजीकृत खेत की सीमा नहीं।',district:'ज़िला',event:'क्या हुआ?',
  drought:'सूखा',flood:'बाढ़',heatwave:'लू',cyclone:'चक्रवात',privacy:'पहचान या बैंक की जानकारी आवश्यक नहीं है।',
  checking:'डेटा की जाँच हो रही है…',refresh:'डेटा दोबारा देखें',runClaim:'दावे की जाँच करें',runFarm:'खेती की स्थिति देखें',
  scanning:'खेत की स्थिति की जाँच…',scanInfo:'डेटा की तारीख, माप और उपग्रह की गुणवत्ता जाँची जा रही है।',failure:'जाँच पूरी नहीं हो सकी',
  noDecision:'कोई निर्णय नहीं लिया गया है।',available:'उपलब्ध',unavailable:'अनुपलब्ध',rainfall_mm:'वर्षा',temp_c:'तापमान',soil_moisture:'मिट्टी की नमी',ndvi:'फसल की हरियाली',
  matched:'नियम पूरे हुए',more:'और प्रमाण चाहिए',notMet:'नियम पूरे नहीं हुए',met:'शोध के नियम पूरे हुए',screenResult:'जाँच का परिणाम',
  disclaimer:'यह शोध का नमूना है। यह ज़िला-स्तरीय जाँच है, बीमा स्वीकृति या वास्तविक भुगतान नहीं।',
  receipt:'प्रमाण रसीद',download:'रसीद डाउनलोड करें',rule:'नियम पूरा हुआ',noRule:'नियम पूरा नहीं हुआ',missing:'डेटा नहीं मिला',details:'डेटा का विवरण'
};
const te:Words={
  screen:'వాస్తవ డేటాతో పరిశీలన',intelligence:'ప్రస్తుత వ్యవసాయ పరిస్థితులు',claim:'పంట బీమా క్లెయిమ్‌ను పరిశీలించండి.',farm:'మీ ప్రాంత వ్యవసాయ పరిస్థితులను తెలుసుకోండి.',
  claimIntro:'జిల్లా, వాతావరణ ఘటనను ఎంచుకోండి. నిజమైన పర్యావరణ సమాచారాన్ని పరిశోధన నియమాలతో పరిశీలిస్తాం.',
  farmIntro:'ఎంచుకున్న జిల్లాలో ఇటీవలి వర్షపాతం, ఉష్ణోగ్రత, నేల తేమ, ఉపగ్రహ వృక్ష సూచికను చూడండి.',
  location:'మీ ప్రాంతాన్ని ఎంచుకోండి',reference:'జిల్లా సూచన స్థానం మాత్రమే; నమోదైన పొలం సరిహద్దు కాదు.',district:'జిల్లా',event:'ఏం జరిగింది?',
  drought:'కరువు',flood:'వరద',heatwave:'వడగాలులు',cyclone:'తుఫాను',privacy:'వ్యక్తిగత గుర్తింపు లేదా బ్యాంకు సమాచారం అవసరం లేదు.',
  checking:'డేటాను పరిశీలిస్తున్నాం…',refresh:'డేటాను మళ్లీ పొందండి',runClaim:'క్లెయిమ్ పరిశీలించండి',runFarm:'వ్యవసాయ పరిస్థితులు చూడండి',
  scanning:'పొలం పరిస్థితిని పరిశీలిస్తున్నాం…',scanInfo:'డేటా తేదీలు, విలువలు, ఉపగ్రహ నాణ్యతను పరిశీలిస్తున్నాం.',failure:'పరిశీలన పూర్తి కాలేదు',
  noDecision:'ఎలాంటి నిర్ణయం తీసుకోలేదు.',available:'అందుబాటులో ఉంది',unavailable:'అందుబాటులో లేదు',rainfall_mm:'వర్షపాతం',temp_c:'ఉష్ణోగ్రత',soil_moisture:'నేల తేమ',ndvi:'పంట పచ్చదనం',
  matched:'సరిపోయిన నియమాలు',more:'మరింత ఆధారం అవసరం',notMet:'నియమాలు సరిపోలలేదు',met:'పరిశోధన నియమాలు సరిపోయాయి',screenResult:'పరిశీలన ఫలితం',
  disclaimer:'ఇది పరిశోధన నమూనా. జిల్లా స్థాయి పరిశీలన మాత్రమే; బీమా ఆమోదం లేదా నిజమైన చెల్లింపు కాదు.',
  receipt:'ఆధార రసీదు',download:'రసీదును డౌన్‌లోడ్ చేయండి',rule:'నియమం సరిపోయింది',noRule:'నియమం సరిపోలలేదు',missing:'డేటా అందలేదు',details:'డేటా వివరాలు'
};
export const dictionary:Record<Language,Words>={en,hi,te};
