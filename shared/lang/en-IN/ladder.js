// Reviewed template lines for Rohan's doubts, hints and explanations (English).
// Rohan only ever speaks these lines; nothing is generated while the child plays.
// claim: Rohan makes this mistake himself   heard: the idea, repeated
// test: a question that lets the child see the problem   hint, explain: the ladder
export const strings = {
  confused: 'Hmm, I heard that {heard}. Now I am confused!',
  thinkAgain: 'Let us think once more.',
  hintTime: 'Here is a little hint.',
  explainTime: 'Let me tell you what I found out.',
  sayBack: 'Now you tell me, in your own words.',
  fixedIt: 'You fixed it! Now I understand.',
  noWorry: 'That is okay! We can work it out together.',
  saidBack: 'Thank you for telling me.',
  goodThinking: 'Oh, you spotted something!',
  fixedTitle: 'I fixed it!',
  youSaid: 'First you said:',
  heardYou: 'You said:',
  rohanAsked: 'Rohan wondered:',
  youFixed: 'Then you said:',
  withHint: 'with a hint',
  handsOn: 'Hands-free on',
  handsOff: 'Hands-free off',
  pause: 'Pause',
  resume: 'Go on',
  paused: 'Paused. Tap Go on when you are ready.',
  pausedTap: 'Okay, I will wait. Tap the mic when you are ready.',
  yourTurn: 'Your turn, speak now!',
  autoFallback: 'Hands-free has stopped. Tap the mic and talk.',
  commands: 'You can say: repeat · help · pause · go home',
  toLearn: 'To think about:',
};

