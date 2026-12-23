// Pokémon Aetheris — FireRed-style Data (All-Gen Sample + Mega Evolution + 3 Maps)

const TYPES = {
  Normal:   { Rock: 0.5, Ghost: 0, Steel: 0.5 },
  Fire:     { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5, Dragon: 0.5, Steel: 2 },
  Water:    { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2, Dragon: 0.5 },
  Grass:    { Fire: 0.5, Water: 2, Grass: 0.5, Poison: 0.5, Ground: 2, Flying: 0.5, Bug: 0.5, Rock: 2, Dragon: 0.5, Steel: 0.5 },
  Electric: { Water: 2, Grass: 0.5, Electric: 0.5, Ground: 0, Flying: 2, Dragon: 0.5 },
  Fighting: { Normal: 2, Ice: 2, Poison: 0.5, Flying: 0.5, Psychic: 0.5, Bug: 0.5, Rock: 2, Ghost: 0, Dark: 2, Steel: 2, Fairy: 0.5 },
  Flying:   { Grass: 2, Electric: 0.5, Fighting: 2, Bug: 2, Rock: 0.5, Steel: 0.5 },
  Psychic:  { Fighting: 2, Poison: 2, Psychic: 0.5, Dark: 0, Steel: 0.5 },
  Bug:      { Fire: 0.5, Grass: 2, Fighting: 0.5, Poison: 0.5, Flying: 0.5, Psychic: 2, Ghost: 0.5, Dark: 2, Steel: 0.5, Fairy: 0.5 },
  Ghost:    { Normal: 0, Psychic: 2, Ghost: 2, Dark: 0.5 },
  Dragon:   { Dragon: 2, Steel: 0.5, Fairy: 0 },
  Dark:     { Fighting: 0.5, Psychic: 2, Ghost: 2, Dark: 0.5, Fairy: 0.5 },
  Steel:    { Fire: 0.5, Water: 0.5, Electric: 0.5, Ice: 2, Rock: 2, Steel: 0.5, Fairy: 2 },
  Fairy:    { Fire: 0.5, Fighting: 2, Poison: 0.5, Dragon: 2, Dark: 2, Steel: 0.5 },
  Rock:     { Fire: 2, Ice: 2, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2, Steel: 0.5 },
  Ground:   { Fire: 2, Grass: 0.5, Electric: 2, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2, Steel: 2 }
};

function getTypeEffectiveness(moveType, defTypes) {
  let mult = 1;
  const chart = TYPES[moveType] || {};
  for (const t of defTypes) {
    if (chart[t] !== undefined) mult *= chart[t];
  }
  return mult;
}

const MOVES = {
  Tackle:       { name: "Tackle", type: "Normal", power: 40, acc: 100 },
  Scratch:      { name: "Scratch", type: "Normal", power: 40, acc: 100 },
  QuickAttack:  { name: "Quick Attack", type: "Normal", power: 40, acc: 100 },
  Ember:        { name: "Ember", type: "Fire", power: 40, acc: 100 },
  FlameWheel:   { name: "Flame Wheel", type: "Fire", power: 60, acc: 100 },
  Flamethrower: { name: "Flamethrower", type: "Fire", power: 90, acc: 100 },
  WaterGun:     { name: "Water Gun", type: "Water", power: 40, acc: 100 },
  AquaJet:      { name: "Aqua Jet", type: "Water", power: 45, acc: 100 },
  Surf:         { name: "Surf", type: "Water", power: 90, acc: 100 },
  VineWhip:     { name: "Vine Whip", type: "Grass", power: 45, acc: 100 },
  RazorLeaf:    { name: "Razor Leaf", type: "Grass", power: 55, acc: 95 },
  LeafBlade:    { name: "Leaf Blade", type: "Grass", power: 90, acc: 100 },
  ThunderShock: { name: "Thunder Shock", type: "Electric", power: 40, acc: 100 },
  Thunderbolt:  { name: "Thunderbolt", type: "Electric", power: 90, acc: 100 },
  Bite:         { name: "Bite", type: "Dark", power: 60, acc: 100 },
  ShadowBall:   { name: "Shadow Ball", type: "Ghost", power: 80, acc: 100 },
  AuraSphere:   { name: "Aura Sphere", type: "Fighting", power: 80, acc: 100 },
  ForcePalm:    { name: "Force Palm", type: "Fighting", power: 60, acc: 100 },
  Moonblast:    { name: "Moonblast", type: "Fairy", power: 95, acc: 100 },
  FairyWind:    { name: "Fairy Wind", type: "Fairy", power: 40, acc: 100 },
  DragonClaw:   { name: "Dragon Claw", type: "Dragon", power: 80, acc: 100 },
  WingAttack:   { name: "Wing Attack", type: "Flying", power: 60, acc: 100 },
  BugBite:      { name: "Bug Bite", type: "Bug", power: 60, acc: 100 },
  Psychic:      { name: "Psychic", type: "Psychic", power: 90, acc: 100 },
  Confusion:    { name: "Confusion", type: "Psychic", power: 50, acc: 100 },
  IronHead:     { name: "Iron Head", type: "Steel", power: 80, acc: 100 },
  RockSlide:    { name: "Rock Slide", type: "Rock", power: 75, acc: 90 },
  Earthquake:   { name: "Earthquake", type: "Ground", power: 100, acc: 100 }
};

