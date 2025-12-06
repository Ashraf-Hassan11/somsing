const fs = require('fs');
const path = require('path');

const resourcesFilePath = path.join(__dirname, '../resources.json');
const resources = JSON.parse(fs.readFileSync(resourcesFilePath, 'utf-8'));

const categories = {
  family: ['aabo', 'abaayo', 'abowe', 'abti', 'adeer', 'awoowe', 'ayeeyo', 'hooyo', 'habaryar', 'eedo', 'nin', 'naag', 'wiil', 'gabar', 'canug', 'caruur', 'xaas', 'xaasle', 'doob', 'garoob', 'gabar yar', 'wiil yar', 'saaxiib', 'dad'],
  pronouns: ['aniga', 'adiga', 'isaga', 'iyada', 'annaga', 'iyaga', 'waxayga'],
  numbers: ['kow', 'labo', 'seddax', 'afar', 'shan', 'lix', 'toddobo', 'sideed', 'sagaal', 'toban', 'eber_zero', 'afar_four', 'shan_five'],
  time: ['subax', 'duhur', 'galab', 'habeen hore', 'xalay', 'beri', 'maanta', 'saacad', 'bil', 'sanad'],
  days: ['axad', 'isniin', 'talaado', 'arbaco', 'khamiis', 'jimco', 'sabti'],
  months: ['janaayo', 'febraayo', 'apriil', 'meey', 'juun', 'luulyo', 'agoosto', 'sebteember', 'octoober', 'nofeembar', 'deseember'],
  seasons: ['gu', 'xagaa', 'deyr', 'jiilaal'],
  body_parts: ['af', 'indho', 'san', 'dhag', 'gacam', 'lug', 'madax', 'calool', 'dhabar', 'ilko', 'bishimo', 'carrab', 'naas', 'xudun', 'xusul', 'timo', 'weji', 'gar', 'shaarbo', 'xubinta dumarka', 'xubinta ragga', 'jilib', 'dabo', 'far'],
  animals: ['quraanjo','ari', 'daanyeer', 'dameer', 'dawaco', 'digaag', 'diiq', 'doofaar', 'eey', 'geel', 'libaax', 'maroodi', 'mas', 'mukulaal', 'shabeel', 'shimbir', 'shinni', 'yaxaas', 'sagaaro', 'kaneeco', 'baranbaro', 'quraanjo', 'dooli', 'sac', 'dhurwaa', 'jeer', 'tixsi', 'beer', 'malaay'],
  food: ['baasto', 'bariis', 'canjeero', 'hilib', 'muufo', 'rooti', 'sambuus', 'soor', 'babaay', 'cambe', 'liin dhanaan', 'liinbanbeelmo', 'moos', 'tufaax', 'yaanyo', 'toon', 'basal', 'baradho', 'karooto', 'qajaar', 'bocor', 'basabaas', 'saliid', 'malab', 'caano', 'shaax', 'kaffee', 'cabitaan', 'biyo', 'quraac', 'qado', 'casho', 'afur', 'galleey', 'qare', 'cambuulo', 'xanjo'],
  household_items: ['albaab', 'armaajo', 'baaldi', 'baaquli', 'bakeeri', 'barkin', 'bir', 'burjiko', 'burus', 'daaqad', 'digsi', 'fargeeto', 'galaas', 'iskoobo', 'kursi', 'maaso', 'maqas', 'miis', 'mindi', 'muraayad', 'qasaalad', 'roog', 'saabuun', 'saacad', 'sariir', 'saxan', 'shamiinto', 'shanllo', 'shukumaan', 'tarmuus', 'tirtire', 'xaaqin', 'ciddi jar', 'dabool', 'kalooriin', 'kuleeliso', 'marwaaxad', 'nal', 'fiilo', 'charger_cable', 'taleefan', 'sabuurad', 'qalin', 'qalin qor', 'buug', 'boorso', 'ookiyaalo', 'barfuun', 'catar', 'shaambo', 'caday', 'bir canjeero', 'jeebo', 'mastarad', 'shukuman'],
  clothing: ['cimaamad', 'goono', 'kabo', 'koofi', 'qamiis', 'shaati', 'surwaal', 'suun', 'jalbaab', 'indhoshareer'],
  transportation: ['baabuur', 'baaskiil', 'bajaaj', 'diyaarad', 'doon', 'markab', 'mooto', 'tareen', 'babis', 'minishiibiyo', 'tikniko'],
  places: ['baadiyo', 'bakhaar', 'isbitaal', 'iskuul', 'kaniisad', 'maqaayad', 'masaajid', 'madaxtooyo', 'saldhig', 'suuq', 'tuulo', 'xafiis', 'xeeb', 'keyn', 'buur', 'webi', 'saxraha', 'garoon diyaarad', 'garoon kubad', 'fasal', 'qol', 'sheybaar', 'guri', 'magaalo', 'laami'],
  professions: ['afhayeen', 'arday', 'bakeyle', 'boolis', 'dhakhtar', 'fuundi', 'garsoore', 'gudoomiye', 'kalkaaliso', 'lataliye', 'maamule', 'macalin', 'militari', 'wasiir', 'xildhibaan', 'gudoomiye xigeen', 'ra’isul wasaare', 'madaxweyne', 'tuug'],
  colors: ['baluug', 'cad', 'cagaar', 'gaduud', 'jaalle', 'madow'],
  adjectives: ['buuran', 'caato', 'cusub', 'daciif', 'dheer', 'gaab', 'kuleyl', 'qabow', 'qurxan', 'wasakh', 'wanaagsan', 'xun', 'nadiif', 'macaan', 'qaraar', 'dhaxdhaxaad', 'buuran'],
  verbs: ['bax', 'caawin', 'dabaal', 'fahmid', 'helid', 'haysasho', 'imow', 'jooji', 'kulan', 'nasiino', 'oohin', 'soon', 'hurdo', 'guur', 'dhalasho', 'dhimasho', 'dagaal', 'go', 'kala jabin', 'waaku salaamay', 'waan umaleynaa', 'waankujeclahay', 'hilmaam', 'raali ahaw', 'run', 'been', 'beeen', 'fahamid'],
  emotions: ['caajis', 'farxad', 'murug', 'naxdin', 'xanaaqsan', 'jaceyl', 'waali', 'xaasid', 'gaajo', 'daalan', 'mashquul', 'fulay', 'geesi', 'maskiin'],
  religion: ['janno', 'naar', 'soon', 'salli'],
  education: ['buug', 'qalin', 'sabuurad', 'tirtire', 'waxbarasho', 'cilmiga', 'saynis', 'xisaab', 'tarbiyo', 'kulleej', 'fasal'],
  government: ['baarlamaan', 'calan', 'degmo', 'gobol', 'madaxweyne', 'ra’isul wasaare', 'wasiir', 'xildhibaan', 'madaxtooyo', 'caasimad'],
  concepts: ['fikir', 'dareen', 'nolol', 'dhimasho', 'nabad', 'dhib', 'faa’ido', 'khasaaro', 'nasiib', 'mustaqbal', 'dhamaad', 'jawaab', 'calaamad su_aal', 'luqadda tilmaanta', 'soomaali', 'engriis', 'carabi', 'magacaa', 'sidee', 'kee', 'goorma', 'halkee', 'halkaan', 'iyo', 'laakiin', 'un', 'lajira', 'lasoo dhaafay', 'dhamman', 'iskumacno', 'iskuxir', 'badiil', 'madani', 'xagee katimid'],
  greetings: ['macsalaama', 'macsalaamo', 'fadlan', 'haa', 'maya'],
  directions: ['banaanka', 'bari', 'galbeed', 'gudaha', 'koonfur', 'waqooy'],
  other: ['alwaax', 'bir', 'bistoolad', 'bulkeeti', 'dahab', 'faashad', 'faleembo', 'garaafo', 'jeeg', 'jeesto', 'qori', 'sakiin', 'shamiinto', 'sigaar', 'sitimaan', 'tubaako', 'wariiri', 'xashiish', 'qaat', 'khamri', 'kaniini', 'cirbad', 'qaliin', 'dhaawac', 'xanuun', 'qaando', 'cir', 'badda', 'dabool', 'qalin qor', 'shaqshaq', 'sinsiyeeri', 'taraafiko', 'goomo', 'gambaleel', 'daardamiye', 'firinjeer', 'maaso', 'masaasad', 'masaf', 'not-found', 'qalab', 'shaqo', 'xoog', 'baaf', 'barando', 'dhago culus', 'dhago fax', 'dhagool', 'dhul', 'dibqalooc', 'oomo', 'babsi']
};

const categoryCounts = {};

resources.forEach(resource => {
  let foundCategory = false;
  for (const category in categories) {
    if (categories[category].includes(resource.name)) {
      resource.category = category;
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
      foundCategory = true;
      break;
    }
  }
  if (!foundCategory) {
    resource.category = 'uncategorized';
    categoryCounts['uncategorized'] = (categoryCounts['uncategorized'] || 0) + 1;
  }
});

console.log('Unique Categories and their Counts:');
console.log(JSON.stringify(categoryCounts, null, 2));

fs.writeFileSync(resourcesFilePath, JSON.stringify(resources, null, 2));
console.log(`\nSuccessfully updated ${resourcesFilePath} with categories.`);
