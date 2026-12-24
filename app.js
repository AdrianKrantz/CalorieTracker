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

const THEME_COLORS = { princess: '#ffeef6', 'princess-dark': '#1a0f16', 'black-red': '#09090b' };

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

function seasonInfo(date) {
  const month = date.getMonth();
  const day = date.getDate();
  // Christmas runs 1-26 December; New Year starts at 00:00 on 1 January and runs to 15 January. Any year.
  if (month === 11 && day <= 26) return { key: 'christmas', year: date.getFullYear() };
  if (month === 0 && day <= 15) return { key: 'new-year', year: date.getFullYear() };
  return null;
}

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
};

const SEASON_MOTIF_COLORS = {
  christmas: ['#dc2626', '#16a34a', '#ef4444', '#15803d', '#b91c1c', '#22c55e'],
  'new-year': ['#f59e0b', '#6366f1', '#c4b5fd', '#f472b6', '#fbbf24', '#94a3b8'],
};

const SEASON_BULB_COLORS = {
  christmas: ['#ef4444', '#16a34a', '#dc2626', '#22c55e', '#f87171', '#4ade80'],
  'new-year': ['#fbbf24', '#fde68a', '#94a3b8', '#6366f1', '#c4b5fd', '#f472b6'],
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
  if (season && season.key === 'christmas') {
    return `${opener} ${randomFrom(CHRISTMAS_GREETING_TERMS)} ${randomFrom(CHRISTMAS_EMOJIS)}`;
  }
  if (season && season.key === 'new-year') {
    const term = randomFrom(NEW_YEAR_GREETING_TERMS).replace('{year}', String(season.year));
    return `${opener} ${term} ${randomFrom(NEW_YEAR_EMOJIS)}`;
  }
  return `${opener} ${randomFrom(GREETING_TERMS)} ${randomFrom(GREETING_EMOJIS)}`;
}

function praiseMessage() {
  if (!isPrincessTheme(settings.theme)) return 'Meal saved';
  const season = seasonInfo(new Date());
  if (season && season.key === 'christmas') return randomFrom(CHRISTMAS_PRAISE_MESSAGES);
  if (season && season.key === 'new-year') {
    return randomFrom(NEW_YEAR_PRAISE_MESSAGES).replace('{year}', String(season.year));
  }
  return randomFrom(PRAISE_MESSAGES);
}

function updateGreeting(theme) {
  const activeTheme = normalizeTheme(theme === undefined ? settings.theme : theme);
  if (!isPrincessTheme(activeTheme)) {
    el.greeting.hidden = true;
    el.greeting.textContent = '';
    greetingSignature = '';
    return;
  }
  const now = new Date();
  const season = seasonInfo(now);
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

function applyTheme(theme) {
  const name = normalizeTheme(theme);
  document.documentElement.dataset.theme = name;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[name]);
  updateGreeting(name);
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
  settings.theme = normalizeTheme(themeRadio ? themeRadio.value : settings.theme);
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
      if (radio.checked) applyTheme(radio.value);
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
