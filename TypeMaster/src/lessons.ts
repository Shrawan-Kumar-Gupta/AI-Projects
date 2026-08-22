/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Lesson, Achievement, CosmeticItem } from './types';

export const DEFAULT_LESSONS: Lesson[] = [
  // BEGINNER LESSONS
  {
    id: 'b1',
    title: 'Home Row Basics',
    difficulty: 'Beginner',
    category: 'Home Row',
    instruction: 'Place your fingers on the Home Row. Left hand: A-S-D-F. Right hand: J-K-L-;. Rest your thumbs on the Spacebar.',
    text: 'asdf jkl; asdf jkl; a s d f j k l ; asdf jkl; fads jalk sda; flkj dsa; lkfj',
    fingerGuide: 'Use Left Pinky (A), Ring (S), Middle (D), Index (F). Use Right Index (J), Middle (K), Ring (L), Pinky (;).'
  },
  {
    id: 'b2',
    title: 'Expanding Home Row: G & H',
    difficulty: 'Beginner',
    category: 'Home Row',
    instruction: 'Reach inward with your index fingers. Reach from F to G with Left Index, and J to H with Right Index.',
    text: 'asdfg hjkl; fgha jshd kfgl ;haj fads g j h fgh hgf asdfg hjkl;',
    fingerGuide: 'Reach F to G with Left Index. Reach J to H with Right Index. Return back immediately.'
  },
  {
    id: 'b3',
    title: 'Top Row: E & I',
    difficulty: 'Beginner',
    category: 'Top Row',
    instruction: 'Reach upward from D to E with your left middle finger. Reach from K to I with your right middle finger.',
    text: 'ded kik ded kik e i ed di de ki deki deidei kikiki see see did did ide ide',
    fingerGuide: 'Left Middle to E, Right Middle to I. Keep other fingers hovering near the home row.'
  },
  {
    id: 'b4',
    title: 'Top Row: Q, W, R, T, Y, U, O, P',
    difficulty: 'Beginner',
    category: 'Top Row',
    instruction: 'Reach your other fingers to the top row. Q (pinky), W (ring), R/T (index) for Left. Y/U (index), O (ring), P (pinky) for Right.',
    text: 'quiet power write route proud output tree your out pour wire write row tour',
    fingerGuide: 'Left pinky/ring/index to Q/W/R/T. Right index/ring/pinky to Y/U/O/P.'
  },
  {
    id: 'b5',
    title: 'Bottom Row Basics: V, B, N, M',
    difficulty: 'Beginner',
    category: 'Bottom Row',
    instruction: 'Reach downward. Left index to V and B. Right index to N and M.',
    text: 'vbnm vbnm vb nm mv bn vm nb van ban man name main verb norm vein born morn',
    fingerGuide: 'Left index to V/B. Right index to N/M.'
  },
  {
    id: 'b6',
    title: 'Complete Bottom Row: Z, X, C, ,, ., /',
    difficulty: 'Beginner',
    category: 'Bottom Row',
    instruction: 'Reach other fingers downward. Z (pinky), X (ring), C (middle) for Left. Comma (middle), Period (ring), Slash (pinky) for Right.',
    text: 'zxc ,./ zxc ,./ zero exam code vex calm zone box wax. come, next, over, zoom.',
    fingerGuide: 'Left Pinky (Z), Ring (X), Middle (C). Right Middle (,), Ring (.), Pinky (/).'
  },

  // INTERMEDIATE LESSONS
  {
    id: 'i1',
    title: 'Longer Words & Double Letters',
    difficulty: 'Intermediate',
    category: 'Word Control',
    instruction: 'Practice double letters (like oo, ee, ll) and maintain a steady, rolling rhythm without pausing.',
    text: 'better summer follow yellow balloon classic sudden little look keep sweet speed green balloon bubble follow',
    fingerGuide: 'Ensure you release the key quickly and do not double-click with extra force.'
  },
  {
    id: 'i2',
    title: 'Punctuation & Shift Key',
    difficulty: 'Intermediate',
    category: 'Punctuation',
    instruction: 'Use opposite Shift keys: hold Right Shift for left-hand capitals, and Left Shift for right-hand capitals.',
    text: 'Hello, world! My name is TypeMaster. Let\'s practice; is this correct? Yes, it is.',
    fingerGuide: 'Left pinky on Left Shift, or Right pinky on Right Shift depending on the target letter.'
  },
  {
    id: 'i3',
    title: 'Compound Sentences',
    difficulty: 'Intermediate',
    category: 'Flow Practice',
    instruction: 'Keep your eyes on the screen. Avoid looking down at your hands even for complex commas and full-stops.',
    text: 'Typing is an art, and practice makes it perfect. The quick brown fox jumps over the lazy dog, while the sun rises.',
    fingerGuide: 'Vary rhythm slightly for spacebar and punctuation, but maintain focus on text ahead.'
  },

  // ADVANCED LESSONS
  {
    id: 'a1',
    title: 'Academic Paragraphs',
    difficulty: 'Advanced',
    category: 'Articles',
    instruction: 'This lesson tests your stamina. Focus on keeping your accuracy above 95% first, then accelerate WPM.',
    text: 'Artificial intelligence is reshaping how humanity interacts with computational devices. From speech recognition to autonomous navigation systems, modern software employs complex neural networks designed to mimic biological structures. Touch typing enables humans to keep pace with these powerful generative technologies.',
    fingerGuide: 'Focus on breathing, sit upright, and maintain an even wrist height.'
  },
  {
    id: 'a2',
    title: 'Technical Jargon & Complex Numbers',
    difficulty: 'Advanced',
    category: 'Symbols',
    instruction: 'Mix letters, uppercase codes, and numbers. Perfect for legal, engineering, or research workflows.',
    text: 'Section 4.12: The CPU speed reached 4.80GHz, consuming 125W with a temp of 65C. Latency was measured at < 0.05ms (ID: #993B-A9).',
    fingerGuide: 'Reach to the number row using the closest finger for each respective column. Do not hover.'
  },

  // PROGRAMMING LESSONS
  {
    id: 'p1',
    title: 'JavaScript Juggernaut',
    difficulty: 'Programming',
    category: 'JavaScript',
    instruction: 'Familiarize yourself with parentheses, curly braces, and assignment operators.',
    text: 'const calculateWpm = (chars, time) => { return Math.round((chars / 5) / (time / 60)); }; console.log(calculateWpm(250, 60));',
    fingerGuide: 'Reach Right Pinky for [ ], { }, ( ), - and =.'
  },
  {
    id: 'p2',
    title: 'Python Paradigms',
    difficulty: 'Programming',
    category: 'Python',
    instruction: 'Practice double underscores, colons, brackets, and indents which are core to Python files.',
    text: 'def __init__(self, name, age=18): self.name = name self.age = age if self.age >= 18: print(f"{self.name} is eligible.")',
    fingerGuide: 'Right middle for colon (:), right ring/pinky for quotes (\').'
  },
  {
    id: 'p3',
    title: 'HTML Boilerplate & CSS Styles',
    difficulty: 'Programming',
    category: 'Web Tech',
    instruction: 'Practice tags, attributes, and CSS brackets.',
    text: '<div class="flex items-center justify-between p-4 bg-slate-900 border-b border-emerald-500"> <h1 class="text-xl font-bold">TypeMaster AI</h1> </div>',
    fingerGuide: 'Shift + commas for angle brackets (< >). Close tags carefully.'
  }
];