// All-Generation Representative Pokédex + Mega Evolutions
const POKEDEX = {
  // Gen 1
  1:   { id: 1, name: "Bulbasaur", gen: 1, types: ["Grass"], hp: 45, atk: 49, def: 49, spd: 45, color: "#58b858", moves: ["Tackle", "VineWhip", "RazorLeaf"], evolveTo: 3, evolveLv: 16 },
  3:   { id: 3, name: "Venusaur", gen: 1, types: ["Grass"], hp: 80, atk: 82, def: 83, spd: 80, color: "#3d9447", moves: ["VineWhip", "RazorLeaf", "LeafBlade", "Earthquake"], mega: { name: "Mega Venusaur", types: ["Grass"], hp: 80, atk: 100, def: 123, spd: 80, color: "#2d7a36" } },
  4:   { id: 4, name: "Charmander", gen: 1, types: ["Fire"], hp: 39, atk: 52, def: 43, spd: 65, color: "#e86a33", moves: ["Scratch", "Ember", "FlameWheel"], evolveTo: 6, evolveLv: 16 },
  6:   { id: 6, name: "Charizard", gen: 1, types: ["Fire", "Flying"], hp: 78, atk: 84, def: 78, spd: 100, color: "#e85325", moves: ["FlameWheel", "WingAttack", "Flamethrower", "DragonClaw"], mega: { name: "Mega Charizard X", types: ["Fire", "Dragon"], hp: 78, atk: 130, def: 111, spd: 100, color: "#2c3545" } },
  7:   { id: 7, name: "Squirtle", gen: 1, types: ["Water"], hp: 44, atk: 48, def: 65, spd: 43, color: "#4aa3df", moves: ["Tackle", "WaterGun", "Bite"], evolveTo: 9, evolveLv: 16 },
  9:   { id: 9, name: "Blastoise", gen: 1, types: ["Water"], hp: 79, atk: 83, def: 100, spd: 78, color: "#2b7ec1", moves: ["WaterGun", "AquaJet", "Surf", "Bite"], mega: { name: "Mega Blastoise", types: ["Water"], hp: 79, atk: 103, def: 120, spd: 78, color: "#1d5d96" } },
  25:  { id: 25, name: "Pikachu", gen: 1, types: ["Electric"], hp: 35, atk: 55, def: 40, spd: 90, color: "#f5cc2e", moves: ["QuickAttack", "ThunderShock", "Thunderbolt"] },
  94:  { id: 94, name: "Gengar", gen: 1, types: ["Ghost"], hp: 60, atk: 65, def: 60, spd: 110, color: "#6d4c9c", moves: ["ShadowBall", "Bite", "Psychic"], mega: { name: "Mega Gengar", types: ["Ghost"], hp: 60, atk: 170, def: 80, spd: 130, color: "#4a2c70" } },

  // Gen 2
  175: { id: 175, name: "Togepi", gen: 2, types: ["Fairy"], hp: 35, atk: 20, def: 65, spd: 20, color: "#f2e6c9", moves: ["Tackle", "FairyWind"] },
  212: { id: 212, name: "Scizor", gen: 2, types: ["Bug", "Steel"], hp: 70, atk: 130, def: 100, spd: 65, color: "#c93838", moves: ["BugBite", "IronHead", "QuickAttack"], mega: { name: "Mega Scizor", types: ["Bug", "Steel"], hp: 70, atk: 150, def: 140, spd: 75, color: "#9e1c1c" } },

  // Gen 3
  282: { id: 282, name: "Gardevoir", gen: 3, types: ["Psychic", "Fairy"], hp: 68, atk: 125, def: 65, spd: 80, color: "#75d68a", moves: ["Confusion", "Psychic", "Moonblast"], mega: { name: "Mega Gardevoir", types: ["Psychic", "Fairy"], hp: 68, atk: 165, def: 65, spd: 100, color: "#e6f5eb" } },

  // Gen 4
  447: { id: 447, name: "Riolu", gen: 4, types: ["Fighting"], hp: 40, atk: 70, def: 40, spd: 60, color: "#3d85c6", moves: ["QuickAttack", "ForcePalm", "Bite"], evolveTo: 448, evolveLv: 12 },
  448: { id: 448, name: "Lucario", gen: 4, types: ["Fighting", "Steel"], hp: 70, atk: 110, def: 70, spd: 90, color: "#2c6cb0", moves: ["ForcePalm", "AuraSphere", "IronHead", "QuickAttack"], mega: { name: "Mega Lucario", types: ["Fighting", "Steel"], hp: 70, atk: 145, def: 88, spd: 112, color: "#1d4b82" } },
  445: { id: 445, name: "Garchomp", gen: 4, types: ["Dragon", "Ground"], hp: 108, atk: 130, def: 95, spd: 102, color: "#38508c", moves: ["DragonClaw", "Earthquake", "Bite"], mega: { name: "Mega Garchomp", types: ["Dragon", "Ground"], hp: 108, atk: 170, def: 115, spd: 92, color: "#263663" } },

  // Gen 5
  570: { id: 570, name: "Zorua", gen: 5, types: ["Dark"], hp: 40, atk: 65, def: 40, spd: 65, color: "#4d4d59", moves: ["Scratch", "Bite", "ShadowBall"] },

  // Gen 6
  658: { id: 658, name: "Greninja", gen: 6, types: ["Water", "Dark"], hp: 72, atk: 95, def: 67, spd: 122, color: "#2e5da8", moves: ["AquaJet", "Surf", "Bite", "QuickAttack"] },
  661: { id: 661, name: "Fletchling", gen: 6, types: ["Normal", "Flying"], hp: 45, atk: 50, def: 43, spd: 62, color: "#d95b43", moves: ["Tackle", "QuickAttack", "WingAttack"] },

  // Gen 7
  778: { id: 778, name: "Mimikyu", gen: 7, types: ["Ghost", "Fairy"], hp: 55, atk: 90, def: 80, spd: 96, color: "#e8d589", moves: ["ShadowBall", "FairyWind", "Moonblast"] },

  // Gen 8
  821: { id: 821, name: "Rookidee", gen: 8, types: ["Flying"], hp: 38, atk: 47, def: 35, spd: 57, color: "#3b65b8", moves: ["Tackle", "WingAttack", "QuickAttack"] },

  // Gen 9
  906: { id: 906, name: "Sprigatito", gen: 9, types: ["Grass"], hp: 40, atk: 61, def: 54, spd: 65, color: "#68c768", moves: ["Scratch", "VineWhip", "Bite"] },
  909: { id: 909, name: "Fuecoco", gen: 9, types: ["Fire"], hp: 67, atk: 45, def: 59, spd: 36, color: "#e04f3f", moves: ["Tackle", "Ember", "Bite"] },
  912: { id: 912, name: "Quaxly", gen: 9, types: ["Water"], hp: 55, atk: 65, def: 45, spd: 50, color: "#5cb3e8", moves: ["Tackle", "WaterGun", "WingAttack"] },
  959: { id: 959, name: "Tinkaton", gen: 9, types: ["Fairy", "Steel"], hp: 85, atk: 75, def: 77, spd: 94, color: "#e88ab4", moves: ["FairyWind", "IronHead", "Moonblast"] }
};

