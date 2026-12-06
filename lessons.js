/* =========================================================
   lessons.js – ALL lesson content and animated scenes live here.

   HOW TO ADD A NEW LESSON
   1. Copy the lesson object at the bottom (LESSONS array) and change the text.
   2. For each scene, set `art` to ONE of:
        • the name of a scene in ART  (e.g. 'meet')
        • ART.emoji('🍎', '#FFF3E0')  – a quick bouncing emoji scene, no SVG needed
        • your own function that returns an <svg> string (see ART below for examples)
   3. Keep each story to 2–3 short sentences, 3 tiny `steps`, one `plain` key idea,
      one `easier` everyday example (the chatbot uses it when a student is confused),
      and one `check` question.
   4. Add 3–5 quiz questions, a `recap` list, and optional `faq` entries for the chatbot.
   Save the file and refresh the browser. That's it!
   ========================================================= */

/* ---------- Small drawing helpers for SVG scenes ---------- */
const svgWrap = (inner, sky = '#BDE9FF') =>
  `<svg viewBox="0 0 400 240" role="img" aria-label="Animated story scene" xmlns="http://www.w3.org/2000/svg">` +
  `<rect width="400" height="240" fill="${sky}"/>${inner}</svg>`;

// Smiling sun with turning rays (top right).
const sun = (cls = '') => {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    return `<line x1="${340 + c * 38}" y1="${48 + s * 38}" x2="${340 + c * 52}" y2="${48 + s * 52}" stroke="#FFB300" stroke-width="6" stroke-linecap="round"/>`;
  }).join('');
  return `<g><g class="fx spin">${rays}</g><g class="fx ${cls}">` +
    `<circle cx="340" cy="48" r="30" fill="#FFD93D" stroke="#FFB300" stroke-width="3"/>` +
    `<circle cx="330" cy="43" r="3.5" fill="#5D4037"/><circle cx="350" cy="43" r="3.5" fill="#5D4037"/>` +
    `<path d="M328 55 Q340 66 352 55" fill="none" stroke="#5D4037" stroke-width="3" stroke-linecap="round"/></g></g>`;
};

const ground = `<path d="M0 185 Q100 160 200 182 T400 172 V240 H0Z" fill="#7BD389"/>`;
const lake = `<ellipse cx="110" cy="206" rx="90" ry="22" fill="#4FC3F7" stroke="#0288D1" stroke-width="3"/>` +
  `<path class="fx ripple" d="M60 206 q15 -6 30 0 t30 0" fill="none" stroke="#E1F5FE" stroke-width="3" stroke-linecap="round"/>`;
const mountain = `<path d="M255 186 L315 100 L375 186Z" fill="#9FA8DA"/><path d="M297 124 L315 100 L333 124 L324 120 L315 128 L306 120Z" fill="#fff"/>`;

// Drip, our water-drop hero. x,y = position, s = size, cls = animation class.
const drip = (x, y, s = 1, cls = '') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="fx ${cls}">` +
  `<path d="M0 -24 C12 -6 17 2 17 10 A17 17 0 0 1 -17 10 C-17 2 -12 -6 0 -24Z" fill="#29B6F6" stroke="#0277BD" stroke-width="2.5"/>` +
  `<circle cx="-6" cy="8" r="2.8" fill="#263238"/><circle cx="6" cy="8" r="2.8" fill="#263238"/>` +
  `<path d="M-6 14 Q0 19 6 14" fill="none" stroke="#263238" stroke-width="2.2" stroke-linecap="round"/>` +
  `<ellipse cx="-9" cy="0" rx="2.5" ry="4" fill="#fff" opacity=".6"/></g></g>`;

const cloud = (x, y, s = 1, cls = '', fill = '#fff') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="fx ${cls}">` +
  `<ellipse cx="0" cy="0" rx="42" ry="20" fill="${fill}"/><circle cx="-20" cy="-12" r="18" fill="${fill}"/>` +
  `<circle cx="10" cy="-18" r="24" fill="${fill}"/><circle cx="32" cy="-6" r="14" fill="${fill}"/></g></g>`;

const rainDrop = (x, y, d) =>
  `<g transform="translate(${x} ${y})"><path class="fx fall ${d}" d="M0 -6 C4 0 5 3 5 5 A5 5 0 0 1 -5 5 C-5 3 -4 0 0 -6Z" fill="#29B6F6"/></g>`;