export const DEFAULT_QUOTES: string[] = [
  "The quick brown fox jumps over the lazy dog.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "In the middle of difficulty lies opportunity. Keep your hands relaxed and your wrists level.",
  "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.",
  "You miss one hundred percent of the shots you do not take. Speed will follow accuracy.",
  "A person who never made a mistake never tried anything new. Slow down on errors.",
  "Continuous improvement is better than delayed perfection. Relax your shoulders and focus.",
  "Code is like humor. When you have to explain it, it is bad. Make sure your curly braces are neat.",
  "Simplicity is the soul of efficiency. Typing quickly is about eliminating wasted hand motion.",
  "The only way to do great work is to love what you do. Focus on the word ahead.",
  "Stay hungry, stay foolish. Mastery of touch typing requires dedication and regular practice.",
  "The best way to predict the future is to invent it. Believe in your fingers muscle memory."
];

export const DEFAULT_WORDS: string[] = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
  "people", "into", "year", "your", "good", "some", "could", "them", "see", "other", "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
  "back", "after", "use", "two", "how", "our", "work", "first", "well", "way", "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
  "visual", "keyboard", "engine", "typing", "accuracy", "speed", "score", "level", "master", "avatar", "streak", "theme", "sound", "control", "practice"
];

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach1',
    title: 'First Flight',
    description: 'Complete your very first typing speed test.',
    requirementType: 'tests',
    requirementValue: 1,
    coinReward: 50,
    xpReward: 100,
    unlocked: false
  },
  {
    id: 'ach2',
    title: 'Centurion',
    description: 'Achieve a typing speed of 100 WPM or more on a test.',
    requirementType: 'wpm',
    requirementValue: 100,
    coinReward: 200,
    xpReward: 300,
    unlocked: false
  },
  {
    id: 'ach3',
    title: 'Precision Master',
    description: 'Finish any practice test with a perfect 100% accuracy.',
    requirementType: 'accuracy',
    requirementValue: 100,
    coinReward: 150,
    xpReward: 200,
    unlocked: false
  },
  {
    id: 'ach4',
    title: 'Consistency King',
    description: 'Maintain a 5-day continuous typing streak.',
    requirementType: 'streak',
    requirementValue: 5,
    coinReward: 100,
    xpReward: 150,
    unlocked: false
  },
  {
    id: 'ach5',
    title: 'Typing Enthusiast',
    description: 'Complete a total of 15 speed tests or practice runs.',
    requirementType: 'tests',
    requirementValue: 15,
    coinReward: 150,
    xpReward: 250,
    unlocked: false
  },
  {
    id: 'ach6',
    title: 'Gold Miner',
    description: 'Amass a total savings of 500 Typing Coins.',
    requirementType: 'coins',
    requirementValue: 500,
    coinReward: 100,
    xpReward: 150,
    unlocked: false
  },
  {
    id: 'ach7',
    title: 'Sonic Speedster',
    description: 'Achieve a lightning fast 150 WPM speed.',
    requirementType: 'wpm',
    requirementValue: 150,
    coinReward: 500,
    xpReward: 1000,
    unlocked: false
  }
];

