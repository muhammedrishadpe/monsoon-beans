/** All words on the site live here. Texts marked "site" come from monsoonbeans.de. */

export const INTRO = 'Our coffee is more than just a drink; it’s a story of care, a signature of passion, a moment to savor, and a gift to the planet.' // site

export const LAYERS = [
  { id: 'skin', name: 'Skin', at: -4.7, dist: 5.4, line: 'It turns from green to deep red when the fruit is ripe. Pickers go by this colour, cherry by cherry.' },
  { id: 'pulp', name: 'Pulp', at: -3.35, dist: 5, line: 'Thin, sticky and sweet. Its sugar clings to the bean while the fruit dries in the sun.' },
  { id: 'parchment', name: 'Parchment', at: -2.2, dist: 4.4, line: 'A papery shell around each bean. It protects the bean through drying and comes off just before sorting.' },
  { id: 'silver', name: 'Silver skin', at: -1.3, dist: 4, line: 'The last and thinnest layer. What is left of it flies off in the roaster.' },
]

export const WELCOME = {
  title: 'Celebrating the essence of monsoon coffee', // site
  text: 'Nestled in the serene hills of Wayanad, Kerala, Monsoon Coffee Beans brings you the finest monsooned coffee, a tradition steeped in history and flavor. Our commitment lies in preserving the rich heritage of coffee cultivation while delivering unparalleled quality to coffee lovers worldwide.', // site
}

export const COFFEES = [ // site
  { id: 'arabica', name: 'Arabica', tag: 'High, shaded, rained on', text: 'Celebrated for its quality and unique flavor. Cultivated with care in high-altitude regions blessed with abundant shade and rainfall.' },
  { id: 'robusta', name: 'Robusta', tag: 'Bold, earthy, strong', text: 'The essence of strength. Grown in low-altitude regions, with a deep, earthy flavor, hints of chocolate and a rich, full-bodied crema.' },
  { id: 'liberica', name: 'Liberica', tag: 'Rare, fruity, smoky', text: 'A rare treasure. It thrives in warm, tropical climates and offers a bold, fruity taste with a unique, smoky aroma.' },
]

export const CARE = [ // site
  { id: 'soil', name: 'Caring for the soil', text: 'Our commitment to sustainable farming begins in the soil. By using biodegradable fertilizers, we ensure the earth remains rich, fertile and free of harmful chemicals, preserving its vitality for generations.' },
  { id: 'water', name: 'Nurturing the flow of life', text: 'We believe in balance. Our water usage is driven by sustainability, ensuring that every drop helps foster healthy crops while preserving the natural environment around us.' },
  { id: 'bee', name: 'Bees and coffee', text: 'Bees play a vital role in coffee production by pollinating coffee plants, enhancing both yield and flavor. We celebrate this natural partnership by supporting sustainable practices that protect bees and the coffee they help create.' },
]
export const VALUES = ['Harvesting quality', 'Empowering farmers', 'Sustaining the land', 'Celebrating culture'] // site

export interface Part { id: string; name: string; line: string; y: number; dist: number; az: number; el: number; temp: number; bar: number; water: number }
export const PARTS: Part[] = [
  { id: 'shell', name: 'Shell', y: 12.75, dist: 14.2, az: 0.55, el: 0.12, temp: 18, bar: 0, water: 0, line: 'Two red sides and one folded sheet of steel. Everything your coffee depends on sits behind them.' },
  { id: 'tank', name: 'Water', y: 9.9, dist: 8.2, az: 0.5, el: 0.1, temp: 18, bar: 0, water: 0.1, line: 'Rain made the bean. Water makes the cup. It starts here, cold and still.' },
  { id: 'pump', name: 'Pump', y: 8.0, dist: 5.6, az: 0.72, el: 0.16, temp: 18, bar: 9, water: 0.33, line: 'It pushes the water to nine bars, about nine times the air pressure around you.' },
  { id: 'boiler', name: 'Boiler', y: 6.65, dist: 7, az: 0.42, el: 0.14, temp: 93, bar: 9, water: 0.55, line: 'A copper drum with a heating coil inside. It brings the water to about 93 degrees, just short of boiling.' },
  { id: 'group', name: 'Brew group', y: 5.1, dist: 5.2, az: 0.5, el: 0.02, temp: 92.5, bar: 9, water: 0.72, line: 'Heavy metal, hot all the way through. A fine screen spreads the water so every ground gets wet at once.' },
  { id: 'portafilter', name: 'Coffee', y: 3.5, dist: 6.2, az: 0.78, el: 0.24, temp: 91, bar: 0, water: 0.92, line: 'And there it is, ground and pressed flat. From Wayanad to this small basket.' },
]
export const LABELS = [
  { id: 'lid', name: 'Cup warmer' }, { id: 'panelR', name: 'Shell' }, { id: 'tank', name: 'Water' }, { id: 'pump', name: 'Pump' }, { id: 'boiler', name: 'Boiler' },
  { id: 'group', name: 'Brew group' }, { id: 'puck', name: 'Coffee' }, { id: 'portafilter', name: 'Portafilter' }, { id: 'base', name: 'Drip tray' },
]

