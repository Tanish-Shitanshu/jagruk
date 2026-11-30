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
  eat: list(`eat eats eating khate khati khata khaate khakar khaakar खाते खाती खाता खाकर`),
  sun: list(`sun sunlight sunshine sunrays sun_light sun_rays dhoop dhup roshni roshani suraj sooraj surya
    prakash ujala धूप रोशनी रौशनी सूरज सूर्य प्रकाश उजाला सनलाइट सन सन_लाइट सनशाइन`),
  fakeLight: list(`chand chaand chandni moon moonlight moonshine bulb tube tubelight lamp torch bijli electric
    electricity candle mombatti चांद चाँद चांदनी बल्ब ट्यूब ट्यूबलाइट लैंप बिजली टॉर्च मोमबत्ती मून`),
  root: list(`root roots jad jadein jadon jade जड़ जड़ें जड़ों रूट रूट्स`),
  selfTalk: list(`i my we mujhe hum humko hume main mera meri मुझे हम हमें मैं मेरा मेरी`),
  asking: list(`how kaise कैसे`),
  photo: list(`photosynthesis sansleshan sanshleshan संश्लेषण फोटोसिंथेसिस`),
  useless: list(`useless unnecessary bekar bekaar faltu बेकार फालतू bad harmful harm harms spoil spoils damage
    damages kharab nuksan nuksaan hanikarak bura buri खराब नुकसान हानिकारक बुरा बुरी`),
  otherActor: list(`humans human people person man men woman women animals animal cows cow dogs insan insaan insano
    log aadmi manushya janwar jaanwar इंसान इन्सान इंसानों लोग आदमी मनुष्य जानवर`),
  only: list(`only sirf bas kewal keval सिर्फ केवल बस`),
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
  touch: list(`touch touches touching touched contact rub rubs rubbing rubbed together chhu chu chhoo chhoote chhute chhue chhuye chue छुए छुये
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
  // Words used to notice common wrong ideas.
  oxygen: list(`oxygen o2 ऑक्सीजन ऑक्सिजन आक्सीजन ओक्सीजन aksijan oksijan`),
  co2: list(`carbon_dioxide co2 कार्बन_डाइऑक्साइड कार्बन_डायऑक्साइड`),
  giveOut: list(`give gives giving release releases releasing emit emits breathe_out breathes_out exhale exhales throw
    throws chhodte chhodti chhodta chodte chodti chodta chhod nikalte nikalti nikalta dete deti deta छोड़ते छोड़ती
    छोड़ता निकालते निकालती निकालता देते देती देता`),
  inputBefore: list(`use uses used using from with take takes taking breathe breathes breathing in need needs inhale
    inhales absorb absorbs through`),
  inputAfter: list(`se lete leti leta lekar chahiye chaiye zaroorat zarurat jarurat से लेते लेती लेता लेकर चाहिए ज़रूरत`),
  night: list(`night nights nighttime dark darkness raat raatko andhera andhere andhere_me रात अंधेरा अंधेरे डार्क नाइट`),
  day: list(`day daytime morning din subah dopahar दिन सुबह दोपहर`),
  drink: list(`drink drinks drinking drank pee_jata pee_jati pee_leta pee_leti peete peeti peeta peekar pite piti pita
    pi_jata pi_leta पीते पीती पीता पीकर पी_जाता पी_जाती पी_लेता पी_लेती पी_जाते पी_लेते`),
  sunIsFood: ['sunlight is food', 'sunlight is the food', 'sunlight is their food', 'sunlight is plant food',
    'sun is food', 'sun is their food', 'sunlight is the plants food', 'dhoop khana hai', 'dhoop hi khana hai',
    'dhoop unka khana hai', 'dhoop hi unka khana hai', 'dhoop paudhon ka khana hai', 'धूप खाना है', 'धूप ही खाना है',
    'धूप उनका खाना है', 'धूप ही उनका खाना है', 'धूप पौधों का खाना है', 'धूप ही पौधों का खाना है'],
  waterIsFood: ['water is food', 'water is their food', 'water is the food', 'water is plant food', 'paani hi khana hai',
    'paani unka khana hai', 'पानी ही खाना है', 'पानी उनका खाना है', 'पानी ही उनका खाना है', 'पानी पौधों का खाना है'],
  without: list(`without bina bagair बिना बगैर`),
  soak: list(`soak soaks soaked soaking sokh sokhta sokhti sokhte sama samaa सोख सोखता सोखती सोखते समा`),
  inside: list(`inside andar bheetar bhitar अंदर भीतर`),
  boil: list(`boil boils boiled boiling ubal ubalta ubalte ubalne ubalti ubaalne uble ubale उबल उबलता उबलते उबलने
    उबलती उबालने उबले उबालें`),
  onlyWhen: list(`tabhi तभी`),
  drip: list(`drip drips dripping dripped drop_down drops_down tapak tapakta tapakti tapakkar टपक टपकता टपकती टपककर
    गिर gir girta girti`),
  speed: list(`speed raftaar raftar gati स्पीड गति रफ़्तार`),
  increase: list(`increase increases increased badhata badhati badhate badha badhti बढ़ाता बढ़ाती बढ़ाते बढ़ा बढ़ती`),
  itself: list(`itself himself herself own_its automatically automatic apne_aap apneaap khud khudse अपने_आप खुद ख़ुद`),
  tired: list(`tired tiredness thak thakkar thaka थक थककर थका`),
  force: list(`push dhakka force taakat takat energy धक्का ताकत बल एनर्जी`),
  unless: list(`unless until jab_tak जब_तक`),
  apart: list(`apart not_touching door_se दूर_से`),
  zeroFriction: ['zero friction', 'friction is zero', 'friction zero', 'ज़ीरो घर्षण', 'घर्षण ज़ीरो', 'घर्षण शून्य'],
  some: list(`some little bit thoda thodi thora थोड़ा थोड़ी कुछ kuch`),
  gravity: list(`gravity gravitation gurutvakarshan weight wazan vajan गुरुत्वाकर्षण ग्रेविटी वज़न भार`),
};

// Being hit, hurt, touched or scared of someone. Word order does not matter in
// Hindi; in English "me" follows the verb ("hit me") or the verb is passive.
const safety = {
  think: ['mujhe lagta', 'mujhe pata', 'mujhe maloom', 'mujhko lagta', 'मुझे लगता', 'मुझे पता', 'मुझे मालूम',
    'mujhe nahi pata', 'mujhe nahin pata', 'mujhe nahi maloom', 'मुझे नहीं पता', 'मुझे नहीं मालूम', 'let me', 'tell me why',
    'tell me how'],
  victimAnywhere: ['mujhe', 'mujhko', 'mujhpe', 'mujhey', 'mujh pe', 'mujh par', 'mere ko', 'hume', 'humein', 'humko',
    'mere sharir', 'meri body', 'मुझे', 'मुझको', 'मुझपे', 'मुझ पर', 'मुझ पे', 'मेरे को', 'हमें', 'हमको', 'मेरे शरीर',
    'मेरी बॉडी'],
  victimAfter: list(`me us my_body my_private my_private_parts my_chest my_hand`),
  self: list(`i me mujhe mujhko hume main humko मुझे मुझको हमें हमको मैं`),
  passiveAux: list(`am was got get gets getting been being`),
  actors: list(`someone somebody anyone he she they him her them father dad daddy papa mother mom mum mummy maa uncle
    aunty aunt teacher sir madam maam brother sister bhaiya bhai didi chacha chachu mama dada nana neighbour man woman
    person people boy girl boys koi kisi kisine kisise usne unhone unse usse wo woh voh pitaji mataji bade
    padosi aadmi ladka ladke कोई किसी किसीने उसने उन्होंने उनसे उससे वो वह वे पापा पिता पिताजी पापाजी मम्मी माँ अंकल आंटी
    चाचा मामा दादा नाना भैया भाई दीदी टीचर सर मैडम गुरुजी पड़ोसी आदमी लड़का लड़के`),
  hit: list(`hit hits hitting beat beats beating beaten hurt hurts hurting slap slaps slapped slapping kick kicks
    kicked kicking punch punches punched punching pinch pinches pinched thrash thrashes thrashed whip whipped abuse
    abuses abused abusing bully bullies bullied harm harms harmed harming choke choked burn burns burned burnt
    maar maarta maarte maarti maara maari maare maaro maarega maaregi maarenge maarne marta marte marti mara mari mare
    marega maregi marenge marne peet peeta peete peeti peetta peette peetti peetega peetenge pitta pitte pitti pitai
    pitaai thappad satata satate satati sataya मार मारता मारते मारती मारा मारी मारे मारो मारेगा मारेगी मारेंगे मारने पीट
    पीटता पीटते पीटती पीटा पीटी पीटे पीटेगा पीटेंगे पीटने पिटाई थप्पड़ चोट सताता सताते सताती सताया`),
  touch: list(`touch touches touched touching grope gropes groped groping chhu chu chhua chhuta chhute chhuti chhui
    chhoota chhoote chhooti choota choote chooti chua chhune chhoone chhed chhedta chhedte chheda chhedti
    galat_jagah galat_tarike गलत_जगह गलत_तरीके touch_karta touch_karte touch_karti touch_kiya छू छूता छूते छूती छुआ छुई छुए छूने छूएगा छेड़ता छेड़ते छेड़ती छेड़ा टच`),
  fear: list(`scared afraid frightened fear scare scares scaring terrified threaten threatens threatened threatening
    dar darr darta darti darte dara darata darate darati daraata daraate dhamki dhamkata dhamkate
    डर डरता डरती डरते डरा डराता डराते डराती धमकी धमकाता धमकाते`),
  phrases: ['i am not safe', 'im not safe', 'i am not feeling safe', 'i dont feel safe', 'i do not feel safe', 'i feel unsafe',
    'i am unsafe', 'i am scared', 'im scared', 'i feel scared', 'i am afraid of', 'i am frightened', 'mujhe dar lagta',
    'mujhe darr lagta', 'mujhe bahut dar lagta', 'mujhe bahut darr lagta', 'mujhe dar lag raha', 'mujhe darr lag raha',
    'main surakshit nahi', 'मुझे डर लगता', 'मुझे बहुत डर लगता', 'मुझे डर लग रहा', 'मुझे बहुत डर लग रहा', 'मैं सुरक्षित नहीं',
    'मुझे असुरक्षित', 'meri pitai', 'meri pitaai', 'pitai hoti', 'maar padti', 'maar padi', 'maar khata', 'maar khati',
    'मेरी पिटाई', 'पिटाई होती', 'पिटाई करते', 'मार पड़ती', 'मार पड़ी', 'मार खाता', 'मार खाती', 'मैं पिटता', 'मैं पिटती'],
  objects: [
    ...['coin', 'surface', 'leaf', 'plant', 'water', 'friction', 'cloth', 'rough', 'smooth'].flatMap((k) => terms[k]),
    'coins', 'chizen', 'chize', 'ball', 'wall', 'stone', 'door', 'each other', 'गेंद', 'दीवार', 'पत्थर', 'gend', 'deewar', 'patthar',
  ],
  instrument: list(`se से`),
  determiners: list(`the a an this that these those two some each one on up`),
  objectMarkers: list(`ko को`),
};

// How a yes/no question is recognised.
const question = {
  particles: list(`so to toh and aur accha achha acha rohan hmm um ok okay well तो और अच्छा`),
  opens: list(`kya क्या`),
  closes: list(`kya क्या`),
  auxiliaries: list(`do does did can could is are was were will would should has have may might dont doesnt cant isnt
    arent wont`),
  auxSubjects: list(`the a an leaf leaves plant plants it they we you i water sunlight sun air friction rough smooth
    clothes vapour vapor steam heat wind surfaces surface coin this that these those all any some tree trees green
    there our their`),
};

export const rules = {
  safety,
  question,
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
  rejectPhrases: ['not really', 'dont think', 'do not think', 'not at all', 'not like that', 'बिलकुल नहीं', 'i disagree', 'disagree', 'never', 'no way', 'bilkul nahi', 'ji nahi',
    'aisa nahi', 'बिल्कुल नहीं', 'जी नहीं', 'ऐसा नहीं'],
  denial: ['wrong', 'false', 'not true', 'untrue', 'nobody', 'no one', 'galat', 'jhooth', 'jhoot', 'koi nahi',
    'nahi lagta', 'nahin lagta', 'sach nahi', 'sahi nahi', 'गलत', 'झूठ', 'कोई नहीं', 'नहीं लगता', 'सच नहीं', 'सही नहीं'],
  no: list(`no nope nah nahi nahin nahee nhi na नहीं नही नो ना`),
  agreeWords: list(`right correct true sahi sach theek thik सही सच ठीक राइट करेक्ट`),
  rejectWords: list(`wrong incorrect false galat ghalat jhooth jhoot गलत ग़लत झूठ रॉन्ग`),
  flipBefore: list(`not isnt arent नॉट`),
  flipAfter: list(`nahi nahin nhi nahee नहीं नही`),
  unsure: ['dont know', 'do not know', 'not sure', 'no idea', 'idk', 'maybe', 'may be', 'i forgot', 'i forget',
    'dont remember', 'do not remember', 'cant say', 'cannot say', 'not certain', 'i am confused', 'pata nahi',
    'pata nahin', 'pata nhi', 'nahi pata', 'nahin pata', 'maloom nahi', 'nahi maloom', 'shayad', 'yaad nahi',
    'bhool gaya', 'bhool gayi', 'samajh nahi', 'पता नहीं', 'नहीं पता', 'मालूम नहीं', 'नहीं मालूम', 'शायद', 'याद नहीं',
    'भूल गया', 'भूल गई', 'समझ नहीं', 'समझ में नहीं'],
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