/* ---------- Animated scenes (each returns an <svg> string) ---------- */
const ART = {
  // Scene 1: Drip floats in the lake.
  meet: () => svgWrap(sun('pulse') + cloud(90, 50, .8, 'bob d2') + ground + lake + drip(110, 196, 1.1, 'bob')),

  // Scene 2: The Sun warms the lake; vapor floats up.
  evaporate: () => svgWrap(
    sun('pulse') + ground + lake +
    `<circle class="fx rise d1" cx="70" cy="190" r="5" fill="#E1F5FE" stroke="#81D4FA" stroke-width="2"/>` +
    `<circle class="fx rise d2" cx="150" cy="185" r="6" fill="#E1F5FE" stroke="#81D4FA" stroke-width="2"/>` +
    `<path class="fx rise d3" d="M175 195 q8 -10 0 -20 t0 -20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` +
    drip(110, 180, 1, 'rise') +
    `<text class="fx pulse" x="40" y="40" font-size="22" font-weight="800" fill="#E65100">Warm! ☀️</text>`),

  // Scene 3: High up it is cold, drops squish into a cloud.
  condense: () => svgWrap(
    sun('') + cloud(200, 75, 1.25, 'grow') + drip(185, 80, .8, 'shiver') + ground + lake +
    `<circle class="fx rise d1" cx="150" cy="170" r="5" fill="#fff" stroke="#81D4FA" stroke-width="2"/>` +
    `<circle class="fx rise d3" cx="250" cy="170" r="5" fill="#fff" stroke="#81D4FA" stroke-width="2"/>` +
    `<text class="fx pulse" x="40" y="45" font-size="24" font-weight="800" fill="#0277BD">Brrr! ❄️</text>`,
    '#9ED0F5'),

  // Scene 4: The cloud gets heavy and it rains.
  rain: () => svgWrap(
    cloud(170, 58, 1.35, '', '#CFD8DC') + ground + mountain + lake +
    rainDrop(120, 85, 'd1') + rainDrop(155, 90, 'd3') + rainDrop(190, 85, 'd2') +
    rainDrop(225, 90, 'd4') + rainDrop(260, 85, 'd1') + rainDrop(140, 100, 'd4') + rainDrop(210, 100, 'd3') +
    drip(170, 95, .9, 'fall'),
    '#A9B8C9'),

  // Scene 5: Rain runs down a stream back to the lake.
  collect: () => svgWrap(
    sun('') + ground + mountain + lake +
    `<path class="flow" d="M315 150 C300 178 230 168 200 196 S170 206 150 206" fill="none" stroke="#4FC3F7" stroke-width="9" stroke-linecap="round" stroke-dasharray="14 10"/>` +
    drip(110, 196, 1.1, 'slide') +
    `<text class="fx bounce" x="60" y="150" font-size="30">🏠</text>`),

  // Scene 6: The whole cycle, going round and round.
  cycle: () => svgWrap(
    `<circle cx="200" cy="120" r="72" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="10 10"/>` +
    `<text x="200" y="60" font-size="34" text-anchor="middle">☁️</text>` +
    `<text x="285" y="130" font-size="34" text-anchor="middle">🌧️</text>` +
    `<text x="200" y="205" font-size="34" text-anchor="middle">💧</text>` +
    `<text x="115" y="130" font-size="34" text-anchor="middle">☀️</text>` +
    `<text x="200" y="125" font-size="16" font-weight="800" text-anchor="middle" fill="#0277BD">Water</text>` +
    `<text x="200" y="145" font-size="16" font-weight="800" text-anchor="middle" fill="#0277BD">Cycle</text>` +
    `<g class="orbit"><circle cx="200" cy="48" r="9" fill="#29B6F6" stroke="#0277BD" stroke-width="2.5"/></g>`),

  // Quick helper for new lessons: a big bouncing emoji on a colored sky.
  //   art: ART.emoji('🍎', '#FFF3E0')   → note: pass the RESULT (it is a function)
  emoji: (e, bg = '#E1F5FE') => () =>
    svgWrap(`<text class="fx bounce" x="200" y="150" font-size="110" text-anchor="middle">${e}</text>`, bg)
};

/* =========================================================
   LESSONS – the content. Each lesson follows the same pattern:
   Beginning → Middle → End story scenes, then recap, then quiz.
   ========================================================= */
