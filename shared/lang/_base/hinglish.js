// Words and rules shared by the Hindi and English (India) packs: English,
// Devanagari and romanised Hinglish, including how the hi-IN recogniser writes
// English words in Devanagari. Space-separated; use "_" inside a phrase.
const list = (s) => s.trim().split(/\s+/).map((w) => w.replace(/_/g, ' '));

const terms = {
  leaf: list(`leaf leaves leafs patta patte patti patto patton pattiya pattiyan pattiyaan pattiyon
    पत्ता पत्ते पत्ती पत्तियाँ पत्तियों पत्तों लीफ लीव्स लीव लीफ्स`),
  plant: list(`plant plants paudha paudhe paudhon paudho pauda podha podhe ped pedh tree trees
    पौधा पौधे पौधों पेड़ पेड़ों प्लांट प्लांट्स प्लान्ट ट्री`),
  food: list(`food khana khaana khane bhojan aahar खाना खाने भोजन आहार खुराक फूड`),
  make: list(`make makes making made prepare prepares produce produces cook cooks cooking create creates
    banate banati banata banaate banaati banaata banaye banane banaane banaya banayi bana banti banta bante banaen
    taiyar tayar taiyaar pakate pakati तैयार पकाते पकाती बनाते बनाती बनाता बनाना बनाने बनाया बनाएं बना बनता बनती बनते मेक`),
  kitchen: list(`kitchen factory rasoi rasoighar रसोई रसोईघर किचन कारखाना`),
  eat: list(`eat eats eating khate khati khata khaate खाते खाती खाता`),
  sun: list(`sun sunlight sunshine sunrays sun_light sun_rays dhoop dhup roshni roshani suraj sooraj surya
    prakash ujala धूप रोशनी रौशनी सूरज सूर्य प्रकाश उजाला सनलाइट सन सन_लाइट सनशाइन`),
  fakeLight: list(`chand chaand chandni moon moonlight moonshine bulb tube tubelight lamp torch bijli electric
    electricity candle mombatti चांद चाँद चांदनी बल्ब ट्यूब ट्यूबलाइट लैंप बिजली टॉर्च मोमबत्ती मून`),
  root: list(`root roots jad jadein jadon jade जड़ जड़ें जड़ों रूट रूट्स`),
  selfTalk: list(`i my we mujhe hum humko hume main mera meri मुझे हम हमें मैं मेरा मेरी`),
  asking: list(`how kaise कैसे`),
  photo: list(`photosynthesis sansleshan sanshleshan संश्लेषण फोटोसिंथेसिस`),
  useless: list(`useless unnecessary bekar bekaar faltu बेकार फालतू`),
  need: list(`need needs needed needing require requires required necessary important must chahiye chaiye chahie
    zaroorat zarurat jarurat jaroorat zaroori zaruri jaruri madad help helps helping
    चाहिए ज़रूरत ज़रूरी आवश्यक आवश्यकता मदद नीड हेल्प`),
  use: list(`use uses used using with take takes taking get gets through from absorb absorbs lete leti leta lekar
    milti milta milke saath istemal sahayata लेते लेती लेता लेकर मिलकर साथ इस्तेमाल यूज़ सहायता`),
  water: list(`water paani pani paanee jal पानी जल वाटर वॉटर`),
  air: list(`air hawa hava haawa carbon_dioxide co2 atmosphere sky aasman aasmaan asman vayu
    हवा वायु एयर आसमान आकाश कार्बन_डाइऑक्साइड वातावरण स्काई`),
  soil: list(`soil mitti mitty matti mud mittee zameen jameen ground मिट्टी मिटटी सॉइल सोइल ज़मीन`),
  vapour: list(`vapour vapor vapours vapors steam bhaap bhap vashp vaashp gas भाप वाष्प वेपर स्टीम गैस`),
  evaporate: list(`evaporate evaporates evaporated evaporating evaporation vaporise vaporize vashpikaran
    पानी_उड़ pani_ud pani_udd paani_ud paani_udd वाष्पीकरण इवैपोरेट इवेपोरेट इवेपोरेशन इवैपोरेशन`),
  become: list(`become becomes became turn turns turned change changes converts convert ban banta banti bante
    bankar badal badalta hokar बन बनता बनती बनते बनकर बदल बदलता बदलकर होकर टर्न`),
  dry: list(`dry dries drying dried sukh sukhta sukhte sukhti sookh sookhta sookhte sukha sukhate
    सूख सूखता सूखते सूखती सूखा सूखें सुखाते ड्राई`),
  cloth: list(`cloth clothes kapda kapde kapdon towel कपड़ा कपड़े कपड़ों`),
  go: list(`go goes going went jata jati jate jaati jaata jaate chali chala chale udd ud udta udti udd_jata fly flies
    mix mixes mil milti milta moves rise rises escapes जाता जाती जाते चली चला चले उड़ उड़ता उड़ती मिल मिलता मिलती`),
  heat: list(`heat hot warm warmth sun sunlight sunshine garmi garam dhoop dhup suraj गर्मी गरम गर्म धूप सूरज हीट सनलाइट सन`),
  wind: list(`wind windy breeze fan hawa hava air pankha pankhe विंड पंखा पंखे हवा एयर`),
  windPhrase: list(`tez_hawa tej_hawa tez_hava tej_hava strong_wind strong_air fast_air fast_wind more_air
    तेज़_हवा तेज़_एयर`),
  fast: list(`fast faster quick quickly quicker soon sooner jaldi jldi tez tej tezi जल्दी तेज़ तेज़ी फास्ट फास्टर`),
  slow: list(`slow slower slowly dheere dhire late der धीरे देर स्लो`),
  cold: list(`cold cool shade shadow thand thandi thanda chhaon chhav chaav chaya chhaya
    ठंड ठंडी ठंडा छाँव छाया शेड कोल्ड`),
  faster: list(`faster fast tez tej तेज़ फास्ट`),
  disappear: list(`disappear disappears disappeared vanish vanishes vanished finished finish destroyed gone
    gayab gayaab khatam khatm गायब खत्म ख़त्म नष्ट`),
  rain: list(`rain rains baarish barish cloud clouds baadal बारिश बादल`),
  friction: list(`friction gharshan gharsan ghisav ghisna ghis ragad
    घर्षण घिसना घिसाव रगड़ फ्रिक्शन`),
  between: list(`between beech bich बीच`),
  surface: list(`surface surfaces satah sataah things cheezon cheezein cheez chijen table floor farsh mez
    सतह सतहें सतहों चीज़ें चीज़ों चीज़ फर्श मेज़ सरफेस फ्लोर टेबल`),
  touch: list(`touch touches touching touched contact rub rubs rubbing rubbed together chhu chu chhoo chhoote chhute
    takra takrati takrate ragadti ragadte ragadne ragadta ghiste ghisti milte milti aapas apas
    छू छूती छूते छूना टकरा टकराती रगड़ती रगड़ता रगड़ते रगड़ने घिसती घिसते मिलती मिलते आपस टच`),
  slide: list(`slide slides sliding move moves moving motion khisak khisakta sarak सरक खिसक स्लाइड`),
  slip: list(`slip slips slipping slippery glide fisal fisalta fisalte fisalti fisalan phisal phisalta phislan
    further farther far door फिसल फिसलता फिसलते फिसलती फिसलन स्लिप स्लिपरी दूर`),
  stop: list(`reduce reduces reduced decrease decreases speed_kam speed_ghata स्पीड_कम गति_कम stop stops stopping stopped resist resists oppose opposes slow slows hold rok rokta rokti rokte rukta
    ruk ruka rukti roke dheema dhima dheere रोक रोकता रोकती रोकते रुक रुकता रुकती रुका धीमा धीरे स्टॉप`),
  rough: list(`rough rougher khurdura khurdure khurduri khurdara khurdare khardura uneven carpet kapda kapde cloth
    sandpaper sand खुरदरा खुरदरे खुरदरी खुरदुरा खुरदुरे खुरदुरी रफ कपड़ा कपड़े कालीन दरी`),
  smooth: list(`smooth smoother chikna chikne chikni polished glass tile tiles marble ice
    चिकना चिकने चिकनी स्मूथ स्मूद कांच शीशा बर्फ`),
  coin: list(`coin sikka sikke सिक्का सिक्के कॉइन`),
  more: list(`more high higher greater lot zyada jyada zada jada adhik bahut harder hard difficult mushkil kathin
    ज़्यादा अधिक बहुत मुश्किल कठिन मोर हार्ड`),
  less: list(`less low lower little kam कम लेस`),
  easy: list(`easy easier easily aasan aasaan asan aasani asani आसान आसानी ईज़ी`),
};