export const FOUNDER = { // site
  name: 'Muneer Bappu', role: 'Founder and coffee enthusiast',
  quote: 'With nothing but a simple pan, I started roasting coffee in my tiny kitchen, filling my apartment with an aroma so good that even my neighbors wanted in.',
  story: [
    'Hey there, coffee lover! I’m Muneer Bappu—once a tech geek buried in lines of code, now a full-time coffee fanatic. My story? It’s got everything—adventure, unexpected twists, and a whole lot of caffeine.',
    'I grew up in Kerala, India, where tea ruled the world and coffee was just an afterthought. Then, life took me to Germany, where I spent six years as a Multimedia Programmer, thinking my biggest passion was pixels and programming. Turns out, I was wrong. Somewhere between debugging errors and missing deadlines, I discovered my real love—coffee. And not just any coffee—good coffee. The kind that makes you close your eyes and say, “Wow, life is good.”',
    'At first, it was just a casual affair—morning cappuccinos, the occasional espresso. But soon, I found myself experimenting with flavors. Chocolate and mint? Why not! Coffee with orange juice? Don’t knock it till you try it! My curiosity (and caffeine addiction) led me back home to Wayanad, a lush coffee paradise just 50 km from my hometown, where I met the real MVPs—coffee farmers. That’s when it hit me: Indian coffee is underrated.',
    'Determined to share this hidden gem with the world, I returned to Germany with a bag of beans and a mission. With nothing but a simple pan, I started roasting coffee in my tiny kitchen, filling my apartment with an aroma so good that even my neighbors wanted in. Each batch proved what I already knew—Indian coffee isn’t just good; it’s exceptional.',
    'So, what started as a personal obsession quickly turned into a full-blown mission: not just to sell coffee, but to convert people—one cup at a time. Every blend I create is packed with passion, a little bit of madness, and a whole lot of love for the craft.',
    'So, if you’re ready to ditch the boring brews and try something extraordinary, welcome to my world. Just remember—this isn’t just coffee. This is a caffeinated adventure. Buckle up and enjoy the ride!',
  ],
  mission: 'To share the unmatched flavors of Indian coffee with the world, one cup at a time. We are committed to sourcing the finest beans from passionate farmers, roasting them with care, and delivering an extraordinary coffee experience that inspires adventure and connection. From our hands to yours, it’s not just coffee—it’s a story in every sip.',
  vision: 'To create a global movement where coffee lovers discover the hidden gems of Indian coffee. We envision a world where every cup sparks a conversation, fuels curiosity, and ignites a deeper appreciation for the craft of coffee-making. Through innovation, quality, and sustainability, we aim to be the brand that redefines the coffee experience and empowers local farmers.',
}

const UP = 'https://monsoonbeans.de/wp-content/uploads/'
const jan = (x: string) => `${UP}2025/02/WhatsApp-Video-2025-01-30-at-12.32.${x}.mp4`
const may = (x: string) => `${UP}2025/05/WhatsApp-Video-2025-05-29-at-13.42.${x}.mp4`

/** The team's own films, in the order the coffee travels. `id` is also the name of the still in src/assets. */
export const FILMS = [
  { id: 'grow', name: 'Grow', line: 'Coffee under palms and tall trees.', alt: 'Coffee bushes with bright green leaves in dappled light', src: jan('45-AM') },
  { id: 'shade', name: 'Shade', line: 'Pepper vines climb the trees around it.', alt: 'Pepper vine climbing a tall tree against a blue sky', src: jan('44-AM-1') },
  { id: 'pick', name: 'Pick', line: 'By hand, branch by branch.', alt: 'A cluster of red coffee cherries, a picker reaching for it', src: jan('45-AM-1') },
  { id: 'gather', name: 'Gather', line: 'Sack after sack, emptied in the yard.', alt: 'A man emptying a yellow sack onto a wide heap of red and green coffee cherries', src: jan('45-AM-2') },
  { id: 'sort', name: 'Sort', line: 'Tray by tray, on the warehouse floor.', alt: 'Three people sorting beans on trays in front of a wall of stacked sacks', src: jan('44-AM-2') },
  { id: 'hands', name: 'Check', line: 'Two hands full, a close look.', alt: 'Hands holding green coffee beans above an open jute sack', src: may('23_34d75053') },
  { id: 'pack', name: 'Pack', line: 'Into jute sacks with our name on them.', alt: 'A row of jute sacks printed with monsoonbeans, Tropical Exporters, Product of India', src: may('35_077a1e8c') },
  { id: 'load', name: 'Load', line: 'Up the belt and onto the truck.', alt: 'A sack riding up a conveyor belt into a truck while two workers watch', src: jan('43-AM') },
  { id: 'taste', name: 'Taste', line: 'Cup by cup, spoon by spoon.', alt: 'A man tasting coffee with a spoon behind a row of white cups', src: may('45_c11d1ad9') },
] as const

export const CONTACT = {
  mail: 'info@monsoonbeans.de',
  places: [
    { land: 'Germany', lines: ['Welgart', 'Graben Str. 13', '71063 Sindelfingen'], map: 'https://maps.app.goo.gl/WgFXLaoKdNaRQ1st5', phone: '+49 178 6095061' },
    { land: 'India', lines: ['Tropical Exporters', 'KM Avenue', 'Calicut, Kerala'], map: 'https://maps.app.goo.gl/gkEJjbPXVZi64EQj8', phone: '+91 80755 20252' },
  ],
}
export const LEGAL = { privacy: 'https://monsoonbeans.de/privacy-policy/', cookies: 'https://monsoonbeans.de/cookie-policy/' }