// Tile Legend:
// 0 = Grass, 1 = Tree (solid), 2 = Path, 3 = Tall Grass (wild), 4 = Water (solid)
// 5 = Building Wall (solid), 6 = Roof (solid), 7 = Door (warp/interact), 8 = Flower, 9 = Sign (solid)

const MAPS = {
  solace_town: {
    name: "Solace Town",
    width: 16,
    height: 14,
    tiles: [
      [1,1,1,1,1,1,1,2,2,1,1,1,1,1,1,1],
      [1,0,0,8,0,0,0,2,2,0,0,8,0,0,0,1],
      [1,0,6,6,6,6,0,2,2,0,6,6,6,6,0,1],
      [1,0,5,5,7,5,0,2,2,0,5,7,5,5,0,1],
      [1,0,0,9,2,0,0,2,2,0,0,2,9,0,0,1],
      [1,0,0,0,2,2,2,2,2,2,2,2,0,0,0,1],
      [1,8,0,0,2,0,0,0,0,0,0,2,0,0,8,1],
      [1,0,0,0,2,0,4,4,4,4,0,2,0,0,0,1],
      [1,0,0,0,2,0,4,4,4,4,0,2,0,0,0,1],
      [1,0,8,0,2,0,0,0,0,0,0,2,0,8,0,1],
      [1,0,0,0,2,2,2,2,2,2,2,2,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    warps: [
      { x: 7, y: 0, to: "whispering_woods", tx: 7, ty: 14 },
      { x: 8, y: 0, to: "whispering_woods", tx: 8, ty: 14 }
    ],
    npcs: [
      {
        id: "mom", name: "Mom", x: 4, y: 4, color: "#e87ca6",
        dialog: ["Mom: Welcome home, sweetheart! Let me heal your Pokémon."],
        heal: true
      },
      {
        id: "cypress", name: "Prof. Cypress", x: 11, y: 4, color: "#dcdcdc",
        dialog: ["Prof. Cypress: The Aetheris Region is home to Pokémon from every generation!", "Head north into Whispering Woods to test your skills and reach Lumina City!"]
      },
      {
        id: "rival", name: "Rival Kael", x: 7, y: 2, color: "#d94e4e",
        dialog: ["Kael: Hey! Think you can beat me before heading to Whispering Woods? Let's battle!"],
        trainer: {
          name: "Rival Kael",
          party: [{ id: 25, lv: 5 }],
          reward: 300,
          defeatedFlag: "beat_kael_1",
          afterDialog: ["Kael: Not bad! I'm heading to Lumina City Gym. See ya!"]
        }
      }
    ],
    signs: [
      { x: 3, y: 4, text: "Player's House — Mom is always ready to heal your team." },
      { x: 12, y: 4, text: "Prof. Cypress's Aetheris Research Lab." }
    ],
    encounters: []
  },

  whispering_woods: {
    name: "Whispering Woods",
    width: 16,
    height: 16,
    tiles: [
      [1,1,1,1,1,1,1,2,2,1,1,1,1,1,1,1],
      [1,3,3,3,0,0,0,2,2,0,0,3,3,3,0,1],
      [1,3,3,3,0,1,0,2,2,0,1,3,3,3,0,1],
      [1,0,0,0,0,1,0,2,2,0,1,0,0,0,0,1],
      [1,0,1,1,0,0,0,2,2,0,0,0,1,1,0,1],
      [1,0,3,3,3,3,0,2,2,0,3,3,3,3,0,1],
      [1,0,3,3,3,3,0,2,2,0,3,3,3,3,0,1],
      [1,0,0,0,0,0,0,2,2,0,0,0,0,0,0,1],
      [1,1,1,0,1,1,0,2,2,0,1,1,0,1,1,1],
      [1,3,3,0,0,0,0,2,2,0,0,0,0,3,3,1],
      [1,3,3,3,3,0,0,2,2,0,0,3,3,3,3,1],
      [1,0,0,0,0,0,0,2,2,0,0,0,0,0,0,1],
      [1,0,8,0,0,0,0,2,2,0,0,0,0,8,0,1],
      [1,0,0,0,0,0,0,2,2,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,2,2,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    warps: [
      { x: 7, y: 14, to: "solace_town", tx: 7, ty: 1 },
      { x: 8, y: 14, to: "solace_town", tx: 8, ty: 1 },
      { x: 7, y: 0, to: "lumina_city", tx: 7, ty: 12 },
      { x: 8, y: 0, to: "lumina_city", tx: 8, ty: 12 }
    ],
    npcs: [
      {
        id: "ranger", name: "Ranger Aria", x: 6, y: 7, color: "#4ea854",
        dialog: ["Aria: Whispering Woods connects Solace Town to Lumina City.", "Here, take this Mega Ring! If your Pokémon can Mega Evolve, press MEGA in battle!"],
        giveMegaRing: true
      },
      {
        id: "bugcatcher", name: "Bug Catcher Leo", x: 9, y: 4, color: "#9c7a3c",
        dialog: ["Leo: My multi-gen team will stop you right here!"],
        trainer: {
          name: "Bug Catcher Leo",
          party: [{ id: 661, lv: 5 }, { id: 821, lv: 6 }],
          reward: 240,
          defeatedFlag: "beat_leo",
          afterDialog: ["Leo: Whoa, you're strong! Lumina City is just ahead."]
        }
      }
    ],
    signs: [],
    encounters: [
      { id: 25, minLv: 3, maxLv: 5 },   // Pikachu (Gen 1)
      { id: 447, minLv: 4, maxLv: 6 },  // Riolu (Gen 4)
      { id: 570, minLv: 4, maxLv: 6 },  // Zorua (Gen 5)
      { id: 661, minLv: 3, maxLv: 5 },  // Fletchling (Gen 6)
      { id: 778, minLv: 5, maxLv: 7 },  // Mimikyu (Gen 7)
      { id: 821, minLv: 3, maxLv: 5 },  // Rookidee (Gen 8)
      { id: 906, minLv: 4, maxLv: 6 }   // Sprigatito (Gen 9)
    ]
  },

  lumina_city: {
    name: "Lumina City",
    width: 16,
    height: 14,
    tiles: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,6,6,6,0,0,6,6,6,6,0,6,6,6,1],
      [1,0,5,7,5,0,0,5,5,7,5,0,5,7,5,1],
      [1,0,0,2,0,0,0,0,0,2,0,0,0,2,0,1],
      [1,0,0,2,2,2,2,2,2,2,2,2,2,2,0,1],
      [1,8,0,2,0,0,0,0,0,0,0,0,0,2,8,1],
      [1,0,0,2,0,4,4,4,4,4,4,0,0,2,0,1],
      [1,0,0,2,0,4,4,4,4,4,4,0,0,2,0,1],
      [1,0,0,2,2,2,2,2,2,2,2,2,2,2,0,1],
      [1,0,0,0,0,0,0,2,2,0,0,0,0,0,0,1],
      [1,0,8,0,0,0,0,2,2,0,0,0,0,8,0,1],
      [1,1,1,1,1,1,1,2,2,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    warps: [
      { x: 7, y: 12, to: "whispering_woods", tx: 7, ty: 1 },
      { x: 8, y: 12, to: "whispering_woods", tx: 8, ty: 1 }
    ],
    npcs: [
      {
        id: "nurse", name: "Nurse Joy", x: 3, y: 4, color: "#ff85b3",
        dialog: ["Nurse Joy: Welcome to Lumina City Pokémon Center! Your team is fully healed!"],
        heal: true
      },
      {
        id: "mart", name: "Poké Mart Clerk", x: 13, y: 4, color: "#4d88ff",
        dialog: ["Clerk: Here are 5 free Poké Balls & 2 Potions for your Aetheris journey!"],
        giveItems: true
      },
      {
        id: "lyra", name: "Gym Leader Lyra", x: 9, y: 4, color: "#c94dff",
        dialog: ["Lyra: Welcome to Lumina Gym! Show me the bond between you and your Pokémon!"],
        trainer: {
          name: "Gym Leader Lyra",
          party: [{ id: 959, lv: 8 }, { id: 282, lv: 10 }],
          reward: 1200,
          defeatedFlag: "beat_lyra",
          afterDialog: ["Lyra: Incredible! You earned the Lumina Badge! Your adventure in Aetheris has just begun!"]
        }
      }
    ],
    signs: [],
    encounters: []
  }
};