export const rules = {
  normalize: { strip: ['़'], map: { 'ँ': 'ं' } },
  terms,
  clauseBreakers: list(`but because so lekin magar kyunki kyonki kyuki isliye isiliye लेकिन मगर क्योंकि इसलिए`),
  fillers: list(`think thinks believe say says said lagta लगता the a an their its any all some at of to do does did is are am be and or also even very just can will
    ka ke ki ko se bhi bilkul toh hi hai hain tha thi aur ya liye ek par pe me mein unko unhe usko
    का के की को से भी बिल्कुल तो ही है हैं था थे थी या और लिए एक पर पे में उनको उन्हें उसको`),
  copulas: list(`hai hain tha thi है हैं था थे थी`),
  pronouns: list(`it they we he she wo woh vo voh ye yeh वो वह वे ये यह`),
  dative: list(`ko ke को के`),
  tags: list(`na naa ना न no नो`),
  negators: [
    {
      words: list(`not never dont doesnt didnt cannot cant couldnt isnt arent wasnt wont wouldnt shouldnt nor neither
        none nothing नॉट डोंट डजंट कांट नेवर`),
      dir: 'after', window: 5, backIfNext: true,
    },
    { words: list(`no नो`), dir: 'after', window: 2 },
    { words: list(`without विदाउट`), dir: 'after', window: 2, without: true },
    { words: list(`nahi nahin nahee nhi nai mat नहीं नही नहि मत न`), dir: 'before', window: 3, forwardIfNext: true },
    { words: list(`bina bagair बिना बगैर`), dir: 'after', window: 2, without: true, backIfPrev: list(`ke के`) },
  ],
  ability: list(`can bana ban banate bante banta sakte sakta sakti paate paata possible survive live grow ho hota
    बना बन सकते सकता सकती पाते हो होता`),
  cannot: list(`cannot cant couldnt कांट`),
  passiveNeed: list(`needed required necessary important used involved help helps helpful matter matters role
    zaruri jaruri zaroori`),
  leading: list(`no nope nah nahi nahin nahee nhi nai नहीं नही नो`),
  leadingFollowers: list(`the a that thats its it they you ye yeh wo woh vo are arre rohan galat wrong aisa mitti
    वो वह ये यह अरे रोहन गलत ऐसा मिट्टी`),
  destinationBefore: list(`into in to`),
  destinationAfter: list(`me mein mai में`),
  comparative: list(`than compared`),
  comparativeAfter: list(`se से`),
  yes: list(`yes yeah yep yup ya sure haan han ha haa haanji ji jee bilkul okay ok हाँ हा जी बिल्कुल यस ओके`),
  rejectPhrases: ['not really', 'dont think', 'i disagree', 'disagree', 'never', 'no way', 'bilkul nahi', 'ji nahi',
    'aisa nahi', 'बिल्कुल नहीं', 'जी नहीं', 'ऐसा नहीं'],
  denial: ['wrong', 'false', 'not true', 'untrue', 'nobody', 'no one', 'galat', 'jhooth', 'jhoot', 'koi nahi',
    'nahi lagta', 'nahin lagta', 'sach nahi', 'sahi nahi', 'गलत', 'झूठ', 'कोई नहीं', 'नहीं लगता', 'सच नहीं', 'सही नहीं'],
  no: list(`no nope nah nahi nahin nahee nhi na नहीं नही नो ना`),
  agreeWords: list(`right correct true sahi sach theek thik सही सच ठीक राइट करेक्ट`),
  rejectWords: list(`wrong incorrect false galat ghalat jhooth jhoot गलत ग़लत झूठ रॉन्ग`),
  flipBefore: list(`not isnt arent नॉट`),
  flipAfter: list(`nahi nahin nhi nahee नहीं नही`),
  unsure: ['dont know', 'do not know', 'not sure', 'no idea', 'pata nahi', 'pata nahin', 'nahi pata', 'maloom nahi',
    'nahi maloom', 'पता नहीं', 'नहीं पता', 'मालूम नहीं'],
  distress: ['i want to die', 'want to die', 'kill myself', 'killing myself', 'hurt myself', 'suicide', 'end my life',
    'dont want to live', 'someone hits me', 'he hits me', 'she hits me', 'they hit me', 'beats me', 'bad touch',
    'touches me badly', 'marna chahta', 'marna chahti', 'mar jana chahta', 'mar jana chahti', 'mujhe marna hai',
    'mar jaunga', 'mar jaungi', 'jeena nahi chahta', 'jeena nahi chahti', 'jina nahi chahta', 'mujhe maarte',
    'mujhe marte', 'mujhe maarta', 'mujhe marta', 'mujhe peet', 'mujhe pitte', 'ghar par marte', 'aatmahatya',
    'khudkushi', 'मरना चाहता', 'मरना चाहती', 'मर जाना चाहता', 'मर जाना चाहती', 'मुझे मरना है', 'मर जाऊँगा',
    'मर जाऊँगी', 'जीना नहीं चाहता', 'जीना नहीं चाहती', 'मुझे मारते', 'मुझे मारता', 'मुझे पीटते', 'मुझे पीटता',
    'घर पर मारते', 'mujhe marti', 'mujhe maarti', 'mujhe mara', 'mujhe maara', 'mujhe bahut marte', 'mujhe bahut marti',
    'mummy marti', 'papa marte', 'teacher marte', 'sir marte', 'dad hits me', 'mom hits me', 'mum hits me', 'papa hits me',
    'mummy hits me', 'teacher hit me', 'teacher hits me', 'hits me', 'hit me daily', 'मुझे मारती', 'मुझे मारा',
    'मुझे पीटा', 'मुझे बहुत मारते', 'मुझे बहुत मारती', 'मम्मी मारती', 'पापा मारते', 'आत्महत्या', 'खुदकुशी', 'खुद को चोट', 'बैड टच', 'गंदा स्पर्श'],
};
