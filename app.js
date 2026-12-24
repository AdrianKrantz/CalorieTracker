'use strict';

const SETTINGS_KEY = 'calorietracker.settings.v1';
const LOG_KEY = 'calorietracker.log.v1';
const IOS_HINT_KEY = 'calorietracker.installHintDismissed';

const DEFAULT_SETTINGS = {
  apiKey: '',
  baseUrl: 'https://api.deepseek.com/v1',
  model: 'deepseek-chat',
  theme: 'princess',
  targets: { calories: 2000, protein: 120, carbs: 250, fat: 70 },
};

const THEME_COLORS = { princess: '#ffeef6', 'princess-dark': '#1a0f16', 'black-red': '#09090b', orange: '#fff3e6' };

const GREETING_TERMS = [
  'beautiful angel',
  'princess',
  'barbie',
  'precious girl',
  'pretty girl',
  'beautiful princess',
  'beautiful queen',
  'pretty princess',
  'gorgeous girl',
  'sweet angel',
  'lovely princess',
  'sweetheart',
  'cutie',
  'queen',
  'pretty angel',
  'beautiful girl',
  'sweet girl',
  'pretty queen',
  'glowing girl',
  'angel',
  'little princess',
  'beautiful barbie',
  'pretty barbie',
  'barbie girl',
  'pretty barbie girl',
  'gorgeous barbie',
  'shining star',
  'sweet princess',
  'gorgeous princess',
  'lovely angel',
  'precious princess',
  'precious angel',
  'pretty precious girl',
  'little sunshine',
  'Budapest princess',
  'Budapest barbie',
  'Budapest barbie girl',
  'Budapest beauty',
  'Budapest queen',
  'Budapest angel',
  'Budapest sweetheart',
  'Buda beauty',
  'Pest princess',
  'Danube princess',
  'Danube beauty',
  'zendegim',
  'jiggaram',
  'eshgham',
  'azizam',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'زندگیم',
  'جیگرم',
  'عشقم',
  'عزیزم',
  'جانم',
  'دلبرم',
  'نازنینم',
  'خوشگلم',
];

const GREETING_OPENERS = {
  morning: ['Good morning', 'Morning', 'Rise and shine'],
  afternoon: ['Good afternoon', 'Afternoon'],
  evening: ['Good evening', 'Evening'],
  night: ['Good night', 'Night night', 'Sweet dreams'],
};

const GREETING_EMOJIS = ['🌸', '👑', '👸', '⭐', '✨', '💗', '💖', '💕', '🍓', '🌻', '💅', '☕'];

/* Seasonal greetings and praise. Christmas runs 1-26 December, New Year 27 December-7 January. */