export const DEFAULT_SHOP_ITEMS: CosmeticItem[] = [
  // KEYBOARD SKINS
  {
    id: 'skin_matrix',
    name: 'Digital Matrix',
    type: 'keyboard',
    price: 150,
    value: 'matrix',
    purchased: false,
    previewColor: '#10B981'
  },
  {
    id: 'skin_cyberpunk',
    name: 'Cyber Neon',
    type: 'keyboard',
    price: 250,
    value: 'cyberpunk',
    purchased: false,
    previewColor: '#EC4899'
  },
  {
    id: 'skin_milkshake',
    name: 'Sweet Milkshake',
    type: 'keyboard',
    price: 180,
    value: 'milkshake',
    purchased: false,
    previewColor: '#F43F5E'
  },
  {
    id: 'skin_solarized',
    name: 'Solarized Warm',
    type: 'keyboard',
    price: 100,
    value: 'solarized',
    purchased: false,
    previewColor: '#B45309'
  },

  // KEYBOARD SOUNDS
  {
    id: 'sound_retro',
    name: 'Wood Typewriter',
    type: 'sound',
    price: 80,
    value: 'retro',
    purchased: false
  },
  {
    id: 'sound_bubble',
    name: 'Water Bubble Pop',
    type: 'sound',
    price: 120,
    value: 'bubble',
    purchased: false
  },

  // CURSOR STYLES
  {
    id: 'cursor_underscore',
    name: 'Retro Underscore',
    type: 'cursor',
    price: 50,
    value: 'underscore',
    purchased: false
  },
  {
    id: 'cursor_neon',
    name: 'Neon Pulse Line',
    type: 'cursor',
    price: 100,
    value: 'neon',
    purchased: false
  }
];