const LESSONS = [
  {
    id: 'water-cycle',
    title: 'The Water Cycle',
    emoji: '💧',
    color: '#29B6F6',
    blurb: 'Follow Drip the water drop on a trip up to the sky and back home!',
    // The chatbot opens this lesson when a student's message contains one of these words.
    keywords: ['water cycle', 'water', 'rain', 'cloud', 'evaporation', 'condensation', 'drip'],

    scenes: [
      {
        part: 'Beginning',
        title: 'Meet Drip',
        art: 'meet',
        story: 'Once upon a time, a little water drop named Drip lived in a calm blue lake. Drip loved floating all day long. Today, Drip looked up and saw something big and bright in the sky: the Sun!',
        steps: ['Water sits in the lake.', 'Drip is a tiny bit of that water.', 'The Sun is shining above.'],
        plain: 'Water is found in lakes, rivers and seas. The Sun shines on it every day.',
        easier: 'Think of a puddle outside your house. The Sun shines on the puddle, just like it shines on Drip\'s lake.',
        check: {
          q: 'Where does Drip live at the start of the story?',
          options: ['In a lake', 'In a cloud', 'In a desert'],
          answer: 0,
          hint: 'Look at the picture. Drip is floating in blue water.',
          why: 'Yes! Drip starts in a lake.'
        }
      },
      {
        part: 'Middle',
        title: 'The Sun Warms Drip',
        art: 'evaporate',
        story: 'The Sun\'s warm light made Drip feel toasty. Drip got lighter and lighter. Whoosh! Drip floated up into the air as a tiny invisible puff called water vapor. Floating up like this is called evaporation.',
        steps: ['The Sun heats the water.', 'Warm water turns into tiny puffs called vapor.', 'The vapor floats up into the sky. This is evaporation.'],
        plain: 'Evaporation is when the Sun warms water and it floats up into the air as vapor.',
        easier: 'When wet clothes dry in the sun, the water does not disappear. It floats up into the air! That is evaporation.',
        check: {
          q: 'What does the Sun do to the water?',
          options: ['It warms it so it floats up', 'It freezes it', 'It makes it taste sweet'],
          answer: 0,
          hint: 'Remember wet clothes drying in the sun.',
          why: 'Right! Warm water floats up as vapor.'
        }
      },
      {
        part: 'Middle',
        title: 'Drip Gets Chilly',
        art: 'condense',
        story: 'High in the sky, the air was very cold. Brrr! Drip shivered and huddled close to other drops. Together they squished into a big, fluffy cloud. Turning from vapor back into tiny drops is called condensation.',
        steps: ['Vapor rises high up where it is cold.', 'The cold turns vapor back into tiny drops.', 'Lots of drops together make a cloud. This is condensation.'],
        plain: 'Condensation is when vapor gets cold and turns back into tiny drops that make clouds.',
        easier: 'A cold glass of juice gets tiny drops on the outside. Those drops came from the air! That is condensation.',
        check: {
          q: 'What do lots of tiny drops make when they gather in the sky?',
          options: ['A cloud', 'A rock', 'A sandwich'],
          answer: 0,
          hint: 'It is white and fluffy and floats above us.',
          why: 'Yes! Many tiny drops together make a cloud.'
        }
      },
      {
        part: 'Middle',
        title: 'Down Comes the Rain',
        art: 'rain',
        story: 'The cloud got heavier and heavier with drops. Soon it could not hold Drip any more. Splash! Drip tumbled down as rain. Water falling from clouds is called precipitation. It can be rain, snow or hail.',
        steps: ['The drops in the cloud get bigger and heavier.', 'They become too heavy to stay up.', 'They fall as rain or snow. This is precipitation.'],
        plain: 'Precipitation is water falling from clouds as rain, snow or hail.',
        easier: 'Squeeze a wet sponge and water drips out. A heavy cloud drips rain in the same way.',
        check: {
          q: 'Why does rain fall from the cloud?',
          options: ['The drops get too heavy', 'The cloud is hungry', 'The wind blows it away'],
          answer: 0,
          hint: 'Think of a bag that is too full to carry.',
          why: 'Exactly! Heavy drops cannot stay up in the cloud.'
        }
      },
      {
        part: 'End',
        title: 'Back to the Stream',
        art: 'collect',
        story: 'Drip landed on a mountain and trickled into a little stream. The stream wiggled down the hill, all the way back to the lake. Drip was home! Water gathering in lakes, rivers and seas is called collection.',
        steps: ['Rain lands on the ground.', 'It flows downhill into streams and rivers.', 'It gathers in lakes and seas. This is collection.'],
        plain: 'Collection is when rain flows into streams, rivers, lakes and seas.',
        easier: 'After it rains, puddles run into drains and streams. All the water flows downhill to bigger water.',
        check: {
          q: 'Where did Drip end up at the end of the trip?',
          options: ['Back in the lake', 'On the Moon', 'Inside a shoe'],
          answer: 0,
          hint: 'The stream flowed downhill to Drip\'s home.',
          why: 'Yes! Drip is back home in the lake.'
        }
      },
      {
        part: 'End',
        title: 'Round and Round',
        art: 'cycle',
        story: 'Drip was happy to be home. And guess what? The Sun smiled again, and Drip\'s trip began all over! Up, into a cloud, down as rain, and back to the lake. This never-ending trip is called the water cycle.',
        steps: ['The Sun lifts water up (evaporation).', 'Cold air makes clouds (condensation).', 'Rain falls (precipitation).', 'Water gathers (collection) and it starts again.'],
        plain: 'The water cycle is water\'s never-ending trip: up, into clouds, down, and back again.',
        easier: 'It is like a merry-go-round for water. It goes around and around and never stops.',
        check: {
          q: 'What happens after Drip gets back to the lake?',
          options: ['The trip starts again', 'Drip disappears forever', 'Drip turns into a rock'],
          answer: 0,
          hint: 'Remember: it is a cycle, like a merry-go-round.',
          why: 'Right! A cycle goes around and around.'
        }
      }
    ],

    // Short bullet recap shown at the end of the lesson.
    recap: [
      'Evaporation: the Sun warms water and it floats up as vapor. ☀️',
      'Condensation: cold air turns vapor into tiny drops that make clouds. ☁️',
      'Precipitation: heavy clouds drop rain, snow or hail. 🌧️',
      'Collection: water flows into streams, lakes and seas. 💧',
      'The water cycle never stops. It goes around and around! 🔄'
    ],

    // Quiz: each item has a question, options, index of the right answer, and a short explanation.
    quiz: [
      {
        q: 'What is it called when the Sun warms water and it floats up as vapor?',
        options: ['Evaporation', 'Condensation', 'Collection'],
        answer: 0,
        why: 'Evaporation means water goes up into the air.'
      },
      {
        q: 'Which word means vapor cooling down into tiny drops?',
        options: ['Evaporation', 'Condensation', 'Precipitation'],
        answer: 1,
        why: 'Condensation is how clouds are made.'
      },
      {
        q: 'Which one of these is precipitation?',
        options: ['Rain falling from a cloud', 'A puddle drying up', 'Drops on a cold glass'],
        answer: 0,
        why: 'Precipitation is water falling from the sky.'
      },
      {
        q: 'Does the water cycle ever stop?',
        options: ['Yes, after it rains', 'No, it goes around and around', 'Only in summer'],
        answer: 1,
        why: 'It is a cycle, so it keeps going again and again.'
      }
    ],

    // Questions the chatbot can answer about this lesson (matched by the `keys` words).
    // Put the more specific entries first.
    faq: [
      { keys: ['evaporat', 'vapor', 'vapour'], answer: 'Evaporation is when the Sun warms water and it floats up into the air as invisible vapor, like wet clothes drying in the sun. ☀️' },
      { keys: ['condens'], answer: 'Condensation is when vapor gets cold and turns back into tiny drops. Lots of these drops together make a cloud. ☁️' },
      { keys: ['precipitat', 'why does it rain', 'how does rain', 'why rain', 'rain'], answer: 'Rain falls when the drops in a cloud get too heavy to stay up. Scientists call water falling from the sky "precipitation". 🌧️' },
      { keys: ['collect', 'river', 'stream', 'lake'], answer: 'Collection is when rain runs downhill into streams, rivers and lakes. Then the water is ready to start its trip again. 💧' },
      { keys: ['cloud'], answer: 'A cloud is a big group of tiny water drops floating in the sky. ☁️' },
      { keys: ['sun'], answer: 'The Sun gives the heat that lifts water up into the air. Without the Sun, the water cycle would not start! ☀️' },
      { keys: ['water cycle', 'cycle'], answer: 'The water cycle is water\'s never-ending trip: up (evaporation), clouds (condensation), down (precipitation), and back to the lake (collection). 🔄' }
    ]
  }
];