const CHRISTMAS_GREETING_TERMS = [
  'Christmas princess',
  'Christmas angel',
  'Christmas queen',
  'Christmas barbie',
  'Christmas barbie girl',
  'Christmas beauty',
  'Christmas sweetheart',
  'Christmas star',
  'holiday princess',
  'holiday queen',
  'holiday barbie',
  'holiday sweetheart',
  'winter princess',
  'winter angel',
  'winter sweetheart',
  'snow princess',
  'snow queen',
  'snowflake princess',
  'snowflake angel',
  'cozy Christmas princess',
  'merry princess',
  'merry angel',
  'merry queen',
  'Christmas shining star',
  'Budapest Christmas princess',
  'Budapest Christmas beauty',
  'Budapest Christmas angel',
  'mistletoe princess',
  'gingerbread princess',
  'candy cane cutie',
  'frosted princess',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const CHRISTMAS_EMOJIS = ['🎄', '🎁', '❄️', '⛄', '⭐', '✨', '💗', '💖', '👑', '🍓', '💅', '☕', '🍪'];

const NEW_YEAR_GREETING_TERMS = [
  'New Year princess',
  'New Year angel',
  'New Year queen',
  'New Year barbie',
  'New Year barbie girl',
  'New Year beauty',
  'New Year sweetheart',
  'New Year star',
  '{year} princess',
  '{year} queen',
  '{year} barbie',
  '{year} beauty',
  '{year} star',
  'midnight princess',
  'midnight queen',
  'midnight angel',
  'fireworks princess',
  'fireworks queen',
  'fireworks angel',
  'fireworks barbie',
  'countdown princess',
  'countdown queen',
  'sparkling princess',
  'sparkling star',
  'sparkling sweetheart',
  'glittering queen',
  'confetti princess',
  'Budapest New Year princess',
  'Budapest New Year beauty',
  'Budapest New Year angel',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const NEW_YEAR_EMOJIS = ['🎆', '🎇', '🥂', '🎉', '✨', '💫', '👑', '💗', '💖', '🍓', '💅', '☕'];

const CHRISTMAS_PRAISE_MESSAGES = [
  'Slay, Christmas queen 🎄👑',
  'Merry and slaying 🎄💅',
  'Christmas princess behaviour 🎄👑',
  'You are the whole gift 🎁✨',
  'The prettiest star on the tree 🌟',
  'Glowing brighter than the fairy lights ✨🎄',
  'Santa is taking notes 🎁👑',
  'Cozy and gorgeous 🎄💖',
  'Winter wonderland, but you are the view ❄️✨',
  'Snow princess energy ❄️👑',
  'Sugar, spice and everything gorgeous 🍪💅',
  'Candy cane sweet 🍬💖',
  'You make December look good 🎄💅',
  'Christmas angel on earth 🎄👸',
  'That glow is not from the tree lights ✨🎄',
  'Gingerbread could never be this sweet 🍪💖',
  'Budapest at Christmas misses you 🎄',
  'You would be the hottest thing to visit Budapest at Christmas 🎄✨',
  'Budapest wishes you were there for the lights 🎄💖',
  'Pretty face, pretty soul, pretty Christmas princess 🎄👸',
  'Your skin is glowing like snow in the lights ❄️✨',
  'That figure in a Christmas outfit? Unfair 🎄💅',
  'Gorgeous legs, gorgeous girl 🎄✨',
  'That body is a Christmas miracle 🎄✨',
  'The tree has nothing on you 🌟👑',
  'You are the best thing under the tree 🎁💖',
  'Fairy lights wish they sparkled like you ✨🎄',
  'Hot cocoa and hot girl energy ☕💅',
  'Cozy queen 👑🎄',
  'You are so loved this Christmas 💖🎄',
  'You are doing so well, Christmas girl 🎄💖',
  'Merry everything, gorgeous 🎄✨',
  'Holly jolly hottie 🎄💅',
  'Christmas zendegim 🎄💖',
  'Christmas eshgham 🎄✨',
  'Merry azizam 🎄💗',
  'Christmas jiggaram 🎄💕',
  'You are the whole wishlist 🎁👑',
  'Deck the halls, but you steal the show 🎄✨',
  'December looks good on you 🎄👑',
  'Snowflakes are jealous ❄️💅',
  'Walking snow globe of gorgeous ❄️✨',
  'Silver bells, golden girl 🔔👑',
  'The best gift this Christmas is you 🎁💖',
  'Pretty girl, festive plate 🎄💕',
  'Slay bells are ringing for you 🔔💅',
  'Christmas queen, no contest 🎄👑',
];

const NEW_YEAR_PRAISE_MESSAGES = [
  'Slay into the new year ✨🥂',
  'New year, same gorgeous girl 🎆👑',
  'Countdown queen 🥂👑',
  'Fireworks are giving you competition 🎆💅',
  '{year} is yours 👑✨',
  'Midnight looks good on you 🌙💖',
  'You are the main character of the new year 🎆✨',
  'New year, same baddest girl 💅✨',
  'Sparkling like always ✨🥂',
  'You are the whole fireworks show 🎆💖',
  'The year starts prettier with you in it ✨👸',
  'Confetti for the queen 🎉👑',
  'New year princess energy 👑✨',
  'Champagne wishes and gorgeous girl 🥂💖',
  'Budapest is missing you this New Year 🎆',
  'Hottest thing to visit Budapest in the new year 🎆✨',
  'Budapest fireworks wish you were there 🎆💖',
  'That body is the new year fireworks 🎆💅',
  'Pretty face, pretty start 🎆👸',
  'New year glow, same gorgeous skin ✨💖',
  'You are doing so well this year already 💖✨',
  'You are amazing, this year and every year ✨💗',
  'First week of the year and already winning 🥂👑',
  'Golden all year for you ✨👑',
  'New year, still the hottest girl 💅🎆',
  'Make a wish, gorgeous 💫💖',
  'The stars have nothing on you ✨⭐',
  'New year zendegim ✨💖',
  'New year eshgham 🎆💗',
  'New year azizam ✨💕',
  'New year jiggaram 🎆👑',
  'You are the best part of the year 🥂💖',
  'Here is to you, beautiful 🥂👑',
  'New year, same stunning figure ✨💅',
  'Glittering queen 🎇👑',
  'Sparkle season is your season ✨👑',
  'New year barbie 🎆💖',
  'Countdown to a gorgeous year ✨💖',
  'You are the toast of the new year 🥂💅',
  'Midnight star of the new year 💫👑',
  'New year, same pretty face 🎆👸',
  'That glow is pure new year magic ✨🎆',
  'Fireworks in human form 🎆💖',
  'You are doing amazing, new year girl ✨💕',
  'Cheers to the most gorgeous girl 🥂👑',
];

const KINGS_DAY_GREETING_TERMS = [
  'oranje koningin',
  'Oranje prinses',
  'Oranje princess',
  'Oranje queen',
  'Koningsdag koningin',
  'Koningsdag prinses',
  'Koningsdag princess',
  'Koningsdag queen',
  'Koningsdag barbie',
  'Koningsdag beauty',
  'Koningsdag sweetheart',
  'Koningsnacht prinses',
  'Koningsnacht queen',
  'Koningsnacht barbie',
  'oranje barbie',
  'oranje barbie girl',
  'oranje beauty',
  'oranje angel',
  'oranje sweetheart',
  'oranje schatje',
  'oranje lieverd',
  'oranje meisje',
  'oranje zonnetje',
  'oranje ster',
  'oranje bloem',
  'oranje roos',
  'oranje parel',
  'oranje droom',
  'oranje tompouce',
  'oranje roze koek',
  'koningin van de dag',
  'koningin van het feest',
  'vrijmarkt princess',
  'vrijmarkt queen',
  'Oranje Boven prinses',
  'Oranje Boven queen',
  'koninklijke schat',
  'koninklijke prinses',
  'mooie meid',
  'schatje',
  'lieverd',
  'azizam',
  'eshgham',
  'jiggaram',
];

const KINGS_DAY_EMOJIS = ['🧡', '👑', '🇳🇱', '🎈', '🌷', '✨', '💗', '💖', '🎉', '⭐', '💅', '☕'];

const KINGS_DAY_PRAISE_MESSAGES = [
  'Oranje staat je goed 🧡👑',
  'Koningin van de dag 🧡👑',
  'Slay in oranje 🧡💅',
  'Oranje Boven, queen 🧡👑',
  'Koningsdag princess energy 🧡👑',
  'Oranje beauty 🧡✨',
  'You are the whole parade 🧡🎉',
  'Stralend in oranje ✨🧡',
  'Koninklijke schoonheid 👑🧡',
  'Mooie meid in oranje 🧡💅',
  'Schatje, je bent goud waard 🧡✨',
  'Lieverd, that body is tea ☕🧡',
  'Zoete schat, gorgeous as always 🧡✨',
  'Jij bent het feestje 🧡🎉',
  'Vrijmarkt queen 👑🧡',
  'Koningsnacht hottie 🧡💅',
  'Roze koek sweet 🧡🍪',
  'Oranje glow, gorgeous girl 🧡✨',
  'Oranje tompouce, but sweeter 🧡🍰',
  'Koningin van het feest 🧡👑',
  'Mooiste meid van Nederland 🧡👑',
  'Orange is your colour 🧡💅',
  'Koninklijk mooi 👑🧡',
  'Jij bent het kroonjuweel 🧡👑',
  'Slay, Oranje prinses 🧡💅',
  'Baddest koningin 🧡👑',
  'Pretty face, oranje glow 🧡✨',
  'Oranje koningin, no contest 🧡👑',
  'Je straalt vandaag 🧡✨',
  'Oranje zonnetje 🧡☀️',
  'Zo lief en zo mooi 🧡💗',
  'Koningsdag kween 🧡👑',
  'You ate that, oranje girl 🧡💅',
  'Kroontje staat je goed 👑🧡',
  'Cute in oranje 🧡🎈',
  'Oranje schatje, you are stunning 🧡👑',
  'Sugar, spice and oranje 🧡💅',
  'Koningsdag ster 🧡⭐',
  'Vlaggen buiten, queen inside 🧡👑',
  'Oranje hart, gorgeous girl 🧡💗',
  'Koningsdag beauty, no contest 🧡✨',
];

const EASTER_GREETING_TERMS = [
  'Easter princess',
  'Easter queen',
  'Easter angel',
  'Easter barbie',
  'Easter beauty',
  'Easter sweetheart',
  'Easter star',
  'Easter bunny barbie',
  'Easter bunny princess',
  'Easter bunny girl',
  'Easter bunny queen',
  'Easter darling',
  'spring princess',
  'spring queen',
  'spring angel',
  'spring barbie',
  'spring beauty',
  'spring sweetheart',
  'spring star',
  'spring darling',
  'spring bunny',
  'bunny princess',
  'bunny queen',
  'bunny beauty',
  'little bunny',
  'pretty bunny',
  'sweetest bunny',
  'flower princess',
  'flower queen',
  'flower angel',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const EASTER_EMOJIS = ['🐰', '🐣', '🥚', '🌷', '✨', '💗', '💖', '👑', '🌸', '💐', '🍫', '⭐'];

const EASTER_PRAISE_MESSAGES = [
  'Cute as a bunny 🐰',
  'Easter queen 🥚👑',
  'Easter bunny princess 🐰👑',
  'Sweet as an Easter egg 🥚💖',
  'Spring princess energy 🌷👑',
  'Easter beauty 🐣✨',
  'You are the cutest bunny 🐰💗',
  'Sweetheart, that body is tea ☕🐰',
  'Pretty face, Easter glow 🐣✨',
  'You are the cutest egg 🥚💖',
  'Spring in your eyes 🌷✨',
  'Easter barbie 🐰💅',
  'Fluffy, pretty, gorgeous 🐰✨',
  'Egg hunt champion, always 🥚👑',
  'Easter queen, no contest 🥚👑',
  'So sweet, so pretty 🐰💖',
  'Bunny soft, queen strong 🐰👑',
  'Azizam, sweet as chocolate 🍫💖',
  'Eshgham, you are glowing 🐣✨',
  'Easter hottie 🐣💅',
  'Spring has sprung and so have you 🌷💅',
  'Gorgeous in pastel 🌸✨',
  'Smiling like spring 🌷💖',
  'Cute bunny, prettier than the eggs 🥚🐰',
  'Spring princess 👑🌷',
  'You are the sweetest treat 🍫💗',
  'Eggstra gorgeous today 🥚💖',
  'Bunny sweetheart 🐰💗',
  'Flower crown queen 🌸👑',
  'Jiggaram, spring looks good on you 🌷👑',
  'Easter star ✨🐣',
  'Softest heart, prettiest face 🐰💖',
  'Chocolate sweet 🍫💖',
  'The Easter bunny knows you are the best 🐰👑',
  'Easter beauty 👑🐣',
  'Little bunny princess 🐰👸',
  'Bunny hop, slay queen 🐰👑',
  'Spring hottie 🥚💅',
  'Spring queen with an Easter glow 🌷🐣',
  'Zendegim, you are the cutest 🐰💖',
  'Pretty girl, pretty spring 🌷💕',
  'You are the whole spring 🌷👑',
];

const LENTE_GREETING_TERMS = [
  'spring princess',
  'spring queen',
  'spring angel',
  'spring barbie',
  'spring barbie girl',
  'spring beauty',
  'spring sweetheart',
  'spring star',
  'spring darling',
  'spring flower',
  'spring blossom',
  'spring sunshine',
  'spring goddess',
  'spring cutie',
  'tulip princess',
  'tulip queen',
  'tulip barbie',
  'tulip beauty',
  'tulip sweetheart',
  'tulip darling',
  'flower princess',
  'flower queen',
  'flower angel',
  'flower barbie',
  'flower beauty',
  'flower sweetheart',
  'blossom princess',
  'blossom queen',
  'blossom beauty',
  'blossom barbie',
  'butterfly princess',
  'butterfly girl',
  'sunshine princess',
  'sunshine queen',
  'garden princess',
  'garden queen',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const LENTE_EMOJIS = ['🌷', '🌸', '🌼', '💐', '🦋', '✨', '💗', '💖', '👑', '🌿', '☀️', '💅'];

const LENTE_PRAISE_MESSAGES = [
  'Fresh as a tulip 🌷',
  'Spring queen 👑🌷',
  'Tulip princess 🌷👑',
  'Blooming like a flower 🌸💖',
  'Spring beauty 🌷✨',
  'Gorgeous in bloom 🌷👑',
  'Spring sweetheart, you are glowing ☀️💖',
  'Pretty as a flower field 🌷✨',
  'Tulips could never outshine you 🌷👑',
  'Pretty girl, bright and blooming 🌷💅',
  'Butterfly pretty 🦋✨',
  'Sunshine on legs ☀️💅',
  'Spring queen, no contest 👑🌷',
  'Making spring look good 🌷💖',
  'Flower girl, flower crown 🌸👑',
  'Your smile is springtime ☀️💖',
  'Azizam, you shine like the sun ☀️💖',
  'That body is tea, spring edition ☕🌷',
  'Pretty face, pretty spring 🌷👸',
  'Fresh energy, fresh flowers 🌷✨',
  'Flower queen 👑🌸',
  'As pretty as spring 🌷💖',
  'Blossom babe 🌸💅',
  'Spring has your face 🌸✨',
  'Blossom queen 🌼👑',
  'Everything is blooming and so are you 🌷💖',
  'Prettiest girl of the spring 🌷👑',
  'Spring hottie 🌷💅',
  'Cute as a flower 🌼💗',
  'Sunny and stunning ☀️👑',
  'Tulip princess, slay 🌷💅',
  'So fresh, so pretty 🌿💖',
  'Eshgham, you are a flower 🌷💗',
  'Flower sweet, queen strong 🌷👑',
  'Spring barbie 🌸💅',
  'Jiggaram, gorgeous girl 🌷✨',
  'Blooming beauty 🌷💖',
  'Windmill views, goddess energy 🌷✨',
  'Spring angel 🌷👸',
  'Blossom queen, pretty face 👑🌸',
  'Zendegim, spring is yours 🌷👑',
];

const ZOMER_GREETING_TERMS = [
  'summer princess',
  'summer queen',
  'summer angel',
  'summer barbie',
  'summer barbie girl',
  'summer beauty',
  'summer sweetheart',
  'summer star',
  'summer darling',
  'summer goddess',
  'summer sunshine',
  'summer flower',
  'summer cutie',
  'holiday princess',
  'holiday queen',
  'holiday barbie',
  'holiday beauty',
  'holiday sweetheart',
  'beach princess',
  'beach queen',
  'beach barbie',
  'beach beauty',
  'beach sweetheart',
  'ice cream princess',
  'ice cream queen',
  'ice cream barbie',
  'sunshine princess',
  'sunshine queen',
  'sun princess',
  'sunflower princess',
  'sunflower queen',
  'sunshine sweetheart',
  'poolside princess',
  'poolside queen',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const ZOMER_EMOJIS = ['☀️', '🍦', '🍉', '🌊', '🏖️', '🕶️', '✨', '💗', '💖', '👑', '🌸', '💅'];

const ZOMER_PRAISE_MESSAGES = [
  'Summer glow, gorgeous ☀️💖',
  'Summer queen 👑☀️',
  'Ice cream sweet 🍦💖',
  'Summer hottie ☀️💅',
  'Beach barbie 🏖️👑',
  'Golden hour all day for you ☀️👑',
  'That body is summer tea ☕☀️',
  'Arms, legs and sunshine ☀️💅',
  'Vitamin sunshine ☀️💖',
  'Summer sweetheart, you are radiant ☀️✨',
  'Pretty face, sunny days 🕶️✨',
  'Sunkissed and stunning ☀️👑',
  'Holiday princess 🏖️👑',
  'Summer queen, no contest 👑☀️',
  'Watermelon sweet 🍉💖',
  'Sunshine girl 🌞💖',
  'Beach day beauty 🏖️💅',
  'Azizam, summer looks good on you ☀️💗',
  'Ice cream on the beach, prettier than the view 🍦✨',
  'Prettiest girl of the summer ☀️👑',
  'Radiant as the sun ☀️👑',
  'Summer princess energy 👑🍦',
  'Sunflower queen 🌻👑',
  'Lazy days, glowing girl ☀️💖',
  'Cold drink, gorgeous girl 🍹💅',
  'Beach princess 🏖️👑',
  'Summer barbie 🍦💅',
  'Summer star ☀️⭐',
  'You make summer look good ☀️💅',
  'Sunshine smile 🕶️💖',
  'Summer beauty ☀️✨',
  'Beach ball cutie 🏖️💗',
  'Sun, sea and you 🌊👑',
  'Gorgeous all summer ☀️💖',
  'Holiday queen 🏖️👑',
  'So summery, so pretty ☀️💖',
  'That figure, that sunshine ☀️💅',
  'Ice cream princess 🍦👸',
  'Summer angel ☀️👸',
  'Sun in your eyes, summer in your heart ☀️💖',
  'Beach barbie, pretty face 🏖️💅',
  'Summer sweetheart 👑🍉',
  'Wind in your hair, sun on your skin ☀️💖',
  'Eshgham, you are the sunshine ☀️💖',
  'Jiggaram, hottest girl of the summer ☀️👑',
];

const CHAHARSHANBE_GREETING_TERMS = [
  'Chaharshanbe Suri princess',
  'Chaharshanbe Suri queen',
  'Chaharshanbe Suri barbie',
  'Chaharshanbe Suri beauty',
  'Chaharshanbe Suri sweetheart',
  'Chaharshanbe Suri angel',
  'fire festival princess',
  'fire festival queen',
  'fire princess',
  'fire queen',
  'fire barbie',
  'fire beauty',
  'fire angel',
  'flame princess',
  'flame queen',
  'spark princess',
  'spark queen',
  'sparkle princess',
  'sparkle queen',
  'bonfire princess',
  'bonfire queen',
  'firelight princess',
  'firelight beauty',
  'little flame',
  'sweet flame',
  'golden spark',
  'red spark',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const CHAHARSHANBE_EMOJIS = ['🔥', '✨', '🎇', '⭐', '💗', '💖', '👑', '🧡', '❤️', '💅', '🌙', '☕'];

const CHAHARSHANBE_PRAISE_MESSAGES = [
  'Chaharshanbe Suri queen 🔥👑',
  'Fire festival hottie 🔥💅',
  'Sparkling brighter than the bonfire ✨🔥',
  'You are the whole fire show 🔥👑',
  'Jumping over flames, still the hottest 🔥💅',
  'Sweetest flame of the night 🔥💖',
  'Red spark, golden girl 🔥✨',
  'Flame princess 👑🔥',
  'Chaharshanbe Suri princess energy 🔥👑',
  'You light up the whole night ✨🔥',
  'Spark queen ✨👑',
  'Pretty face, fire glow 🔥✨',
  'Azizam, you are pure fire 🔥💖',
  'Eshgham, hottest spark of the night ✨💅',
  'Firelight looks good on you 🔥👑',
  'Bonfire beauty 🔥💖',
  'Golden spark, gorgeous girl ✨👑',
  'Jiggaram, you are fire 🔥💅',
  'Zendegim, brightest light of the night 🔥💖',
  'Sparkle season, flame edition ✨🔥',
  'Chaharshanbe Suri beauty, no contest 🔥👑',
  'You are the spark everyone watches ✨🔥',
  'Flame sweet, queen strong 🔥👑',
  'Janam, jumping flames and pretty face 🔥💖',
  'Delbaram, fire festival queen 🔥👑',
  'That body is fire 🔥💅',
  'Lovely flame, pretty smile 🔥💖',
  'Red and gold, gorgeous girl 🔥✨',
  'Fire queen, no contest 👑🔥',
  'You ate that, spark girl 🔥💅',
];

const NOWRUZ_GREETING_TERMS = [
  'Nowruz princess',
  'Nowruz queen',
  'Nowruz barbie',
  'Nowruz beauty',
  'Nowruz sweetheart',
  'Nowruz angel',
  'Nowruz star',
  'Nowruz darling',
  'haft-sin princess',
  'haft-sin queen',
  'haft-sin beauty',
  'spring princess',
  'spring queen',
  'spring barbie',
  'spring beauty',
  'spring sweetheart',
  'spring angel',
  'sabzeh princess',
  'sabzeh queen',
  'tulip princess',
  'tulip queen',
  'goldfish princess',
  'goldfish queen',
  'painted egg princess',
  'Isfahan Nowruz princess',
  'Isfahan Nowruz queen',
  'Isfahan spring beauty',
  'Isfahan spring princess',
  'sal-e no princess',
  'sal-e no queen',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const NOWRUZ_EMOJIS = ['🌱', '🌷', '🪞', '🐟', '🥚', '✨', '💗', '💖', '👑', '🌸', '💐', '💅'];

const NOWRUZ_PRAISE_MESSAGES = [
  'Nowruz Mubarak, gorgeous 🌱👑',
  'Sal-e no, same beautiful girl 🌱💖',
  'Haft-sin is pretty, but you are prettier 🪞✨',
  'Nowruz queen 👑🌱',
  'Isfahan spring looks good on you 🌷👑',
  'Fresh start, fresh glow 🌱💖',
  'Sabzeh green, heart golden 🌱💛',
  'You are the whole spring table 🪞🌷',
  'Nowruz princess energy 👑🌱',
  'Azizam, new year new glow 🌱💖',
  'Spring queen, no contest 👑🌷',
  'Goldfish pretty, but you are prettier 🐟✨',
  'Painted egg sweet, prettier girl 🥚💖',
  'Nowruz beauty 🌱✨',
  'Isfahan Nowruz princess 👑🌷',
  'You bloom like spring 🌷💖',
  'Sweet as samanu 🍯💖',
  'Mirror, mirror, who is prettiest? You 🪞👑',
  'Fresh flowers, fresher girl 🌷✨',
  'Nowruz hottie 🌱💅',
  'Spring barbie 🌸💅',
  'Eshgham, you are the new year 🌱👑',
  'Jiggaram, spring is your season 🌷💖',
  'Pretty face, Nowruz glow 🪞✨',
  'You make spring look good 🌷👑',
  'Sabzeh sweet, queen strong 🌱👑',
  'Zendegim, new year and still the prettiest 🌱💖',
  'Nowruz queen with a golden heart 👑💛',
  'Flowers bloom for you 🌷👑',
  'Isfahan bridges and you, perfect 🌷👑',
  'Nowruz Mubarak, sweetheart 🌱💗',
  'Spring has your face 🌸✨',
  'New year, same baddest girl 🌱💅',
  'Pretty girl, pretty spring table 🪞🌷',
];

const SIZDAH_BEDAR_GREETING_TERMS = [
  'Sizdah Bedar princess',
  'Sizdah Bedar queen',
  'Sizdah Bedar barbie',
  'Sizdah Bedar beauty',
  'Sizdah Bedar sweetheart',
  'Nature Day princess',
  'Nature Day queen',
  'Nature Day beauty',
  'picnic princess',
  'picnic queen',
  'picnic barbie',
  'picnic beauty',
  'kite princess',
  'kite queen',
  'kite barbie',
  'spring picnic princess',
  'spring picnic queen',
  'park princess',
  'park queen',
  'meadow princess',
  'meadow queen',
  'river princess',
  'river queen',
  'Isfahan picnic princess',
  'Isfahan picnic queen',
  'Isfahan bridge princess',
  'butterfly princess',
  'flower princess',
  'flower queen',
  'spring sweetheart',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const SIZDAH_BEDAR_EMOJIS = ['🪁', '🧺', '🌿', '🌉', '🦋', '🌸', '✨', '💗', '💖', '👑', '🌊', '💅'];

const SIZDAH_BEDAR_PRAISE_MESSAGES = [
  'Sizdah Bedar, prettiest picnic 🌿👑',
  'Kite high, queen higher 🪁👑',
  'Nature Day hottie 🌿💅',
  'Spring picnic with the prettiest girl 🧺💖',
  'Isfahan bridge views and you 🌉👑',
  'Sizdah Bedar princess 👑🌿',
  'Sweetest picnic date 🧺💖',
  'Butterfly pretty 🦋✨',
  'Grass green, smile bright 🌿💖',
  'Sizdah Bedar beauty 🌿✨',
  'You make Nature Day look good 🌿💅',
  'Kite princess 🪁👑',
  'Flowers in your hair, sun on your face 🌸☀️',
  'Isfahan picnic queen 👑🧺',
  'Pretty face, park day 🌿💖',
  'Azizam, you are the whole spring 🌿👑',
  'Eshgham, prettiest girl at the picnic 🧺💖',
  'Jiggaram, nature looks good on you 🌿👑',
  'Zendegim, kite flying with the hottest girl 🪁💅',
  'Sizdah Bedar queen, no contest 👑🌿',
  'Green grass, golden girl 🌿✨',
  'Bridge and river and you 🌉💖',
  'You bloom like a meadow 🌸👑',
  'Spring picnic sweetheart 🧺💗',
  'Nature Day princess 🌿👸',
  'Kite queen, pretty face 🪁👑',
  'Sweet like spring air 🌿💖',
  'Lovely day, lovelier girl 🌸👑',
  'Water sparkling, you sparkling more 🌊✨',
  'Picnic blanket, princess energy 🧺👑',
  'Sizdah Bedar sweetheart 🌿💖',
  'You are the best part of nature 🌿👑',
];

const YALDA_GREETING_TERMS = [
  'Yalda princess',
  'Yalda queen',
  'Yalda barbie',
  'Yalda beauty',
  'Yalda sweetheart',
  'Yalda angel',
  'Yalda star',
  'Yalda darling',
  'pomegranate princess',
  'pomegranate queen',
  'pomegranate beauty',
  'watermelon princess',
  'watermelon queen',
  'candlelight princess',
  'candlelight queen',
  'candlelight beauty',
  'Hafez princess',
  'Hafez queen',
  'longest night princess',
  'longest night queen',
  'longest night beauty',
  'winter night princess',
  'winter night queen',
  'lantern princess',
  'lantern queen',
  'Isfahan Yalda princess',
  'Isfahan Yalda queen',
  'Isfahan Yalda beauty',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const YALDA_EMOJIS = ['🍎', '🍉', '🕯️', '📖', '🌙', '✨', '⭐', '💗', '💖', '👑', '🔥', '💅'];

const YALDA_PRAISE_MESSAGES = [
  'Yalda Mubarak, zendegim 🍎🕯️',
  'Sweetest pomegranate of the night 🍎💖',
  'Longest night, prettiest girl 🌙👑',
  'Yalda queen 🍉👑',
  'Candlelight looks good on you 🕯️✨',
  'Yalda hottie 🍎💅',
  'Hafez would write poems about you 📖👑',
  'Isfahan Yalda with you is perfect 🌙👑',
  'That body is tea, Yalda edition ☕🍎',
  'Pomegranate sweet, queen strong 🍎👑',
  'Yalda princess energy 🕯️👑',
  'Azizam, you light up the longest night 🕯️💖',
  'Eshgham, sweet as watermelon 🍉💖',
  'Jiggaram, prettiest girl of winter night 🌙👑',
  'Zendegim, Yalda is yours 🍎👑',
  'Candlelight and pretty face 🕯️💖',
  'Winter night hottie 🌙💅',
  'Yalda beauty, no contest 🍎✨',
  'Stars above, prettier girl below ⭐👑',
  'Longest night, warmest heart 🌙💖',
  'Sweet pomegranate, sweetest smile 🍎💖',
  'Yalda sweetheart 🕯️💗',
  'Hafez, candles and the prettiest girl 📖🕯️',
  'Isfahan Yalda queen 👑🌙',
  'Red fruit, glowing girl 🍎✨',
  'You are the whole Yalda table 🍉👑',
  'Yalda night, gorgeous girl 🌙💖',
  'Janam, sweetest night of the year 🍎👑',
  'Delbaram, candlelight queen 🕯️👑',
  'You make winter night look warm 🌙💖',
  'Pomegranate princess 🍎👸',
  'Yalda angel 🕯️👸',
  'Loveliest girl of the longest night 🌙👑',
];

const SADEH_GREETING_TERMS = [
  'Sadeh princess',
  'Sadeh queen',
  'Sadeh barbie',
  'Sadeh beauty',
  'Sadeh sweetheart',
  'Sadeh angel',
  'winter fire princess',
  'winter fire queen',
  'winter fire beauty',
  'firelight princess',
  'firelight queen',
  'bonfire princess',
  'bonfire queen',
  'bonfire beauty',
  'hearth princess',
  'hearth queen',
  'ember princess',
  'ember queen',
  'ember beauty',
  'sun wheel princess',
  'sun wheel queen',
  'midwinter princess',
  'midwinter queen',
  'midwinter beauty',
  'Isfahan Sadeh princess',
  'Isfahan Sadeh queen',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const SADEH_EMOJIS = ['🔥', '🌙', '⭐', '✨', '🧡', '❤️', '💗', '💖', '👑', '☀️', '🕯️', '💅'];

const SADEH_PRAISE_MESSAGES = [
  'Sadeh Mubarak 🔥👑',
  'Warmest fire, prettiest girl 🔥💖',
  'Winter fire hottie 🔥💅',
  'Sadeh princess 👑🔥',
  'You are the brightest flame 🔥✨',
  'Bonfire beauty 🔥👑',
  'Ember glow, gorgeous girl 🔥💖',
  'Midwinter queen 👑🌙',
  'Sadeh beauty ✨🔥',
  'Azizam, warmest heart of winter 🔥💖',
  'Eshgham, you light up the cold night 🔥🌙',
  'Jiggaram, firelight princess 🔥👑',
  'Zendegim, Sadeh queen 👑🔥',
  'Pretty face, fire glow 🔥✨',
  'Golden flames, golden girl 🔥👑',
  'You are the whole bonfire 🔥💅',
  'Winter night, warmest girl 🌙🔥',
  'Spark sweet, queen strong ✨👑',
  'Sadeh sweetheart 🔥💗',
  'Firelight looks good on you 🔥👑',
  'Sun wheel princess ☀️👑',
  'Hearth and home and pretty face 🔥💖',
  'You make winter warm 🔥💗',
  'Ember queen, no contest 👑🔥',
  'Sadeh hottie 🔥💅',
  'Janam, brightest spark of the night ✨🔥',
  'Delbaram, fire queen 👑🔥',
  'Burning bright, gorgeous girl 🔥✨',
  'Sadeh night, hottest girl 🌙💅',
  'You are the warmth of winter 🔥💖',
  'Flame princess, pretty smile 🔥👑',
];

const SEPANDARMAZGAN_GREETING_TERMS = [
  'Sepandarmazgan princess',
  'Sepandarmazgan queen',
  'Sepandarmazgan barbie',
  'Sepandarmazgan beauty',
  'Sepandarmazgan sweetheart',
  'Sepandarmazgan angel',
  'love day princess',
  'love day queen',
  'love day barbie',
  'love day beauty',
  'love day sweetheart',
  'rose princess',
  'rose queen',
  'rose barbie',
  'rose beauty',
  'rose sweetheart',
  'Persian love princess',
  'Persian love queen',
  'Persian rose beauty',
  'heart princess',
  'heart queen',
  'sweetheart princess',
  'sweetheart queen',
  'Isfahan rose princess',
  'Isfahan rose queen',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const SEPANDARMAZGAN_EMOJIS = ['🌹', '💗', '💖', '❤️', '💕', '✨', '👑', '🎁', '💌', '🕯️', '🌸', '💅'];

const SEPANDARMAZGAN_PRAISE_MESSAGES = [
  'Sepandarmazgan Mubarak, eshgham 💗',
  'Love day queen 👑🌹',
  'Prettiest rose 🌹💖',
  'Sepandarmazgan princess 👑💗',
  'Love day beauty 🌹✨',
  'Sweetest heart in the world 💗👑',
  'Rose princess, pretty face 🌹👸',
  'Azizam, you are love 💗👑',
  'Eshgham, sweetest girl alive 🌹💖',
  'Jiggaram, love day hottie 💗💅',
  'Zendegim, prettiest rose 🌹👑',
  'Love is you, gorgeous girl 💗✨',
  'Heart sweet, queen strong 💗👑',
  'You are the whole bouquet 🌹💅',
  'Love day sweetheart 💗💖',
  'Rose petal soft, queen strong 🌹👑',
  'Pretty face, loving heart 🌹💖',
  'Sepandarmazgan beauty ✨🌹',
  'Love day princess energy 👑💗',
  'Sweetest love letter 💌💖',
  'Janam, love day queen 👑💗',
  'Delbaram, rose of the day 🌹👑',
  'Love day glow 🌹✨',
  'You make love day look good 💗💅',
  'Heart of gold, face of an angel 💗👑',
  'Pink hearts for you 💕💖',
  'Sepandarmazgan sweetheart 🌹💗',
  'Love day princess, no contest 👑🌹',
  'Roses are pretty, you are prettier 🌹👑',
  'Sweetest smile, sweetest heart 🌹💖',
  'You are the whole love story 💌👑',
  'Gift wrapped in love 🎁💖',
];

const MEHREGAN_GREETING_TERMS = [
  'Mehregan princess',
  'Mehregan queen',
  'Mehregan barbie',
  'Mehregan beauty',
  'Mehregan sweetheart',
  'Mehregan angel',
  'Mehregan star',
  'autumn princess',
  'autumn queen',
  'autumn barbie',
  'autumn beauty',
  'autumn sweetheart',
  'autumn angel',
  'harvest princess',
  'harvest queen',
  'harvest beauty',
  'golden princess',
  'golden queen',
  'golden beauty',
  'golden girl',
  'amber princess',
  'amber queen',
  'amber beauty',
  'pomegranate princess',
  'pomegranate queen',
  'Persian autumn princess',
  'Persian autumn queen',
  'Isfahan autumn princess',
  'Isfahan autumn queen',
  'azizam',
  'eshgham',
  'jiggaram',
  'zendegim',
  'janam',
  'delbaram',
  'nazaninam',
  'pariam',
  'عزیزم',
  'عشقم',
  'جیگرم',
];

const MEHREGAN_EMOJIS = ['🍂', '🍁', '🌼', '✨', '🧡', '💛', '💗', '💖', '👑', '🍎', '🌾', '💅'];

const MEHREGAN_PRAISE_MESSAGES = [
  'Mehregan Mubarak, eshgham 🍂',
  'Autumn queen 🍁👑',
  'Golden like Mehr ✨👑',
  'Mehregan princess 👑🍂',
  'Harvest beauty 🍁✨',
  'Autumn glow, gorgeous girl 🍂💖',
  'Amber queen, no contest 👑🍁',
  'You are the prettiest leaf of autumn 🍁💖',
  'Mehregan sweetheart 🍂💗',
  'Golden girl, golden heart 🍁👑',
  'Azizam, autumn looks good on you 🍂💖',
  'Eshgham, harvest queen 🍁👑',
  'Jiggaram, golden beauty 🍂✨',
  'Zendegim, prettiest girl of autumn 🍁💅',
  'Pomegranate sweet, autumn queen 🍎👑',
  'Wheat golden, girl gorgeous 🌾👑',
  'You are the whole harvest 🍂👑',
  'Mehregan beauty, no contest 🍁✨',
  'Autumn hottie 🍁💅',
  'Marigold pretty, prettier girl 🌼💖',
  'Mehregan queen 👑🍂',
  'Sweet autumn smile 🍁💖',
  'Golden hour all autumn for you 🍂☀️',
  'You make autumn look warm 🍁💖',
  'Pretty face, autumn glow 🍂✨',
  'Janam, harvest sweetheart 🌾💗',
  'Delbaram, autumn princess 👑🍁',
  'Leaves falling, pretty girl glowing 🍂💖',
  'Mehregan star ✨🍁',
  'Persian autumn beauty 🍁👑',
  'You are the best part of autumn 🍂👑',
];

const PRAISE_MESSAGES = [
  'Slay queen 💅',
  'Slay, queen! 👑',
  'You are amazing ✨',
  'You are doing so well 💖',
  'That body is tea ☕✨',
  'Beautiful queen 👑',
  'Baddest girl 💅',
  'Baddest energy in the room 💅',
  'Main character energy ✨',
  'You ate that 💅',
  'Ate and left no crumbs 💅',
  'Look at you go, princess ✨',
  'You are glowing today 🌟',
  'Queen behaviour 👑',
  'Eat like the queen you are 👑',
  'You are doing amazing, sweetie 💗',
  'Gorgeous, as always ✨',
  'Pretty girl, pretty plate 💕',
  'That is a princess portion 👑',
  'Nourishing that gorgeous body 💖',
  'Snack queen 👑',
  'Too pretty to skip meals 💕',
  'Beautiful and well fed ✨',
  'Proud of you, princess 💖',
  'Killing it, gorgeous 🔥',
  'Little legend 💅',
  'Strawberry princess 🍓👑',
  'You deserve every bite 🍓',
  'One step closer, queen ✨',
  'Your body says thank you 💖',
  'Tea is served ☕',
  'Goddess mode: on ✨',
  'Pretty and powerful 👑',
  'You are the moment 💅',
  'Sweet like you 🍓',
  'That body is looking tea ☕✨',
  'That body is tea ☕🔥',
  'So sexy body 🔥',
  'Body tea, always ☕💅',
  'Body goals, honestly 🔥',
  'That figure is tea ☕🔥',
  'Serving body tea ☕✨',
  'Sexy body, sexy soul 🔥💖',
  'That body is a whole vibe 🔥',
  'Baddest body in the game 💅',
  'Waist is snatched, queen 💅',
  'Glow is unreal today ✨',
  'Body, face, everything on point 🔥',
  'Look at that body, tea ☕',
  'Curves and confidence 🔥',
  'That body is art 🎨✨',
  'Hot girl meal, hot girl energy 🔥',
  'Pretty face, tea body ☕💅',
  'Body looking tea, baddie 💅',
  'Fit, fine and fed 💖',
  'Body is bodying today 🔥',
  'Stunning from head to toe ✨',
  'That glow though 🌟',
  'Sexy and well fed 🔥',
  'Body tea, face gorgeous ☕💅',
  'Hottest girl in the room 🔥',
  'Pretty face, pretty everything ✨',
  'That pretty face though ✨',
  'Face card never declines 💅',
  'Face card: 100/100 ✨',
  'Pretty face, pretty soul 💗',
  'Pretty face, pretty body ✨',
  'Pretty body, pretty girl 💖',
  'Amazing figure, always 🔥',
  'That figure though 🔥',
  'Amazing figure, amazing girl 👑',
  'That booty is amazing 🍑🔥',
  'Amazing booty, always slaying 🍑💅',
  'Amazing legs, always 🔥',
  'Those legs though 🔥',
  'Legs for days 🔥👑',
  'Skin looking good always ✨',
  'Skin glowing like a star ⭐✨',
  'That skin though 🌸✨',
  'Good skin and good energy ✨',
  'Pretty face, tea body, good skin 🔥',
  'Face card, figure, legs — all amazing 👑',
  'Booty and legs on point 🔥',
  'Pretty face and amazing figure 👑💅',
  'Skin like a princess 🌸👸',
  'Pretty face princess 👸💗',
  'Pretty face, amazing figure, good skin — all her ✨',
  'Amazing figure, pretty face, glowing skin 👑',
  'Coffee in hand, queen energy ☕👑',
  'Coffee break queen ☕👑',
  'Coffee and compliments for you ☕💕',
  'Slay with a coffee in hand ☕💅',
  'You are the sunflower of the group 🌻💛',
  'Sunflower pretty, princess 🌻👸',
  'Pretty like sunflowers, strong like queens 🌻👑',
  'You are a whole bouquet of sunflowers 🌻💐',
  'Sunflowers and strawberries, all for you 🌻🍓',
  'Strawberry sweet and slaying 🍓💅',
  'Strawberry princess, pink dreams 🍓💗',
  'Sweet strawberry queen 🍓👑',
  'Pink is your colour 🌸💗',
  'Pink hearts for the queen 💗👑',
  'Pink princess energy 🌸👸',
  'Queen behaviour, slaying again 👑💅',
  'Budapest misses you 💗',
  'Budapest is not the same without you ✨',
  'Budapest still has not recovered from you 👑',
  'Budapest wishes you were back 🌻',
  'Budapest fell in love with you and misses you 💗',
  'Budapest keeps your seat warm 👑',
  'Budapest beauty queen 👑',
  'Budapest barbie 💗',
  'Budapest princess 👸🌸',
  'Prettier than the Parliament at night ✨👑',
  'Prettier than a Budapest sunset 🌇💗',
  'You outshine the Chain Bridge lights 🌉✨',
  'Even the Danube misses you 🌊💖',
  'Sunset on the Danube is jealous of you 🌅💅',
  'Buda and Pest both miss you 🌉👑',
  'Every street in Budapest remembers you ✨',
  'Ruin bar queen 🍸👑',
  'Even the goulash misses you 🍲💅',
  'Lángos just is not the same without you 🫓💖',
  'Chimney cake sweet, just like you 🥐💕',
  'Budapest has never had a view like you ✨',
  'You strolled through Budapest like a whole queen 👑',
  'Budapest has never hosted anyone hotter 🔥👑',
  'The hottest thing to ever visit Budapest 🔥',
  'Budapest’s favourite visitor ever 👑',
  'Best thing to ever happen to Budapest ✨',
  'Budapest was lucky to have you — and misses you 💖',
  'Budapest highlights: you, you and you ✨',
  'If Budapest had a queen, it would be you 👑',
  'Budapest’s hottest sight was you 🔥',
  'You left Budapest prettier than you found it ✨',
  'Budapest got lucky the day you visited 🍓💖',
  'Your face card works in Buda and in Pest ✨',
  'Baddest girl on both sides of the Danube 🔥👑',
  'Amazing legs, best Budapest walking tour ever 🔥',
  'Pretty face, amazing figure — Budapest’s finest 💖',
  'Nailed that meal, nailed the day 💅✨',
  'Star of the day ⭐👑',
  'Shining like the stars ⭐✨',
  'You are a star, princess ⭐👸',
  'Queen of the stars ⭐👑',
  'You are the favourite star ⭐💖',
  'Hearts all around you 💗💕',
  'That body is looking tea, queen ☕👑',
  'Body tea and coffee ☕🔥',
  'Eshgham, slay 💅',
  'Jiggaram, you are amazing ✨',
  'Zendegim, look at you go 💖',
  'Azizam, so proud of you 👑',
  'Janam, that body is tea ☕',
  'Delbaram, you are doing so well ✨',
  'Nazaninam, pretty girl 💕',
  'Pariam, slay queen 💅',
  'Salam zendegim, you did so well 💖',
  'Azizam, that body is tea ☕✨',
  'Jiggaram, sexy body 🔥',
  'Eshgham, body looking tea ☕💅',
  'Zendegim, hottest girl 🔥',
  'Janam, that figure is tea ☕💖',
  'Delbaram, body goals 🔥',
  'Eshgham, خوشگل و خوش‌اندام 😍',
  'جیگرم، اندامت عالیه 🔥',
  'عزیزم، هیکلت فوق‌العاده‌ست 🔥',
  'عشقم، خوشگل و خوش‌اندامی 😍',
  'زندگیم، ملکه‌ی خوش‌اندامم 👑',
  'جانم، خوشگل‌تر از همیشه ✨',
  'Jiggaram, coffee queen ☕👑',
  'Azizam, pretty face and pretty heart 💗',
  'Jiggaram, amazing figure 🔥',
  'Eshgham, صورت خوشگلت عالیه 😍',
  'Zendegim, هیکلت فوق‌العاده‌ست 🔥',
  'Janam, پاهات عالیه 👑',
  'Delbaram, پوستت می‌درخشه ✨',
  'عزیزم، صورتت خوشگل‌تر از ماهه 🌸',
  'جیگرم، بدنت خوشگله 💖',
  'عشقم، هیکلت عالیه 🔥',
  'زندگیم، پوستت همیشه عالیه ✨',
  'نازنینم، پاهات خوشگله 👑',
  'Jiggaram, باسنت عالیه 🍑🔥',
  'Azizam, you are a star ⭐💖',
  'Eshgham, pink hearts for you 💗🌸',
  'Zendegim, sunflower princess 🌻👸',
  'Azizam, بوداپست دلتنگته 💗',
  'Jiggaram, بوداپست هنوز دلتنگته 💗',
  'Eshgham, بوداپست با تو قشنگ‌تر بود 💗',
  'Eshgham, Budapest still talks about you ✨',
  'Zendegim, بوداپست هیچ‌وقت خوشگل‌تر از تو ندید ✨',
  'Janam, Budapest without you is just buildings ✨',
  'Delbaram, بوداپست و دانوب هنوز دلتنگتن 🌊💖',
  'Azizam, hottest thing Budapest ever saw 🔥',
  'Zendegim, hottest thing Budapest ever saw 🔥',
  'Jiggaram, Budapest queen 👑',
  'Azizam, Budapest bahane, you are the beauty ✨',
  'Delbaram, Budapest keeps waiting for you 👑',
  'Janam, بوداپست هم به زیبایی تو نیست 🌸',
  'عشقم، عالی بود ✨',
  'جیگرم، آفرین 💖',
  'زندگیم، داری عالی پیش میری 👑',
  'عزیزم، خوشگل و سیر 😍',
  'جانم، نوش جانت 💕',
  'دلبرم، ملکه‌ای 👑',
  'نازنینم، خیلی خوب بود ✨',
  'آفرین به عزیز دلم 💗',
  'خوشگلم، داری می‌درخشی 🌟',
  'قربونت برم، عالی بود 💖',
  'فدات شم، ملکه 💅',
];

function isPrincessTheme(theme) {
  const name = normalizeTheme(theme);
  return name === 'princess' || name === 'princess-dark';
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function greetingPeriod(hour) {
  if (hour < 5) return 'night';
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

function dayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

function easterSunday(year) {
  // Anonymous Gregorian computus (Meeus/Jones/Butcher), valid for every Gregorian year.
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function isKingsDayWindow(date) {
  const year = date.getFullYear();
  const april27 = new Date(year, 3, 27);
  // King's Day is 27 April, or 26 April when the 27th is a Sunday. Koningsnacht is the evening before.
  const observed = april27.getDay() === 0 ? new Date(year, 3, 26) : april27;
  const diff = dayNumber(date) - dayNumber(observed);
  return diff === -1 || diff === 0;
}

function jalaliDiv(a, b) {
  return Math.trunc(a / b);
}

function jalaliMod(a, b) {
  return a - Math.trunc(a / b) * b;
}

const JALALI_BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

function jalCal(jy) {
  // Jalali calendar break years (jalaali algorithm); valid for Solar Hijri years 1178-3177.
  const gy = jy + 621;
  let leapJ = -14;
  let jp = JALALI_BREAKS[0];
  let jump = 0;
  for (let i = 1; i < JALALI_BREAKS.length; i += 1) {
    const jm = JALALI_BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + jalaliDiv(jump, 33) * 8 + jalaliDiv(jalaliMod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ = leapJ + jalaliDiv(n, 33) * 8 + jalaliDiv(jalaliMod(n, 33) + 3, 4);
  if (jalaliMod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = jalaliDiv(gy, 4) - jalaliDiv((jalaliDiv(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + jalaliDiv(jump + 4, 33) * 33;
  let leap = jalaliMod(jalaliMod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}

function gregorianToDay(gy, gm, gd) {
  let d = jalaliDiv((gy + jalaliDiv(gm - 8, 6) + 100100) * 1461, 4) + jalaliDiv(153 * jalaliMod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - jalaliDiv(jalaliDiv(gy + 100100 + jalaliDiv(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function dayToGregorian(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + jalaliDiv(jalaliDiv(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = jalaliDiv(jalaliMod(j, 1461), 4) * 5 + 308;
  const gd = jalaliDiv(jalaliMod(i, 153), 5) + 1;
  const gm = jalaliMod(jalaliDiv(i, 153), 12) + 1;
  const gy = jalaliDiv(j, 1461) - 100100 + jalaliDiv(8 - gm, 6);
  return { gy, gm, gd };
}

function jalaliToDay(jy, jm, jd) {
  const r = jalCal(jy);
  return gregorianToDay(r.gy, 3, r.march) + (jm - 1) * 31 - jalaliDiv(jm, 7) * (jm - 7) + jd - 1;
}

function dayToJalali(jdn) {
  const gy = dayToGregorian(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = gregorianToDay(gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) return { jy, jm: 1 + jalaliDiv(k, 31), jd: jalaliMod(k, 31) + 1 };
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + jalaliDiv(k, 30), jd: jalaliMod(k, 30) + 1 };
}

function jalaliOf(date) {
  return dayToJalali(gregorianToDay(date.getFullYear(), date.getMonth() + 1, date.getDate()));
}

function nowruzDate(gy) {
  const g = dayToGregorian(jalaliToDay(gy - 621, 1, 1));
  return new Date(g.gy, g.gm - 1, g.gd);
}

function chaharshanbeSuriWindow(date) {
  // Last Wednesday before Nowruz, plus the Tuesday evening before it.
  const nowruz = nowruzDate(date.getFullYear());
  const lastWed = new Date(nowruz.getFullYear(), nowruz.getMonth(), nowruz.getDate());
  do {
    lastWed.setDate(lastWed.getDate() - 1);
  } while (lastWed.getDay() !== 3);
  const diff = dayNumber(date) - dayNumber(lastWed);
  return diff === -1 || diff === 0;
}

function seasonInfo(date) {
  const month = date.getMonth();
  const day = date.getDate();
  const year = date.getFullYear();
  // Priority: Koningsdag > Yalda > Christmas > New Year > Persian days > Easter > Lente > Zomer.
  if (isKingsDayWindow(date)) return { key: 'kings-day', year };
  const j = jalaliOf(date);
  // Yalda: night of 30 Azar and 1 Dey (around 20-21 December) wins over Christmas.
  if ((j.jm === 9 && j.jd === 30) || (j.jm === 10 && j.jd === 1)) return { key: 'yalda', year };
  if (month === 11 && day <= 26) return { key: 'christmas', year };
  if (month === 0 && day <= 15) return { key: 'new-year', year };
  if (j.jm === 11 && j.jd === 10) return { key: 'sadeh', year };
  if ((j.jm === 11 && j.jd === 29) || (j.jm === 12 && j.jd === 5)) return { key: 'sepandarmazgan', year };
  if (chaharshanbeSuriWindow(date)) return { key: 'chaharshanbe-suri', year };
  if (j.jm === 1 && j.jd <= 12) return { key: 'nowruz', year };
  if (j.jm === 1 && j.jd === 13) return { key: 'sizdah-bedar', year };
  if (j.jm === 7 && j.jd === 16) return { key: 'mehregan', year };
  if (month >= 2 && month <= 4) {
    const diff = dayNumber(date) - dayNumber(easterSunday(year));
    if (diff >= -2 && diff <= 1) return { key: 'easter', year };
  }
  if ((month === 2 && day >= 20) || month === 3 || month === 4) return { key: 'lente', year };
  if (month >= 5 && month <= 7) return { key: 'zomer', year };
  return null;
}

const SEASON_GREETINGS = {
  christmas: { terms: CHRISTMAS_GREETING_TERMS, emojis: CHRISTMAS_EMOJIS },
  'new-year': { terms: NEW_YEAR_GREETING_TERMS, emojis: NEW_YEAR_EMOJIS },
  'kings-day': { terms: KINGS_DAY_GREETING_TERMS, emojis: KINGS_DAY_EMOJIS },
  easter: { terms: EASTER_GREETING_TERMS, emojis: EASTER_EMOJIS },
  lente: { terms: LENTE_GREETING_TERMS, emojis: LENTE_EMOJIS },
  zomer: { terms: ZOMER_GREETING_TERMS, emojis: ZOMER_EMOJIS },
  'chaharshanbe-suri': { terms: CHAHARSHANBE_GREETING_TERMS, emojis: CHAHARSHANBE_EMOJIS },
  nowruz: { terms: NOWRUZ_GREETING_TERMS, emojis: NOWRUZ_EMOJIS },
  'sizdah-bedar': { terms: SIZDAH_BEDAR_GREETING_TERMS, emojis: SIZDAH_BEDAR_EMOJIS },
  yalda: { terms: YALDA_GREETING_TERMS, emojis: YALDA_EMOJIS },
  sadeh: { terms: SADEH_GREETING_TERMS, emojis: SADEH_EMOJIS },
  sepandarmazgan: { terms: SEPANDARMAZGAN_GREETING_TERMS, emojis: SEPANDARMAZGAN_EMOJIS },
  mehregan: { terms: MEHREGAN_GREETING_TERMS, emojis: MEHREGAN_EMOJIS },
};

const SEASON_PRAISE = {
  christmas: CHRISTMAS_PRAISE_MESSAGES,
  'new-year': NEW_YEAR_PRAISE_MESSAGES,
  'kings-day': KINGS_DAY_PRAISE_MESSAGES,
  easter: EASTER_PRAISE_MESSAGES,
  lente: LENTE_PRAISE_MESSAGES,
  zomer: ZOMER_PRAISE_MESSAGES,
  'chaharshanbe-suri': CHAHARSHANBE_PRAISE_MESSAGES,
  nowruz: NOWRUZ_PRAISE_MESSAGES,
  'sizdah-bedar': SIZDAH_BEDAR_PRAISE_MESSAGES,
  yalda: YALDA_PRAISE_MESSAGES,
  sadeh: SADEH_PRAISE_MESSAGES,
  sepandarmazgan: SEPANDARMAZGAN_PRAISE_MESSAGES,
  mehregan: MEHREGAN_PRAISE_MESSAGES,
};

const SEASON_MOTIFS = {
  christmas: [
    {
      rotate: true,
      paths:
        '<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 1M19 5l-3 1M5 19l3-1M19 19l-3-1"/>',
    },
    { rotate: false, paths: '<path d="M12 3 7.5 10H10l-4 6h12l-4-6h2.5L12 3zM12 16v5M9 21h6"/>' },
    {
      rotate: false,
      paths:
        '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1.5 5 1zM12 7c1.5-3 5-3 5-1s-3 1.5-5 1z"/>',
    },
    {
      rotate: true,
      paths:
        '<path d="M12 2v3M12 5c-3.3 0-6 3-6 7.5S8.7 21 12 21s6-4 6-8.5S15.3 5 12 5zM9.5 6.5h5M9 11c1-1.5 2-2.5 3-2.5"/>',
    },
    {
      rotate: true,
      paths: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7L12 3z"/>',
    },
    {
      rotate: false,
      paths: '<path d="M15 3a4 4 0 0 1 4 4v11a2 2 0 0 1-4 0V8a2 2 0 0 0-4 0v13M13 7h4M13 11h4M13 15h4"/>',
    },
  ],
  'new-year': [
    {
      rotate: true,
      paths:
        '<path d="M12 12V3M12 12l7-7M12 12h9M12 12l7 7M12 12v9M12 12l-7 7M12 12H3M12 12 5 5"/><circle cx="12" cy="3" r=".8"/><circle cx="19" cy="5" r=".8"/><circle cx="21" cy="12" r=".8"/><circle cx="19" cy="19" r=".8"/><circle cx="12" cy="21" r=".8"/><circle cx="5" cy="19" r=".8"/><circle cx="3" cy="12" r=".8"/><circle cx="5" cy="5" r=".8"/>',
    },
    {
      rotate: true,
      paths:
        '<path d="M12 2c.8 5.5 4.5 9.2 10 10-5.5.8-9.2 4.5-10 10-.8-5.5-4.5-9.2-10-10 5.5-.8 9.2-4.5 10-10z"/>',
    },
    {
      rotate: true,
      paths: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7L12 3z"/>',
    },
    {
      rotate: false,
      paths:
        '<path d="M4 20 9 9l6 6-11 5zM11.5 7.5l5 5M13 4l1 2.5M17.5 4.5 17 7M19.5 8l-2 1M16 10.5c1.5-1 3-2 4.5-2"/>',
    },
    {
      rotate: false,
      paths: '<path d="M8 3h6l-.8 6.5a2.2 2.2 0 0 1-4.4 0L8 3zM11 12v6M8 20h6M10 5.5h2"/>',
    },
  ],
  'kings-day': [
    { rotate: false, paths: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.5 10h-15L3 8zM6 21h12"/>' },
    { rotate: false, paths: '<path d="M6 3v18M6 4h12v9H6M6 7h12M6 10h12"/>' },
    {
      rotate: false,
      paths: '<path d="M12 3a5 5 0 0 1 5 5c0 3.2-3 6-5 7.5C10 14 7 11.2 7 8a5 5 0 0 1 5-5zM12 15.5V19M10 21c1.2 1 2.8 1 4 0"/>',
    },
    { rotate: true, paths: '<circle cx="12" cy="12" r="8.5"/><path d="M6.2 14.2c3.2-1.7 8.4-1.7 11.6 0"/>' },
    { rotate: false, paths: '<path d="M3 6h18M6 6l2 5 2-5M11 6l2 5 2-5M16 6l2 5 2-5"/>' },
    { rotate: false, paths: '<path d="M4 9h16v7H4zM4 12.5h16M8 9v7M16 9v7"/>' },
  ],
  easter: [
    {
      rotate: true,
      paths: '<path d="M12 3c3.6 0 6 5.2 6 9.2A6 6 0 0 1 6 12.2C6 8.2 8.4 3 12 3zM8 11c2.2-1.4 5.8-1.4 8 0M8.6 15.2c1.8-1 4.8-1 6.8 0"/>',
    },
    {
      rotate: false,
      paths: '<path d="M9 8C7.4 5.8 7.6 3 9 3s2 2.6 2 5M15 8c1.6-2.2 1.4-5 0-5s-2 2.6-2 5M7.5 13a4.5 4.5 0 0 1 9 0c0 3-2 5-4.5 5s-4.5-2-4.5-5zM10 12.2v.6M14 12.2v.6M11 15h2"/>',
    },
    {
      rotate: false,
      paths: '<circle cx="12" cy="13.5" r="5"/><path d="M12 8.5V6M9.5 6 12 4l2.5 2M10.2 13h.6M13.2 13h.6M10 15.5l2 1.6 2-1.6M7 13.5l-2.2-1M17 13.5l2.2-1M10.5 20l-1 1.5M13.5 20l1 1.5"/>',
    },
    { rotate: false, paths: '<path d="M4 10h16l-1.5 9h-13L4 10zM7 10a5 5 0 0 1 10 0M9 14v3M12 14v4M15 14v3"/>' },
    {
      rotate: true,
      paths: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5"/><circle cx="12" cy="12" r="3"/>',
    },
  ],
  lente: [
    {
      rotate: false,
      paths: '<path d="M12 21v-8M5.5 7c0 4.4 3 6.8 6.5 6.8S18.5 11.4 18.5 7c-1.8 0-3 1-4 2.3C13.6 7.3 12.8 6 12 5c-.8 1-1.6 2.3-2.5 4.3C8.5 8 7.3 7 5.5 7zM8.5 21h7"/>',
    },
    {
      rotate: true,
      paths: '<path d="M12 2l7 7-7 8-7-8 7-7zM12 17v5M12 9v4M9.5 4.5 12 7l2.5-2.5"/>',
    },
    {
      rotate: false,
      paths: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l2 7M15 9h2M11 5h2"/>',
    },
    {
      rotate: true,
      paths: '<path d="M12 12V7.5M12 12c-2-4-6-4-6-1s3 5 6 1zM12 12c2-4 6-4 6-1s-3 5-6 1zM12 12c-2 3-5 4-4 6s4 0 4-6zM12 12c2 3 5 4 4 6s-4 0-4-6z"/>',
    },
    {
      rotate: true,
      paths: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5"/><circle cx="12" cy="12" r="3"/>',
    },
    {
      rotate: false,
      paths: '<path d="M4 20C8 16 12 12 20 4M9 15l-1-4M13 11l4 1M12 12c-1-3 0-5 2-6M16 8c1-3 3-4 5-4"/>',
    },
  ],
  zomer: [
    {
      rotate: true,
      paths: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    },
    {
      rotate: false,
      paths: '<path d="M8 10a4 4 0 0 1 8 0M8 10h8l-4 10-4-10zM9.2 13c1.6 1 4 1 5.6 0M10.2 7.2c0-1.4 1.4-2 2.4-1.2 1-.8 2.4-.2 2.4 1.2"/>',
    },
    {
      rotate: true,
      paths: '<circle cx="12" cy="12" r="8"/><path d="M12 4c2.4 2.6 2.4 13.4 0 16M4.6 14c3.6-2.2 11.2-2.2 14.8 0M6.6 6.8c2.8 1.8 7.8 8.4 8.4 14.4"/>',
    },
    {
      rotate: false,
      paths: '<path d="M3 9h18M5 9c0 4 2 6 4.2 6S12 13 12 9M12 9c0 4 1.8 6 4.2 6S20.2 13 20.2 9"/>',
    },
    {
      rotate: true,
      paths: '<path d="M3 17a14 14 0 0 1 18-11L3 17zM8 14l1-2M12 11l1-2M16 8l1-2"/>',
    },
    {
      rotate: false,
      paths: '<path d="M7 6h10l-1.2 14H8.2L7 6zM7.6 10h8.8M10.5 10l1.5 10M13.5 10 12 20M10 4h4"/>',
    },
  ],
  'chaharshanbe-suri': [
    {
      rotate: false,
      paths: '<path d="M12 3c2.5 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.5 1 1.5 1.5 2 1 0-2-.5-4 1-5.5zM9 21h6"/>',
    },
    {
      rotate: true,
      paths: '<path d="M12 2c.8 5.5 4.5 9.2 10 10-5.5.8-9.2 4.5-10 10-.8-5.5-4.5-9.2-10-10 5.5-.8 9.2-4.5 10-10z"/>',
    },
    {
      rotate: true,
      paths: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7L12 3z"/>',
    },
    { rotate: false, paths: '<path d="M9 4h6M10 4v2M14 4v2M8 8h8l1 8H7l1-8zM12 8v8M9 21h6M12 16v5"/>' },
    {
      rotate: true,
      paths: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/><circle cx="12" cy="12" r="2"/>',
    },
    { rotate: false, paths: '<path d="M9 3v6M15 3v6M9 9h6v9a3 3 0 0 1-6 0V9zM11 13v2M13 13v2"/>' },
  ],
  nowruz: [
    {
      rotate: false,
      paths: '<path d="M12 21v-9M12 12c-3 0-5-2-5-5 3 0 5 2 5 5zM12 12c3 0 5-2 5-5-3 0-5 2-5 5zM8 21h8"/>',
    },
    {
      rotate: true,
      paths: '<path d="M12 3c3.6 0 6 5.2 6 9.2A6 6 0 0 1 6 12.2C6 8.2 8.4 3 12 3zM8 11c2.2-1.4 5.8-1.4 8 0M8.6 15.2c1.8-1 4.8-1 6.8 0"/>',
    },
    { rotate: false, paths: '<path d="M4 12c3-4 9-4 12 0-3 4-9 4-12 0zM16 12l4-3v6l-4-3zM7.5 11.5h.5"/>' },
    {
      rotate: false,
      paths: '<ellipse cx="12" cy="9" rx="5" ry="6"/><path d="M12 15v6M9.5 21h5M10 8c.8-1.2 2-1.8 3-1.8"/>',
    },
    {
      rotate: false,
      paths: '<path d="M5 21V9c0-3 3-5 7-5s7 2 7 5v12M3 21h18M9 21v-6c0-2 1.3-3.5 3-3.5s3 1.5 3 3.5v6M12 4v3"/>',
    },
    { rotate: false, paths: '<path d="M9 10h6v11H9zM12 10V7M12 4c1.5 1.5 1.5 3 0 3s-1.5-1.5 0-3zM8 21h8"/>' },
  ],
  'sizdah-bedar': [
    {
      rotate: true,
      paths: '<path d="M12 2l7 7-7 8-7-8 7-7zM12 17v5M12 9v4M9.5 4.5 12 7l2.5-2.5"/>',
    },
    { rotate: false, paths: '<path d="M4 10h16l-1.5 9h-13L4 10zM7 10a5 5 0 0 1 10 0M9 14v3M12 14v4M15 14v3"/>' },
    {
      rotate: false,
      paths: '<path d="M2 14h20M5 14v7M19 14v7M7 14c0-2 1.3-3 2.5-3s2.5 1 2.5 3M14 14c0-2 1.3-3 2.5-3s2.5 1 2.5 3M3 21h18M9.5 14v7M14.5 14v7"/>',
    },
    {
      rotate: true,
      paths: '<path d="M12 12V7.5M12 12c-2-4-6-4-6-1s3 5 6 1zM12 12c2-4 6-4 6-1s-3 5-6 1zM12 12c-2 3-5 4-4 6s4 0 4-6zM12 12c2 3 5 4 4 6s-4 0-4-6z"/>',
    },
    {
      rotate: false,
      paths: '<path d="M2 8c2.5-1.5 5-1.5 7.5 0s5 1.5 7.5 0 3-1 5 0M2 13c2.5-1.5 5-1.5 7.5 0s5 1.5 7.5 0 3-1 5 0M2 18c2.5-1.5 5-1.5 7.5 0s5 1.5 7.5 0 3-1 5 0"/>',
    },
    {
      rotate: false,
      paths: '<path d="M12 21v-9M12 12c-3 0-5-2-5-5 3 0 5 2 5 5zM12 12c3 0 5-2 5-5-3 0-5 2-5 5zM8 21h8"/>',
    },
  ],
  yalda: [
    {
      rotate: true,
      paths: '<circle cx="12" cy="14" r="7"/><path d="M9.5 7.5 12 4l2.5 3.5M10 7h4M10 12.5h.01M14 12.5h.01M12 15.5h.01M9.5 16.5h.01M14.5 16.5h.01M12 11h.01"/>',
    },
    { rotate: true, paths: '<path d="M3 17a14 14 0 0 1 18-11L3 17zM8 14l1-2M12 11l1-2M16 8l1-2"/>' },
    { rotate: false, paths: '<path d="M9 10h6v11H9zM12 10V7M12 4c1.5 1.5 1.5 3 0 3s-1.5-1.5 0-3zM8 21h8"/>' },
    {
      rotate: false,
      paths: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1V5zM12 6v14M7 9h2M15 9h2M7 12h2M15 12h2"/>',
    },
    { rotate: false, paths: '<path d="M9 4h6M10 4v2M14 4v2M8 8h8l1 8H7l1-8zM12 8v8M9 21h6M12 16v5"/>' },
    {
      rotate: true,
      paths: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7L12 3z"/>',
    },
  ],
  sadeh: [
    {
      rotate: false,
      paths: '<path d="M12 3c2.5 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.5 1 1.5 1.5 2 1 0-2-.5-4 1-5.5zM4 20l16-4M4 16l16 4"/>',
    },
    {
      rotate: false,
      paths: '<path d="M12 3c2.5 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.5 1 1.5 1.5 2 1 0-2-.5-4 1-5.5zM9 21h6"/>',
    },
    {
      rotate: true,
      paths: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    },
    { rotate: true, paths: '<path d="M15 3a8 8 0 1 0 6 12A7 7 0 0 1 15 3z"/>' },
    {
      rotate: true,
      paths: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7L12 3z"/>',
    },
    {
      rotate: true,
      paths: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/><circle cx="12" cy="12" r="2"/>',
    },
  ],
  sepandarmazgan: [
    {
      rotate: false,
      paths: '<circle cx="12" cy="9" r="5"/><path d="M12 6a3 3 0 1 1 0 6M12 14v7M9 18c1.5 1.5 4.5 1.5 6 0"/>',
    },
    {
      rotate: false,
      paths: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    },
    { rotate: false, paths: '<path d="M3 6h18v12H3zM3 6l9 7 9-7"/>' },
    { rotate: false, paths: '<path d="M9 10h6v11H9zM12 10V7M12 4c1.5 1.5 1.5 3 0 3s-1.5-1.5 0-3zM8 21h8"/>' },
    {
      rotate: false,
      paths: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1.5 5 1zM12 7c1.5-3 5-3 5-1s-3 1.5-5 1z"/>',
    },
    {
      rotate: true,
      paths: '<path d="M12 2c.8 5.5 4.5 9.2 10 10-5.5.8-9.2 4.5-10 10-.8-5.5-4.5-9.2-10-10 5.5-.8 9.2-4.5 10-10z"/>',
    },
  ],
  mehregan: [
    { rotate: true, paths: '<path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14zM5 19l9-9"/>' },
    {
      rotate: true,
      paths: '<circle cx="12" cy="14" r="7"/><path d="M9.5 7.5 12 4l2.5 3.5M10 7h4M10 12.5h.01M14 12.5h.01M12 15.5h.01M9.5 16.5h.01M14.5 16.5h.01M12 11h.01"/>',
    },
    {
      rotate: true,
      paths: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5"/><circle cx="12" cy="12" r="3"/>',
    },
    {
      rotate: true,
      paths: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    },
    { rotate: false, paths: '<path d="M4 10h16l-1.5 9h-13L4 10zM7 10a5 5 0 0 1 10 0M9 14v3M12 14v4M15 14v3"/>' },
    {
      rotate: false,
      paths: '<path d="M12 21V7M12 9c-2 0-3-1.5-3-3 2 0 3 1.5 3 3zM12 9c2 0 3-1.5 3-3-2 0-3 1.5-3 3zM12 13c-2 0-3-1.5-3-3 2 0 3 1.5 3 3zM12 13c2 0 3-1.5 3-3-2 0-3 1.5-3 3zM12 17c-2 0-3-1.5-3-3 2 0 3 1.5 3 3zM12 17c2 0 3-1.5 3-3-2 0-3 1.5-3 3z"/>',
    },
  ],
};

const SEASON_MOTIF_COLORS = {
  christmas: ['#dc2626', '#16a34a', '#ef4444', '#15803d', '#b91c1c', '#22c55e'],
  'new-year': ['#f59e0b', '#6366f1', '#c4b5fd', '#f472b6', '#fbbf24', '#94a3b8'],
  'kings-day': ['#f97316', '#2563eb', '#fb923c', '#ef4444', '#facc15', '#ec4899'],
  easter: ['#f472b6', '#fbbf24', '#a78bfa', '#34d399', '#fb923c', '#60a5fa'],
  lente: ['#f472b6', '#f59e0b', '#22c55e', '#38bdf8', '#fb7185', '#eab308'],
  zomer: ['#f59e0b', '#38bdf8', '#fb7185', '#facc15', '#fb923c', '#34d399'],
  'chaharshanbe-suri': ['#ef4444', '#f97316', '#facc15', '#b91c1c', '#fb923c', '#f59e0b'],
  nowruz: ['#16a34a', '#0ea5e9', '#f472b6', '#f59e0b', '#ec4899', '#facc15'],
  'sizdah-bedar': ['#16a34a', '#0ea5e9', '#f59e0b', '#fb7185', '#22c55e', '#38bdf8'],
  yalda: ['#be123c', '#f59e0b', '#6366f1', '#e11d48', '#fbbf24', '#fb7185'],
  sadeh: ['#f97316', '#f59e0b', '#ef4444', '#6366f1', '#fbbf24', '#fb923c'],
  sepandarmazgan: ['#e11d48', '#ec4899', '#f472b6', '#f59e0b', '#fb7185', '#be123c'],
  mehregan: ['#b45309', '#f59e0b', '#dc2626', '#d97706', '#eab308', '#fb7185'],
};

const SEASON_BULB_COLORS = {
  christmas: ['#ef4444', '#16a34a', '#dc2626', '#22c55e', '#f87171', '#4ade80'],
  'new-year': ['#fbbf24', '#fde68a', '#94a3b8', '#6366f1', '#c4b5fd', '#f472b6'],
  'kings-day': ['#f97316', '#2563eb', '#fb923c', '#60a5fa', '#ef4444', '#facc15'],
  easter: ['#f9a8d4', '#fde68a', '#c4b5fd', '#86efac', '#fbcfe8', '#a5b4fc'],
  lente: ['#f472b6', '#f59e0b', '#fb7185', '#34d399', '#eab308', '#f9a8d4'],
  zomer: ['#facc15', '#38bdf8', '#fb923c', '#f472b6', '#4ade80', '#fde047'],
  'chaharshanbe-suri': ['#ef4444', '#f97316', '#facc15', '#fb923c', '#fde68a', '#dc2626'],
  nowruz: ['#22c55e', '#38bdf8', '#f472b6', '#facc15', '#86efac', '#f9a8d4'],
  'sizdah-bedar': ['#4ade80', '#38bdf8', '#facc15', '#fb923c', '#86efac', '#f9a8d4'],
  yalda: ['#e11d48', '#fbbf24', '#fb7185', '#6366f1', '#fde68a', '#f59e0b'],
  sadeh: ['#f97316', '#facc15', '#6366f1', '#fb923c', '#ef4444', '#fde68a'],
  sepandarmazgan: ['#f472b6', '#fb7185', '#f9a8d4', '#e11d48', '#fbbf24', '#fbcfe8'],
  mehregan: ['#f59e0b', '#b45309', '#facc15', '#fb923c', '#ef4444', '#fde68a'],
};

function pickSeasonSpot(radius, placed, width, height, gap) {
  const minX = Math.min(radius, width / 2);
  const maxX = Math.max(width - radius, width / 2);
  const minY = Math.min(radius, height / 2);
  const maxY = Math.max(height - radius, height / 2);
  const fits = (cx, cy) => placed.every((p) => Math.hypot(p.cx - cx, p.cy - cy) >= p.radius + radius + gap);
  for (let tries = 0; tries < 500; tries++) {
    const cx = minX + Math.random() * (maxX - minX);
    const cy = minY + Math.random() * (maxY - minY);
    if (fits(cx, cy)) return { cx, cy };
  }
  for (let cy = minY; cy <= maxY + 0.01; cy += 8) {
    for (let cx = minX; cx <= maxX + 0.01; cx += 8) {
      if (fits(cx, cy)) return { cx, cy };
    }
  }
  return null;
}

function buildSeasonBackdrop(season) {
  const motifs = SEASON_MOTIFS[season];
  const colors = SEASON_MOTIF_COLORS[season];
  const width = window.innerWidth || 390;
  const height = window.innerHeight || 844;
  const gap = 12;
  const placed = [];
  const pieces = [];
  for (let i = 0; i < 7; i++) {
    const motif = randomFrom(motifs);
    // Each motif's rotated bounding circle must clear the others by `gap`, so they never overlap.
    let size = 52 + Math.round(Math.random() * 48);
    let spot = null;
    for (let shrink = 0; shrink < 3 && !spot; shrink++) {
      const radius = (size / 2) * Math.SQRT2;
      const found = pickSeasonSpot(radius, placed, width, height, gap);
      if (found) spot = { cx: found.cx, cy: found.cy, radius, size };
      else size = Math.max(36, size - 18);
    }
    if (!spot) continue;
    placed.push(spot);
    const color = randomFrom(colors);
    const angle = motif.rotate ? Math.round(Math.random() * 360) : Math.round((Math.random() - 0.5) * 50);
    pieces.push(
      `<svg class="season-motif" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="left:${spot.cx.toFixed(1)}px;top:${spot.cy.toFixed(1)}px;width:${spot.size}px;height:${spot.size}px;transform:translate(-50%,-50%) rotate(${angle}deg)">${motif.paths}</svg>`
    );
  }
  return pieces.join('');
}

function bulbColours(season, count) {
  if (season === 'christmas') {
    // Alternate red and green shades so there is never a run of one colour.
    const reds = ['#ef4444', '#dc2626', '#f87171'];
    const greens = ['#16a34a', '#22c55e', '#4ade80'];
    const redFirst = Math.random() < 0.5;
    return Array.from({ length: count }, (_, i) => ((i % 2 === 0) === redFirst ? randomFrom(reds) : randomFrom(greens)));
  }
  const palette = SEASON_BULB_COLORS[season];
  const sequence = [];
  for (let i = 0; i < count; i++) {
    let color = randomFrom(palette);
    // Never put the same bulb colour twice in a row; the rest stays random.
    if (i > 0) {
      while (color === sequence[i - 1]) color = randomFrom(palette);
    }
    sequence.push(color);
  }
  return sequence;
}

function buildSeasonGarland(season) {
  const count = 13;
  const colors = bulbColours(season, count);
  const bulbs = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    // Quadratic curve matching the wire path M0 3 Q50 15 100 3 so bulbs hang from the wire.
    const wireY = 3 * ((1 - t) * (1 - t) + t * t) + 30 * t * (1 - t);
    bulbs.push(
      `<span class="season-bulb" style="left:${(t * 100).toFixed(2)}%;top:${(wireY + 1.5).toFixed(1)}px;--bulb:${colors[i]};animation-delay:${(Math.random() * 2.6).toFixed(2)}s"></span>`
    );
  }
  return (
    '<svg class="season-wire" viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M0 3 Q50 15 100 3" vector-effect="non-scaling-stroke"/></svg>' +
    bulbs.join('')
  );
}

let seasonSignature = '';
let seasonDims = { w: 0, h: 0 };

function updateSeason() {
  if (!el.seasonGarland || !el.seasonBackdrop) return;
  const season = seasonInfo(new Date());
  const signature = season ? `${season.key}${season.year}` : 'none';
  const w = window.innerWidth || 390;
  const h = window.innerHeight || 844;
  // Re-lay out on real viewport changes (rotation, window resize) but ignore small browser-bar shifts.
  const resized = Math.abs(w - seasonDims.w) > 24 || Math.abs(h - seasonDims.h) > 120;
  if (signature === seasonSignature && !resized) return;
  seasonSignature = signature;
  seasonDims = { w, h };
  if (!season) {
    el.seasonGarland.hidden = true;
    el.seasonBackdrop.hidden = true;
    el.seasonGarland.innerHTML = '';
    el.seasonBackdrop.innerHTML = '';
    return;
  }
  el.seasonBackdrop.innerHTML = buildSeasonBackdrop(season.key);
  el.seasonGarland.innerHTML = buildSeasonGarland(season.key);
  el.seasonBackdrop.hidden = false;
  el.seasonGarland.hidden = false;
}

let greetingSignature = '';

function pickGreeting(date) {
  const now = date || new Date();
  const opener = randomFrom(GREETING_OPENERS[greetingPeriod(now.getHours())]);
  const season = seasonInfo(now);
  const set = season ? SEASON_GREETINGS[season.key] : null;
  if (set) {
    const term = randomFrom(set.terms).replace('{year}', String(season.year));
    return `${opener} ${term} ${randomFrom(set.emojis)}`;
  }
  return `${opener} ${randomFrom(GREETING_TERMS)} ${randomFrom(GREETING_EMOJIS)}`;
}

function praiseMessage() {
  const season = seasonInfo(new Date());
  // King's Day is orange for everyone, so its praise is forced for every theme too.
  if (season && season.key === 'kings-day') return randomFrom(SEASON_PRAISE['kings-day']);
  if (!isPrincessTheme(settings.theme)) return 'Meal saved';
  if (season) return randomFrom(SEASON_PRAISE[season.key]).replace('{year}', String(season.year));
  return randomFrom(PRAISE_MESSAGES);
}

function updateGreeting(theme) {
  const activeTheme = normalizeTheme(theme === undefined ? settings.theme : theme);
  const now = new Date();
  const season = seasonInfo(now);
  // Forced greeting on King's Day, even for the Demon theme.
  if (!(season && season.key === 'kings-day') && !isPrincessTheme(activeTheme)) {
    el.greeting.hidden = true;
    el.greeting.textContent = '';
    greetingSignature = '';
    return;
  }
  const signature = `${greetingPeriod(now.getHours())}|${activeTheme}|${season ? `${season.key}${season.year}` : 'none'}`;
  if (signature !== greetingSignature) {
    el.greeting.textContent = pickGreeting(now);
    greetingSignature = signature;
  }
  el.greeting.hidden = false;
}

const MAX_IMAGE_EDGE = 800;
const JPEG_QUALITY = 0.8;
const API_TIMEOUT_MS = 90000;

const LIMITS = {
  mealName: 80,
  ingredient: 80,
  ingredients: 20,
  calories: 20000,
  macro: 2000,
  targetCalories: 20000,
  targetMacro: 2000,
  apiKey: 500,
  baseUrl: 300,
  model: 120,
  description: 600,
  id: 100,
  date: 40,
};

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MIN_DATE_KEY = '1970-01-01';

const SAVED_AT_KEY = 'calorietracker.savedAt.v1';
const MIRROR_DB = 'calorietracker-mirror';
const MIRROR_STORE = 'kv';
const MIRROR_KEY = 'snapshot';
const MIRROR_CACHE = 'calorietracker-mirror';
const MIRROR_CACHE_URL = '__calorietracker_mirror__';

const PROMPT = [
  'You are a nutrition estimation assistant.',
  'Identify the meal and estimate its nutrition. Be realistic and conservative.',
  'Respond with ONLY a valid JSON object, no markdown, no commentary, using exactly these keys:',
  '{"meal_name": string, "estimated_calories": number, "protein_g": number, "carbs_g": number, "fat_g": number, "ingredients": string[]}',
  'estimated_calories is the total kcal for the portion shown. The macro values are total grams. ingredients lists the visible ingredients as short strings.',
].join('\n');

const $ = (id) => document.getElementById(id);

const el = {
  app: document.querySelector('.app'),
  installBtn: $('installBtn'),
  settingsBtn: $('settingsBtn'),
  iosHint: $('iosHint'),
  iosHintDismiss: $('iosHintDismiss'),
  prevDay: $('prevDay'),
  nextDay: $('nextDay'),
  dateLabel: $('dateLabel'),
  dateSub: $('dateSub'),
  todayBtn: $('todayBtn'),
  meterCal: $('meterCal'),
  meterPro: $('meterPro'),
  meterCarb: $('meterCarb'),
  meterFat: $('meterFat'),
  calValue: $('calValue'),
  proValue: $('proValue'),
  carbValue: $('carbValue'),
  fatValue: $('fatValue'),
  calBar: $('calBar'),
  proBar: $('proBar'),
  carbBar: $('carbBar'),
  fatBar: $('fatBar'),
  calSub: $('calSub'),
  proSub: $('proSub'),
  photoInput: $('photoInput'),
  cameraInput: $('cameraInput'),
  textLogBtn: $('textLogBtn'),
  mealList: $('mealList'),
  emptyState: $('emptyState'),
  editorDialog: $('editorDialog'),
  editorForm: $('editorForm'),
  editorTitle: $('editorTitle'),
  editorClose: $('editorClose'),
  editorCancel: $('editorCancel'),
  editorSave: $('editorSave'),
  editorBusy: $('editorBusy'),
  editorBusyText: $('editorBusyText'),
  editorError: $('editorError'),
  editorErrorText: $('editorErrorText'),
  retryBtn: $('retryBtn'),
  editorPreview: $('editorPreview'),
  fName: $('fName'),
  fCal: $('fCal'),
  fPro: $('fPro'),
  fCarb: $('fCarb'),
  fFat: $('fFat'),
  fIng: $('fIng'),
  textDialog: $('textDialog'),
  textForm: $('textForm'),
  textTitle: $('textTitle'),
  textClose: $('textClose'),
  textCancel: $('textCancel'),
  textInput: $('textInput'),
  textAnalyze: $('textAnalyze'),
  settingsDialog: $('settingsDialog'),
  settingsForm: $('settingsForm'),
  settingsClose: $('settingsClose'),
  settingsCancel: $('settingsCancel'),
  sApiKey: $('sApiKey'),
  sBaseUrl: $('sBaseUrl'),
  sModel: $('sModel'),
  sCal: $('sCal'),
  sPro: $('sPro'),
  sCarb: $('sCarb'),
  sFat: $('sFat'),
  exportBtn: $('exportBtn'),
  importBtn: $('importBtn'),
  importInput: $('importInput'),
  installHint: $('installHint'),
  toast: $('toast'),
  themeLockHint: $('themeLockHint'),
  greeting: $('greeting'),
  seasonGarland: $('seasonGarland'),
  seasonBackdrop: $('seasonBackdrop'),
  monthBtn: $('monthBtn'),
  dayView: $('dayView'),
  monthView: $('monthView'),
  monthLabel: $('monthLabel'),
  monthSub: $('monthSub'),
  prevMonth: $('prevMonth'),
  nextMonth: $('nextMonth'),
  thisMonthBtn: $('thisMonthBtn'),
  monthBack: $('monthBack'),
  weekdayRow: $('weekdayRow'),
  monthGrid: $('monthGrid'),
  sumLogged: $('sumLogged'),
  sumAvg: $('sumAvg'),
  sumOnTarget: $('sumOnTarget'),
  sumNet: $('sumNet'),
};

function normalizeTheme(value) {
  if (value === 'princess-dark') return 'princess-dark';
  if (value === 'black-red' || value === 'midnight') return 'black-red';
  return 'princess';
}

function isKingsDayActive(date) {
  const season = seasonInfo(date || new Date());
  return Boolean(season && season.key === 'kings-day');
}

function syncThemeLock(forced) {
  document.querySelectorAll('input[name="theme"]').forEach((radio) => {
    radio.disabled = forced;
  });
  if (el.themeLockHint) el.themeLockHint.hidden = !forced;
}

function applyTheme(theme) {
  // On King's Day every theme is orange and cannot be changed.
  const forcedOrange = isKingsDayActive();
  const name = forcedOrange ? 'orange' : normalizeTheme(theme);
  document.documentElement.dataset.theme = name;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[name]);
  syncThemeLock(forcedOrange);
  updateGreeting(forcedOrange ? 'princess' : name);
}

let settings = loadSettings();
let log = loadLog();
let currentDate = todayKey();
let lastToday = todayKey();
let view = 'day';
let monthCursor = monthStart(new Date());
let editor = { source: null, dataUrl: null, description: null, busy: false, editingId: null };
let deferredPrompt = null;
let toastTimer = 0;

function monthStart(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/* ---------- persistence ---------- */

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {};
    const targets = raw.targets && typeof raw.targets === 'object' ? raw.targets : {};
    return {
      ...clone(DEFAULT_SETTINGS),
      ...raw,
      apiKey: String(raw.apiKey || '').slice(0, LIMITS.apiKey),
      baseUrl: String(raw.baseUrl || '').slice(0, LIMITS.baseUrl),
      model: String(raw.model || '').slice(0, LIMITS.model),
      theme: normalizeTheme(raw.theme),
      targets: {
        calories: positiveOr(targets.calories, DEFAULT_SETTINGS.targets.calories, LIMITS.targetCalories),
        protein: positiveOr(targets.protein, DEFAULT_SETTINGS.targets.protein, LIMITS.targetMacro),
        carbs: positiveOr(targets.carbs, DEFAULT_SETTINGS.targets.carbs, LIMITS.targetMacro),
        fat: positiveOr(targets.fat, DEFAULT_SETTINGS.targets.fat, LIMITS.targetMacro),
      },
    };
  } catch {
    return clone(DEFAULT_SETTINGS);
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    touchSavedAt();
  } catch {
    toast('Could not save settings: storage is full or blocked.');
  }
  scheduleMirror();
}

function loadLog() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

function saveLog() {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(log));
    touchSavedAt();
  } catch {
    toast('Could not save the meal: storage is full or blocked.');
  }
  scheduleMirror();
}

/* ---------- automatic backup mirror (IndexedDB + Cache Storage) ---------- */

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function touchSavedAt() {
  storageSet(SAVED_AT_KEY, String(Date.now()));
}

function validSnapshot(snapshot) {
  return Boolean(
    snapshot &&
      typeof snapshot === 'object' &&
      typeof snapshot.savedAt === 'number' &&
      Number.isFinite(snapshot.savedAt) &&
      snapshot.log &&
      typeof snapshot.log === 'object' &&
      !Array.isArray(snapshot.log)
  );
}

function snapshotMealCount(snapshot) {
  return Object.values(snapshot.log).reduce((sum, meals) => sum + (Array.isArray(meals) ? meals.length : 0), 0);
}

function openMirrorDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('no indexedDB'));
      return;
    }
    let request;
    try {
      request = indexedDB.open(MIRROR_DB, 1);
    } catch (err) {
      reject(err);
      return;
    }
    request.onupgradeneeded = () => {
      try {
        if (!request.result.objectStoreNames.contains(MIRROR_STORE)) request.result.createObjectStore(MIRROR_STORE);
      } catch {
        /* ignore */
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('indexedDB open failed'));
    request.onblocked = () => reject(new Error('indexedDB blocked'));
  });
}

function idbAccess(mode, action) {
  return openMirrorDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        let tx;
        let request;
        try {
          tx = db.transaction(MIRROR_STORE, mode);
          request = action(tx.objectStore(MIRROR_STORE));
        } catch (err) {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          reject(err);
          return;
        }
        let result;
        request.onsuccess = () => {
          result = request.result;
        };
        request.onerror = () => {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          reject(request.error || new Error('idb request failed'));
        };
        tx.oncomplete = () => {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          resolve(result);
        };
        tx.onerror = () => {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          reject(tx.error || new Error('idb tx failed'));
        };
        tx.onabort = () => {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          reject(tx.error || new Error('idb tx aborted'));
        };
      })
  );
}

async function cacheWriteSnapshot(snapshot) {
  if (typeof caches === 'undefined') return;
  const cache = await caches.open(MIRROR_CACHE);
  await cache.put(MIRROR_CACHE_URL, new Response(JSON.stringify(snapshot), { headers: { 'Content-Type': 'application/json' } }));
}

async function cacheReadSnapshot() {
  if (typeof caches === 'undefined') return null;
  const cache = await caches.open(MIRROR_CACHE);
  const response = await cache.match(MIRROR_CACHE_URL);
  if (!response) return null;
  const data = await response.json();
  return validSnapshot(data) ? data : null;
}

let mirrorTimer = 0;
let mirrorWriting = false;
let mirrorPending = false;
let restoredFromMirror = false;

function buildSnapshot() {
  let savedAt = Number(storageGet(SAVED_AT_KEY) || 0);
  if (!Number.isFinite(savedAt) || savedAt <= 0) savedAt = Date.now();
  storageSet(SAVED_AT_KEY, String(savedAt));
  return { savedAt, log, settings };
}

async function writeMirror() {
  if (mirrorWriting) {
    mirrorPending = true;
    return;
  }
  mirrorWriting = true;
  try {
    const snapshot = buildSnapshot();
    await Promise.allSettled([
      idbAccess('readwrite', (store) => store.put(snapshot, MIRROR_KEY)),
      cacheWriteSnapshot(snapshot),
    ]);
  } catch {
    /* mirror failures must never break the app */
  }
  mirrorWriting = false;
  if (mirrorPending) {
    mirrorPending = false;
    scheduleMirror();
  }
}

function scheduleMirror() {
  clearTimeout(mirrorTimer);
  mirrorTimer = setTimeout(() => {
    mirrorTimer = 0;
    writeMirror();
  }, 120);
}

async function restoreFromMirror() {
  const candidates = [];
  try {
    const idbSnapshot = await idbAccess('readonly', (store) => store.get(MIRROR_KEY));
    if (validSnapshot(idbSnapshot)) candidates.push(idbSnapshot);
  } catch {
    /* ignore */
  }
  try {
    const cacheSnapshot = await cacheReadSnapshot();
    if (cacheSnapshot) candidates.push(cacheSnapshot);
  } catch {
    /* ignore */
  }
  if (!candidates.length) return;
  candidates.sort((a, b) => b.savedAt - a.savedAt);
  const newest = candidates[0];

  const localSavedAt = Number(storageGet(SAVED_AT_KEY) || 0) || 0;
  const localHasMeals = Object.values(loadLog()).some((meals) => Array.isArray(meals) && meals.length > 0);
  const shouldRestore = newest.savedAt > localSavedAt || (!localHasMeals && snapshotMealCount(newest) > 0);
  if (!shouldRestore) return;

  storageSet(LOG_KEY, JSON.stringify(newest.log));
  if (newest.settings && typeof newest.settings === 'object') storageSet(SETTINGS_KEY, JSON.stringify(newest.settings));
  storageSet(SAVED_AT_KEY, String(newest.savedAt));
  settings = loadSettings();
  log = loadLog();
  restoredFromMirror = true;
}

function requestPersistentStorage() {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().catch(() => {});
    }
  } catch {
    /* ignore */
  }
}

/* ---------- dates ---------- */

function keyOf(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function isValidDateKey(key) {
  if (typeof key !== 'string' || !DATE_KEY_RE.test(key)) return false;
  return keyOf(parseKey(key)) === key;
}

function todayKey() {
  return keyOf(new Date());
}

function shiftKey(key, delta) {
  const date = parseKey(key);
  date.setDate(date.getDate() + delta);
  return keyOf(date);
}

function dateLabel(key) {
  const today = todayKey();
  if (key === today) return 'Today';
  if (key === shiftKey(today, -1)) return 'Yesterday';
  if (key === shiftKey(today, 1)) return 'Tomorrow';
  return parseKey(key).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

function dateSubLabel(key) {
  return parseKey(key).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/* ---------- rendering ---------- */

function mealsFor(key) {
  const meals = log[key];
  return Array.isArray(meals) ? meals : [];
}

function sumMeals(meals) {
  return meals.reduce(
    (acc, meal) => {
      acc.calories += safeNumber(meal.calories, LIMITS.calories);
      acc.protein += safeNumber(meal.protein, LIMITS.macro);
      acc.carbs += safeNumber(meal.carbs, LIMITS.macro);
      acc.fat += safeNumber(meal.fat, LIMITS.macro);
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

function setMeter(meterEl, barEl, valueEl, subEl, value, target, unit, decimals) {
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : value > 0 ? 100 : 0;
  barEl.style.width = `${pct}%`;
  valueEl.textContent = `${formatNumber(value, decimals)} / ${formatNumber(target, decimals)} ${unit}`;
  meterEl.classList.toggle('over', target > 0 && value > target);
  if (subEl) {
    if (target <= 0) {
      subEl.textContent = '';
    } else if (value > target) {
      subEl.textContent = `${formatNumber(value - target, decimals)} ${unit} over`;
    } else {
      subEl.textContent = `${formatNumber(target - value, decimals)} ${unit} left`;
    }
  }
}

function formatNumber(value, decimals) {
  const safe = Number.isFinite(value) ? value : 0;
  const rounded = decimals ? Math.round(safe * 10) / 10 : Math.round(safe);
  return String(rounded);
}

function renderDate() {
  el.dateLabel.textContent = dateLabel(currentDate);
  el.dateSub.textContent = dateSubLabel(currentDate);
  el.todayBtn.hidden = currentDate === todayKey();
  el.nextDay.disabled = currentDate >= todayKey();
  updateSeason();
  updateGreeting();
}

function renderProgress() {
  const totals = sumMeals(mealsFor(currentDate));
  const targets = settings.targets;
  setMeter(el.meterCal, el.calBar, el.calValue, el.calSub, totals.calories, Number(targets.calories) || 0, 'kcal', 0);
  setMeter(el.meterPro, el.proBar, el.proValue, el.proSub, totals.protein, Number(targets.protein) || 0, 'g', 1);
  setMeter(el.meterCarb, el.carbBar, el.carbValue, null, totals.carbs, Number(targets.carbs) || 0, 'g', 1);
  setMeter(el.meterFat, el.fatBar, el.fatValue, null, totals.fat, Number(targets.fat) || 0, 'g', 1);
}

const TRASH_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4l1-2zm-3 6h12l-1 12H7L6 9zm4 2v8h2v-8h-2zm4 0v8h2v-8h-2z"/></svg>';

const PENCIL_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 17.2V21h3.8L17.9 9.9l-3.8-3.8L3 17.2zM20.7 7.1c.4-.4.4-1 0-1.4l-2.4-2.4a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8 1.8-1.8z"/></svg>';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function renderMeals() {
  const meals = mealsFor(currentDate);
  el.mealList.innerHTML = '';
  el.emptyState.hidden = meals.length > 0;

  meals.forEach((meal) => {
    const li = document.createElement('li');
    li.className = 'meal';

    const time = meal.createdAt ? new Date(meal.createdAt) : null;
    const timeText = time && !Number.isNaN(time.getTime()) ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    const meta = [
      timeText,
      `${formatNumber(safeNumber(meal.calories, LIMITS.calories), 0)} kcal`,
      `P ${formatNumber(safeNumber(meal.protein, LIMITS.macro), 1)} g`,
      `C ${formatNumber(safeNumber(meal.carbs, LIMITS.macro), 1)} g`,
      `F ${formatNumber(safeNumber(meal.fat, LIMITS.macro), 1)} g`,
    ]
      .filter(Boolean)
      .join(' · ');

    const ingredients = Array.isArray(meal.ingredients) ? meal.ingredients : [];
    li.innerHTML =
      `<div class="meal-main">` +
      `<div class="meal-title">${escapeHtml(meal.name || 'Meal')}</div>` +
      `<div class="meal-meta">${escapeHtml(meta)}</div>` +
      (ingredients.length ? `<div class="meal-ing">${escapeHtml(ingredients.join(', '))}</div>` : '') +
      `</div>` +
      `<div class="meal-tools">` +
      `<button class="meal-edit" type="button" data-edit="${escapeHtml(meal.id)}" aria-label="Edit ${escapeHtml(meal.name || 'meal')}">${PENCIL_ICON}</button>` +
      `<button class="meal-delete" type="button" data-delete="${escapeHtml(meal.id)}" aria-label="Delete ${escapeHtml(meal.name || 'meal')}">${TRASH_ICON}</button>` +
      `</div>`;

    el.mealList.appendChild(li);
  });
}

function renderAll() {
  renderDate();
  renderProgress();
  renderMeals();
  if (view === 'month') renderMonth();
}

function signedText(value) {
  const rounded = Math.round(value);
  if (rounded === 0) return '±0';
  return rounded > 0 ? `+${rounded.toLocaleString()}` : `−${Math.abs(rounded).toLocaleString()}`;
}

function renderWeekdayRow() {
  const cells = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(2024, 0, 1 + i); // 2024-01-01 is a Monday
    cells.push(`<span>${escapeHtml(day.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2))}</span>`);
  }
  el.weekdayRow.innerHTML = cells.join('');
}

function renderMonth() {
  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const now = new Date();
  const atCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const todayStr = todayKey();
  const target = Number(settings.targets.calories) || 0;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;

  el.monthLabel.textContent = monthCursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  el.nextMonth.disabled = atCurrentMonth;
  el.thisMonthBtn.hidden = atCurrentMonth;

  let loggedDays = 0;
  let totalCalories = 0;
  let onTargetDays = 0;
  let net = 0;
  const cells = [];

  for (let i = 0; i < firstWeekday; i++) cells.push('<div class="day-spacer" aria-hidden="true"></div>');

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const key = keyOf(date);
    const meals = mealsFor(key);
    const logged = meals.length > 0;
    const totals = sumMeals(meals);
    const isFuture = key > todayStr;
    const isToday = key === todayStr;

    let cls = 'day-cell';
    let deltaHtml = '';
    let barHtml = '';
    let aria = date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

    if (logged) {
      const delta = totals.calories - target;
      const above = target > 0 && delta > 0;
      loggedDays += 1;
      totalCalories += totals.calories;
      net += delta;
      if (!above) onTargetDays += 1;
      cls += above ? ' over' : ' under';
      const pct = target > 0 ? Math.min(100, (totals.calories / target) * 100) : 100;
      deltaHtml = `<span class="day-delta">${escapeHtml(signedText(delta))}</span>`;
      barHtml = `<span class="day-bar"><span style="width:${pct.toFixed(0)}%"></span></span>`;
      aria += `: ${Math.round(totals.calories).toLocaleString()} kcal, ${Math.abs(Math.round(delta)).toLocaleString()} ${
        delta > 0 ? 'above' : delta < 0 ? 'below' : 'on'
      } goal`;
    } else {
      cls += ' empty';
      aria += ': no meals logged';
    }
    if (isToday) cls += ' today';
    if (isFuture) cls += ' future';

    cells.push(
      `<button type="button" class="${cls}" data-day="${key}"${isFuture ? ' disabled' : ''} aria-label="${escapeHtml(aria)}">` +
        `<span class="day-num">${day}</span>` +
        `<span class="day-kcal">${logged ? Math.round(totals.calories).toLocaleString() : '–'}</span>` +
        deltaHtml +
        barHtml +
        `</button>`
    );
  }

  el.monthGrid.innerHTML = cells.join('');

  const avg = loggedDays ? Math.round(totalCalories / loggedDays) : 0;
  const netRounded = Math.round(net);
  el.monthSub.textContent = loggedDays ? `${loggedDays} of ${daysInMonth} days logged` : 'No meals logged this month';
  el.sumLogged.textContent = String(loggedDays);
  el.sumAvg.textContent = loggedDays ? `${avg.toLocaleString()} kcal` : '–';
  el.sumOnTarget.textContent = String(onTargetDays);
  el.sumOnTarget.classList.toggle('good', loggedDays > 0 && onTargetDays === loggedDays);
  el.sumNet.textContent = loggedDays ? signedText(netRounded) : '–';
  el.sumNet.classList.toggle('good', loggedDays > 0 && netRounded <= 0);
}

function setView(name) {
  view = name === 'month' ? 'month' : 'day';
  const showMonth = view === 'month';
  el.dayView.hidden = showMonth;
  el.monthView.hidden = !showMonth;
  el.monthBtn.classList.toggle('active', showMonth);
  el.monthBtn.setAttribute('aria-label', showMonth ? 'Back to day view' : 'Month overview');
  if (showMonth) {
    monthCursor = monthStart(parseKey(currentDate));
    renderMonth();
  } else {
    renderAll();
  }
}

/* ---------- toast ---------- */

function toast(message) {
  el.toast.textContent = message;
  el.toast.hidden = false;
  requestAnimationFrame(() => el.toast.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.remove('show');
    setTimeout(() => {
      el.toast.hidden = true;
    }, 200);
  }, 2800);
}

/* ---------- image compression ---------- */

function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('That file is not an image.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;
        if (!width || !height) throw new Error('empty image');
        const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(width, height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(new Error("Couldn't read that image. Try a JPEG or a screenshot of it."));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't read that image. Try a JPEG or a screenshot of it."));
    };
    img.src = url;
  });
}

/* ---------- AI request ---------- */

function apiEndpoint(baseUrl) {
  return `${baseUrl.trim().replace(/\/+$/, '')}/chat/completions`;
}

function apiError(status, bodyText) {
  let detail = bodyText || '';
  try {
    const parsed = JSON.parse(bodyText);
    detail = (parsed.error && parsed.error.message) || parsed.message || bodyText;
  } catch {
    /* keep raw body */
  }
  const suffix = detail ? `: ${String(detail).slice(0, 280)}` : '';
  return new Error(`API error ${status}${suffix}`);
}

function messageText(data) {
  const message = data && data.choices && data.choices[0] && data.choices[0].message;
  let content = message ? message.content : '';
  if (Array.isArray(content)) {
    content = content.map((part) => (typeof part === 'string' ? part : (part && part.text) || '')).join('');
  }
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('The model returned an empty response.');
  }
  return content;
}

function extractJson(text) {
  let cleaned = String(text).trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    /* fall through to brace scan */
  }
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      /* fall through */
    }
  }
  throw new Error('The model did not reply with valid JSON.');
}

function safeNumber(value, max = LIMITS.macro) {
  const num = typeof value === 'number' ? value : parseFloat(String(value === undefined || value === null ? '' : value).replace(',', '.'));
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(max, Math.round(num * 10) / 10);
}

function normalizeMeal(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const ingredients = Array.isArray(data.ingredients)
    ? data.ingredients
        .map((item) => String(item).trim().slice(0, LIMITS.ingredient))
        .filter(Boolean)
        .slice(0, LIMITS.ingredients)
    : [];
  const name = String(data.meal_name || data.name || 'Meal').trim().slice(0, LIMITS.mealName) || 'Meal';
  return {
    name,
    calories: Math.round(safeNumber(data.estimated_calories !== undefined ? data.estimated_calories : data.calories, LIMITS.calories)),
    protein: safeNumber(data.protein_g !== undefined ? data.protein_g : data.protein),
    carbs: safeNumber(data.carbs_g !== undefined ? data.carbs_g : data.carbs),
    fat: safeNumber(data.fat_g !== undefined ? data.fat_g : data.fat),
    ingredients,
  };
}

async function analyzeMeal({ dataUrl, description }) {
  const current = loadSettings();
  const apiKey = (current.apiKey || '').trim();
  const baseUrl = (current.baseUrl || '').trim();
  const model = (current.model || '').trim();
  if (!apiKey) throw new Error('Add your API key in Settings first.');
  if (!baseUrl || !model) throw new Error('Set the API base URL and model in Settings.');

  const descriptionText = description ? String(description).trim().slice(0, LIMITS.description) : '';
  const promptText = descriptionText ? `${PROMPT}\n\nMeal description: ${descriptionText}` : PROMPT;
  const content = descriptionText
    ? promptText
    : [
        { type: 'text', text: promptText },
        { type: 'image_url', image_url: { url: dataUrl } },
      ];

  const payload = {
    model,
    messages: [{ role: 'user', content }],
    temperature: 0.2,
    stream: false,
    response_format: { type: 'json_object' },
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const endpoint = apiEndpoint(baseUrl);
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };

  const post = (body) =>
    fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });

  try {
    let response = await post(payload);
    if (!response.ok) {
      const errorText = await response.text();
      if (response.status === 400 && /response_format|json_object/i.test(errorText)) {
        const fallback = { ...payload };
        delete fallback.response_format;
        response = await post(fallback);
        if (!response.ok) throw apiError(response.status, await response.text());
      } else {
        throw apiError(response.status, errorText);
      }
    }
    const data = await response.json();
    return normalizeMeal(extractJson(messageText(data)));
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('The AI request timed out. Try again.');
    }
    if (err instanceof TypeError) {
      throw new Error('Could not reach the API. Check the base URL, your connection, and that the endpoint allows browser (CORS) requests.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- editor dialog ---------- */

function setEditorBusy(busy, label) {
  editor.busy = busy;
  el.editorBusy.hidden = !busy;
  if (label) el.editorBusyText.textContent = label;
  el.editorSave.disabled = busy;
  el.retryBtn.disabled = busy;
  el.editorTitle.textContent = busy ? 'Analyzing meal…' : editor.editingId ? 'Edit meal' : 'Review meal';
}

function fillEditor(meal) {
  el.fName.value = meal.name || '';
  el.fCal.value = meal.calories ? String(meal.calories) : '';
  el.fPro.value = meal.protein ? String(meal.protein) : '';
  el.fCarb.value = meal.carbs ? String(meal.carbs) : '';
  el.fFat.value = meal.fat ? String(meal.fat) : '';
  el.fIng.value = (meal.ingredients || []).join('\n');
}

function resetEditorFields() {
  el.fName.value = '';
  el.fCal.value = '';
  el.fPro.value = '';
  el.fCarb.value = '';
  el.fFat.value = '';
  el.fIng.value = '';
}

function showEditor({ source, dataUrl, description, prefill }) {  editor = { source, dataUrl: dataUrl || null, description: description || null, busy: false, editingId: null };
  resetEditorFields();
  if (prefill) fillEditor(prefill);

  if (dataUrl) {
    el.editorPreview.src = dataUrl;
    el.editorPreview.hidden = false;
  } else {
    el.editorPreview.removeAttribute('src');
    el.editorPreview.hidden = true;
  }

  el.editorError.hidden = true;
  el.editorErrorText.textContent = '';
  el.editorSave.textContent = 'Save to log';
  if (!el.editorDialog.open) el.editorDialog.showModal();

  if (prefill) {
    setEditorBusy(false);
  } else {
    runEditorAnalysis();
  }
}

async function runEditorAnalysis() {
  if (editor.busy) return;
  const session = editor;
  setEditorBusy(true, session.source === 'photo' ? 'Analyzing photo…' : 'Analyzing description…');
  el.editorError.hidden = true;
  try {
    const meal = await analyzeMeal({
      dataUrl: session.source === 'photo' ? session.dataUrl : null,
      description: session.source === 'text' ? session.description : null,
    });
    if (editor !== session) return;
    fillEditor(meal);
    setEditorBusy(false);
  } catch (err) {
    if (editor !== session) return;
    setEditorBusy(false);
    el.editorErrorText.textContent = (err && err.message) || 'Analysis failed.';
    el.editorError.hidden = false;
  }
}

function readEditorMeal() {
  const ingredients = el.fIng.value
    .split(/\n|,/)
    .map((item) => item.trim().slice(0, LIMITS.ingredient))
    .filter(Boolean)
    .slice(0, LIMITS.ingredients);
  return {
    name: el.fName.value.trim().slice(0, LIMITS.mealName) || 'Meal',
    calories: Math.round(safeNumber(el.fCal.value, LIMITS.calories)),
    protein: safeNumber(el.fPro.value),
    carbs: safeNumber(el.fCarb.value),
    fat: safeNumber(el.fFat.value),
    ingredients,
  };
}

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function openEditMeal(meal) {
  editor = { source: meal.source || 'text', dataUrl: null, description: null, busy: false, editingId: meal.id };
  resetEditorFields();
  fillEditor(meal);
  el.editorPreview.removeAttribute('src');
  el.editorPreview.hidden = true;
  el.editorError.hidden = true;
  el.editorErrorText.textContent = '';
  el.editorBusy.hidden = true;
  el.editorSave.disabled = false;
  el.editorSave.textContent = 'Save changes';
  el.editorTitle.textContent = 'Edit meal';
  if (!el.editorDialog.open) el.editorDialog.showModal();
}

function saveEditorMeal() {
  const fields = readEditorMeal();
  const meals = mealsFor(currentDate);
  if (editor.editingId) {
    const index = meals.findIndex((item) => item.id === editor.editingId);
    if (index >= 0) {
      meals[index] = { ...meals[index], ...fields };
      log[currentDate] = meals;
      saveLog();
      renderAll();
      el.editorDialog.close();
      toast('Meal updated');
      return;
    }
  }
  const meal = { id: makeId(), ...fields, source: editor.source, createdAt: new Date().toISOString() };
  if (!Array.isArray(log[currentDate])) log[currentDate] = [];
  log[currentDate].push(meal);
  saveLog();
  renderAll();
  el.editorDialog.close();
  toast(praiseMessage());
}

/* ---------- settings ---------- */

function fillSettingsForm() {
  el.sApiKey.value = settings.apiKey || '';
  el.sBaseUrl.value = settings.baseUrl || DEFAULT_SETTINGS.baseUrl;
  el.sModel.value = settings.model || DEFAULT_SETTINGS.model;
  el.sCal.value = String(settings.targets.calories);
  el.sPro.value = String(settings.targets.protein);
  el.sCarb.value = String(settings.targets.carbs);
  el.sFat.value = String(settings.targets.fat);
  const themeRadio = document.querySelector(`input[name="theme"][value="${normalizeTheme(settings.theme)}"]`);
  if (themeRadio) themeRadio.checked = true;
  syncThemeLock(isKingsDayActive());
}

function positiveOr(value, fallback, max) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  const rounded = Math.round(num);
  return max ? Math.min(rounded, max) : rounded;
}

function saveSettingsForm() {
  settings.apiKey = el.sApiKey.value.trim().slice(0, LIMITS.apiKey);
  settings.baseUrl = el.sBaseUrl.value.trim().slice(0, LIMITS.baseUrl) || DEFAULT_SETTINGS.baseUrl;
  settings.model = el.sModel.value.trim().slice(0, LIMITS.model) || DEFAULT_SETTINGS.model;
  const themeRadio = document.querySelector('input[name="theme"]:checked');
  // King's Day locks the orange theme; the saved choice must stay untouched for the next day.
  if (!isKingsDayActive()) settings.theme = normalizeTheme(themeRadio ? themeRadio.value : settings.theme);
  settings.targets = {
    calories: positiveOr(el.sCal.value, DEFAULT_SETTINGS.targets.calories, LIMITS.targetCalories),
    protein: positiveOr(el.sPro.value, DEFAULT_SETTINGS.targets.protein, LIMITS.targetMacro),
    carbs: positiveOr(el.sCarb.value, DEFAULT_SETTINGS.targets.carbs, LIMITS.targetMacro),
    fat: positiveOr(el.sFat.value, DEFAULT_SETTINGS.targets.fat, LIMITS.targetMacro),
  };
  saveSettings();
  applyTheme(settings.theme);
  renderAll();
}

/* ---------- backup ---------- */

function exportBackup() {
  const payload = {
    app: 'CalorieTracker',
    version: 1,
    exportedAt: new Date().toISOString(),
    targets: settings.targets,
    log,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `calorietracker-backup-${todayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast('Backup exported');
}

function importBackup(file) {
  file
    .text()
    .then((text) => {
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('That file is not valid JSON.');
      }
      if (!data || typeof data !== 'object' || (!data.log && !data.targets)) {
        throw new Error('That does not look like a CalorieTracker backup.');
      }
      if (data.log && typeof data.log === 'object') {
        Object.keys(data.log).forEach((date) => {
          if (!isValidDateKey(date)) return;
          const incoming = data.log[date];
          if (!Array.isArray(incoming)) return;
          const existing = Array.isArray(log[date]) ? log[date] : [];
          const seen = new Set(existing.map((item) => item && item.id));
          const cleaned = [];
          incoming.forEach((item) => {
            if (!item || typeof item !== 'object' || !item.id) return;
            const id = String(item.id).slice(0, LIMITS.id);
            if (!id || seen.has(id)) return;
            seen.add(id);
            cleaned.push({
              id,
              name: String(item.name || 'Meal').slice(0, LIMITS.mealName),
              calories: Math.round(safeNumber(item.calories, LIMITS.calories)),
              protein: safeNumber(item.protein),
              carbs: safeNumber(item.carbs),
              fat: safeNumber(item.fat),
              ingredients: Array.isArray(item.ingredients)
                ? item.ingredients.map((x) => String(x).trim().slice(0, LIMITS.ingredient)).filter(Boolean).slice(0, LIMITS.ingredients)
                : [],
              source: item.source === 'text' ? 'text' : 'photo',
              createdAt: String(item.createdAt || new Date().toISOString()).slice(0, LIMITS.date),
            });
          });
          if (cleaned.length) log[date] = existing.concat(cleaned);
        });
        saveLog();
      }
      if (data.targets && typeof data.targets === 'object') {
        settings.targets = {
          calories: positiveOr(data.targets.calories, settings.targets.calories, LIMITS.targetCalories),
          protein: positiveOr(data.targets.protein, settings.targets.protein, LIMITS.targetMacro),
          carbs: positiveOr(data.targets.carbs, settings.targets.carbs, LIMITS.targetMacro),
          fat: positiveOr(data.targets.fat, settings.targets.fat, LIMITS.targetMacro),
        };
        saveSettings();
      }
      renderAll();
      toast('Backup imported');
    })
    .catch((err) => toast((err && err.message) || 'Import failed'));
}

/* ---------- install / platform hints ---------- */

function isStandalone() {
  return (
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true
  );
}

function isIOS() {
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function installHintText() {
  if (isStandalone()) return 'CalorieTracker is already installed on this device.';
  if (isIOS()) return 'On iPhone: open this page in Safari, tap the Share button, then choose “Add to Home Screen”.';
  return 'On Android: open this page in Chrome, tap the ⋮ menu, then choose “Install app” or “Add to Home screen”.';
}

function setupInstallUI() {
  el.installHint.textContent = installHintText();

  if (isIOS() && !isStandalone()) {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(IOS_HINT_KEY) === '1';
    } catch {
      /* storage blocked */
    }
    el.iosHint.hidden = dismissed;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    el.installBtn.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    el.installBtn.hidden = true;
  });
}

/* ---------- events ---------- */

function bindEvents() {
  el.prevDay.addEventListener('click', () => {
    if (currentDate <= MIN_DATE_KEY) return;
    currentDate = shiftKey(currentDate, -1);
    renderAll();
  });

  el.nextDay.addEventListener('click', () => {
    if (currentDate >= todayKey()) return;
    currentDate = shiftKey(currentDate, 1);
    renderAll();
  });

  el.todayBtn.addEventListener('click', () => {
    currentDate = todayKey();
    renderAll();
  });

  el.monthBtn.addEventListener('click', () => setView(view === 'month' ? 'day' : 'month'));
  el.monthBack.addEventListener('click', () => setView('day'));
  el.prevMonth.addEventListener('click', () => {
    if (monthCursor.getFullYear() <= 1970 && monthCursor.getMonth() === 0) return;
    monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1);
    renderMonth();
  });
  el.nextMonth.addEventListener('click', () => {
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    if (monthCursor.getTime() >= thisMonth.getTime()) return;
    monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
    renderMonth();
  });
  el.thisMonthBtn.addEventListener('click', () => {
    monthCursor = monthStart(new Date());
    renderMonth();
  });
  el.monthGrid.addEventListener('click', (event) => {
    const cell = event.target.closest('[data-day]');
    if (!cell || cell.disabled) return;
    currentDate = cell.getAttribute('data-day');
    setView('day');
  });

  const onPhotoPicked = async (event) => {
    const input = event.target;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      showEditor({ source: 'photo', dataUrl });
    } catch (err) {
      toast((err && err.message) || 'Could not read that photo.');
    }
  };
  el.photoInput.addEventListener('change', onPhotoPicked);
  el.cameraInput.addEventListener('change', onPhotoPicked);

  el.textLogBtn.addEventListener('click', () => {
    el.textInput.value = '';
    el.textDialog.showModal();
    setTimeout(() => el.textInput.focus(), 60);
  });

  el.textForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const description = el.textInput.value.trim().slice(0, LIMITS.description);
    if (!description) {
      toast('Describe the meal first.');
      return;
    }
    el.textDialog.close();
    showEditor({ source: 'text', description });
  });

  el.textClose.addEventListener('click', () => el.textDialog.close());
  el.textCancel.addEventListener('click', () => el.textDialog.close());

  el.editorForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (editor.busy) return;
    saveEditorMeal();
  });

  el.editorClose.addEventListener('click', () => el.editorDialog.close());
  el.editorCancel.addEventListener('click', () => el.editorDialog.close());
  el.retryBtn.addEventListener('click', () => runEditorAnalysis());

  el.mealList.addEventListener('click', (event) => {
    const editButton = event.target.closest('[data-edit]');
    if (editButton) {
      const id = editButton.getAttribute('data-edit');
      const meal = mealsFor(currentDate).find((item) => item.id === id);
      if (meal) openEditMeal(meal);
      return;
    }
    const button = event.target.closest('[data-delete]');
    if (!button) return;
    const id = button.getAttribute('data-delete');
    const meals = mealsFor(currentDate);
    const next = meals.filter((meal) => meal.id !== id);
    if (next.length) log[currentDate] = next;
    else delete log[currentDate];
    saveLog();
    renderAll();
    toast('Meal deleted');
  });

  el.settingsBtn.addEventListener('click', () => {
    fillSettingsForm();
    el.installHint.textContent = installHintText();
    el.settingsDialog.showModal();
  });

  el.settingsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    saveSettingsForm();
    el.settingsDialog.close();
    toast('Settings saved');
  });

  // Live preview while picking; revert to the saved theme if the dialog is dismissed.
  document.querySelectorAll('input[name="theme"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      applyTheme(isKingsDayActive() ? settings.theme : radio.value);
    });
  });
  el.settingsDialog.addEventListener('close', () => applyTheme(settings.theme));

  el.settingsClose.addEventListener('click', () => el.settingsDialog.close());
  el.settingsCancel.addEventListener('click', () => el.settingsDialog.close());

  el.exportBtn.addEventListener('click', exportBackup);

  el.importBtn.addEventListener('click', () => el.importInput.click());
  el.importInput.addEventListener('change', () => {
    const file = el.importInput.files && el.importInput.files[0];
    el.importInput.value = '';
    if (file) importBackup(file);
  });

  el.installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch {
      /* ignore */
    }
    deferredPrompt = null;
    el.installBtn.hidden = true;
  });

  el.iosHintDismiss.addEventListener('click', () => {
    el.iosHint.hidden = true;
    try {
      localStorage.setItem(IOS_HINT_KEY, '1');
    } catch {
      /* storage blocked */
    }
  });

  // Debounced so orientation changes re-place the decor without reacting to every address-bar shift.
  let decorResizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(decorResizeTimer);
    decorResizeTimer = setTimeout(updateSeason, 180);
  });

  // Flush a pending mirror write if the app is being closed or backgrounded.
  window.addEventListener('pagehide', () => {
    if (mirrorTimer) {
      clearTimeout(mirrorTimer);
      mirrorTimer = 0;
      writeMirror();
    }
  });

  // Keep "today" fresh if the app stays open past midnight.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const now = todayKey();
    if (now !== lastToday) {
      if (currentDate === lastToday) currentDate = now;
      lastToday = now;
      applyTheme(settings.theme);
      renderAll();
    } else {
      renderDate();
    }
  });
}

/* ---------- boot ---------- */

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const register = () =>
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* offline support is optional */
    });
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
}

async function init() {
  try {
    await restoreFromMirror();
  } catch {
    /* never block the app on mirror errors */
  }
  applyTheme(settings.theme);
  renderWeekdayRow();
  bindEvents();
  setupInstallUI();
  renderAll();
  registerServiceWorker();
  requestPersistentStorage();
  writeMirror();
  if (restoredFromMirror) setTimeout(() => toast('Backup restored'), 250);
}

init();