export const misconceptions = {
  leaves: {
    LM1: {
      heard: 'plants eat soil for their food',
      test: 'If plants ate the soil, why does the soil in a flower pot not run out?',
      hint: 'Look at the green leaves in the sunshine. What are they busy doing?',
      explain: 'Plants take water and minerals from soil. Their food is made mostly in the green leaves, using sunlight, water and air.',
    },
    LM2: {
      heard: 'sunlight itself is the food of leaves',
      test: 'If sunlight alone were the food, would a plant in sunshine stay healthy without any water?',
      hint: 'Sunlight gives the energy. What do the leaves cook with it?',
      explain: 'Sunlight is not the food. Leaves use the energy of sunlight to make food from water and air.',
    },
    LM3: {
      claim: 'So leaves use oxygen from the air to make their food, right?',
      heard: 'leaves use oxygen to make food',
      test: 'If leaves needed oxygen to cook their food, why would they send oxygen out while cooking?',
      hint: 'It is the gas that we breathe out.',
      explain: 'To make food, leaves take in carbon dioxide from the air and give out oxygen.',
    },
    LM4: {
      claim: 'So leaves make their food at night, using moonlight, right?',
      heard: 'leaves make food at night, by the moon or a lamp',
      test: 'Moonlight is very faint. Could a plant grow well if it only ever got moonlight?',
      hint: 'When is there really bright light outside?',
      explain: 'Moonlight and small lamps are far too weak. Leaves make their food in bright light, like sunlight in the day.',
    },
    LM5: {
      heard: 'roots make the food of the plant',
      test: 'Roots stay under the ground in the dark. How would they get sunlight to make food?',
      hint: 'Which part of the plant is green and spread out in the sun?',
      explain: 'Roots take water from the soil and send it up. The green leaves make the food.',
    },
    LM6: {
      heard: 'plants do not need sunlight',
      test: 'Then why does a plant kept in a dark cupboard turn pale and weak?',
      hint: 'Think about what shines on the leaves in the day.',
      explain: 'Leaves need sunlight to make food. In the dark, a green plant slowly turns pale and weak.',
    },
    LM7: {
      heard: 'plants need only water',
      test: 'If water were enough, would a plant in a dark cupboard grow well with lots of water?',
      hint: 'Besides water, what shines on the leaf, and what is all around it?',
      explain: 'Water is not the whole meal. Leaves make food from water and air, using sunlight.',
    },
  },
  evaporation: {
    EM1: {
      heard: 'the water vanishes forever',
      test: 'If water vanished forever, where would the rain get its water from?',
      hint: 'Think of the steam over hot tea. Where does it go?',
      explain: 'The water is not destroyed. It turns into water vapour, which we cannot see, and mixes into the air.',
    },
    EM2: {
      claim: 'So when clothes dry, the water just stays hidden inside the cloth, right?',
      heard: 'the water stays inside the cloth',
      test: 'If the water stayed inside, why is a dry shirt lighter than a wet one?',
      hint: 'The water has left the shirt. What is all around the shirt?',
      explain: 'The water leaves the cloth. It turns into vapour and goes into the air.',
    },
    EM3: {
      heard: 'the sun drinks the water',
      test: 'The sun has no mouth. And how does a shirt dry even in the shade?',
      hint: 'Warmth changes water into something we cannot see. What is it?',
      explain: 'The sun does not drink water. Warmth helps water turn into vapour, which mixes into the air.',
    },
    EM4: {
      heard: 'clothes can dry only in sunshine',
      test: 'Then how does a towel dry indoors under a fan, with no sunshine?',
      hint: 'What else, besides sunshine, helps clothes dry?',
      explain: 'Clothes can dry in the shade too, only more slowly. Wind and warmth help water turn into vapour.',
    },
    EM5: {
      claim: 'So wet clothes dry faster when it is cold, right?',
      heard: 'cold makes clothes dry faster',
      test: 'Then why do we hang wet clothes in the warm sun and not in a cold corner?',
      hint: 'Think of a warm windy day and a cold still day. When does washing dry first?',
      explain: 'Clothes usually dry faster when it is warm or windy. Cold slows drying down.',
    },
    EM6: {
      heard: 'water becomes vapour only when it boils',
      test: 'If water had to boil first, how would wet clothes that never boil still dry?',
      hint: 'Does a puddle on the road need to boil before it dries up?',
      explain: 'Water can turn into vapour without boiling. It happens at its surface, faster when it is warm or windy.',
    },
    EM7: {
      heard: 'all the water goes down into the ground',
      test: 'A shirt soon stops dripping but is still wet. Where does the rest of the water go?',
      hint: 'It goes somewhere all around the shirt, and you cannot see it.',
      explain: 'Some water may drip, but the rest turns into vapour and goes into the air.',
    },
  },
  friction: {
    FM1: {
      heard: 'smooth surfaces have more friction',
      test: 'If smooth floors had more friction, why do feet slip so easily on smooth tiles?',
      hint: 'Slide a coin on glass and on rough cloth. Where does it stop sooner?',
      explain: 'Rough surfaces usually give more friction. Smooth ones usually give less, so things slide further.',
    },
    FM2: {
      claim: 'So friction pushes a sliding coin to go faster, right?',
      heard: 'friction makes the coin go faster',
      test: 'If friction made the coin faster, why does the coin slow down and stop?',
      hint: 'Does friction push along with the sliding, or against it?',
      explain: 'Friction pushes against the sliding. It slows the coin down until it stops.',
    },
    FM3: {
      claim: 'So a sliding coin stops all by itself, and nothing slows it, right?',
      heard: 'the coin stops all by itself',
      test: 'If nothing slows it, why does a coin go further on glass than on cloth?',
      hint: 'What is the coin rubbing against while it slides?',
      explain: 'The coin does not stop by itself. Friction between the coin and the surface slows it down.',
    },
    FM4: {
      heard: 'friction acts without touching',
      test: 'Hold a coin in the air above a table. Can the table rub it then?',
      hint: 'For rubbing, what must two things be doing?',
      explain: 'The table can rub the coin only when they touch. Friction acts where things touch.',
    },
    FM5: {
      heard: 'a smooth surface has no friction at all',
      test: 'If a smooth table had no friction at all, why does a sliding coin still stop on it?',
      hint: 'Is the rubbing completely gone there, or just smaller?',
      explain: 'Smooth surfaces still have some friction, usually less than rough ones.',
    },
    FM6: {
      heard: 'gravity stops the sliding coin',
      test: 'Gravity pulls the coin downwards. How could a downward pull stop a coin moving sideways?',
      hint: 'Think of what rubs the bottom of the coin.',
      explain: 'Gravity presses the coin on the table. Friction, acting against the sliding, is what slows it down.',
    },
  },
};

export const help = {
  leaves: {
    L1: { hint: 'Think of the green parts of a plant. What job do they do for it?', explain: 'Leaves make food for the whole plant.' },
    L2: { hint: 'What comes from the sky in the day and lights up the leaves?', explain: 'Leaves need sunlight to make their food.' },
    L3: { hint: 'One thing comes up from the roots, and one is all around the leaf. What are they?', explain: 'Leaves also need water and air to make food.' },
  },
  evaporation: {
    E1: { hint: 'Think of steam over hot tea. What has the water turned into?', explain: 'The water turns into water vapour.' },
    E2: { hint: 'The vapour leaves the cloth. What is all around the cloth?', explain: 'The water vapour goes into the air.' },
    E3: { hint: 'On what kind of day does washing dry first?', explain: 'Warmth or wind makes clothes dry faster.' },
  },
  friction: {
    F1: { hint: 'Rub your palms together. What must two things be doing for friction?', explain: 'Friction acts between surfaces that touch.' },
    F2: { hint: 'The coin was moving. What did friction do to it?', explain: 'Friction works against sliding and slows the coin down.' },
    F3: { hint: 'Think of a coin on glass and on rough cloth. Where is sliding harder?', explain: 'Rough surfaces usually give more friction than smooth ones.' },
  },
};
