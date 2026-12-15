// Status effects: what each one does and where it comes from.
const PDA_EFFECTS = [
 {
  "key": "Bleed",
  "title": "Bleed",
  "kind": "debuff",
  "color": "#ff002f",
  "desc": "Lose health over time. Will no longer deal damage after the health reaches less than a specific threshold.",
  "does": [
   "Deals its damage every tick",
   "Stops hurting once your health is at 20 + the tick damage or lower",
   "Ignores defense, shield and super shield",
   "Bleed resistance shortens it"
  ],
  "removedBy": [
   "Bandaid",
   "Recovery",
   "Bleed immunity"
  ],
  "immune": [
   "Emerald Amulet (also cuts an active Bleed to 25%)",
   "MCVE SENTINEL RIG"
  ],
  "sources": [
   {
    "name": "10x3 WHALING HARPOON",
    "kind": "ammo",
    "amount": 3,
    "tick": 0.5,
    "length": 30
   },
   {
    "name": "5 KG-SOMAFLUID SLUG",
    "kind": "ammo",
    "amount": 3,
    "tick": 0.5,
    "length": 30
   }
  ],
  "amountLabel": "DAMAGE",
  "notes": [
   "Guns and rounds with a bleed level can cause it too (see BLEED LEVEL ON BULLETS below)."
  ],
  "bleedLevels": [
   "Every round has a bleed level. Level 1 is normal; anything above that is a bleeding round.",
   "How much Bleed each level causes on a hit isn't known yet.",
   "Shops: each level above 1 adds 0.25 to the round's price, before rounding. The full price is (0.1 + damage × damage mult × pellets ÷ 24 + armor pen % × 1.3 + (bleed level − 1) × 0.25), times the round's price multiplier.",
   "Drops: unless a round has a set rarity, a bleed level above 1 makes it rarer. Its drop weight starts at 1000 and loses 40 × its bleed level."
  ],
  "givers": [
   {
    "name": "10x3 WHALING HARPOON",
    "kind": "ammo",
    "amount": 3,
    "tick": 0.5,
    "length": 30
   },
   {
    "name": "5 KG-SOMAFLUID SLUG",
    "kind": "ammo",
    "amount": 3,
    "tick": 0.5,
    "length": 30
   }
  ]
 },
 {
  "key": "Burn",
  "title": "Burn",
  "kind": "debuff",
  "color": "#ff9d00",
  "desc": "Applies slowdown and damage over time. Touching other entities will also spread. Contact with water will stop the burn.",
  "does": [
   "Deals its damage every tick, ignoring defense",
   "Walk speed ×0.6; burn resistance lessens the slow, never below ×0.2",
   "Makes an active Bleed 25% stronger",
   "A stronger or longer Burn on top keeps the higher damage, the longer time and the faster tick",
   "Burn resistance shortens it"
  ],
  "removedBy": [
   "Burn immunity"
  ],
  "immune": [],
  "sources": [
   {
    "name": "Havoc Hotsauce",
    "kind": "item",
    "amount": 15,
    "tick": 0.4,
    "length": 60
   },
   {
    "name": "PTA-AMP BOLTED",
    "kind": "ammo",
    "amount": 2,
    "tick": 0.1,
    "length": 10
   },
   {
    "name": "10x3 GUNGNIR SPEAR",
    "kind": "ammo",
    "amount": 6,
    "tick": 0.5,
    "length": 10
   },
   {
    "name": "Gasoline",
    "kind": "ammo",
    "amount": 3,
    "tick": 0.5,
    "length": 30
   },
   {
    "name": "5.56x45mm INC+",
    "kind": "ammo",
    "amount": 0.5,
    "tick": 0.1,
    "length": 30
   },
   {
    "name": "MOLTEN CELL",
    "kind": "ammo",
    "amount": 0.5,
    "tick": 0.75,
    "length": 5
   }
  ],
  "amountLabel": "DAMAGE",
  "notes": [],
  "givers": [
   {
    "name": "Havoc Hotsauce",
    "kind": "item",
    "amount": 15,
    "tick": 0.4,
    "length": 60
   },
   {
    "name": "PTA-AMP BOLTED",
    "kind": "ammo",
    "amount": 2,
    "tick": 0.1,
    "length": 10
   },
   {
    "name": "10x3 GUNGNIR SPEAR",
    "kind": "ammo",
    "amount": 6,
    "tick": 0.5,
    "length": 10
   },
   {
    "name": "Gasoline",
    "kind": "ammo",
    "amount": 3,
    "tick": 0.5,
    "length": 30
   },
   {
    "name": "5.56x45mm INC+",
    "kind": "ammo",
    "amount": 0.5,
    "tick": 0.1,
    "length": 30
   },
   {
    "name": "MOLTEN CELL",
    "kind": "ammo",
    "amount": 0.5,
    "tick": 0.75,
    "length": 5
   }
  ]
 },
 {
  "key": "Poison",
  "title": "Poison",
  "kind": "debuff",
  "color": "#69c10b",
  "desc": "Damage over time.",
  "does": [
   "Deals its damage every tick, ignoring defense and shield",
   "Poison resistance lowers that damage"
  ],
  "removedBy": [
   "Recovery"
  ],
  "immune": [],
  "sources": [
   {
    "name": "PTA-AMP ROT",
    "kind": "ammo",
    "amount": 1,
    "tick": 1,
    "length": 20
   },
   {
    "name": ".308 POIS",
    "kind": "ammo",
    "amount": 0.8,
    "tick": 1,
    "length": 120
   },
   {
    "name": "8x30mm BC POIS",
    "kind": "ammo",
    "amount": 0.8,
    "tick": 1,
    "length": 30
   },
   {
    "name": "INCARNARE IV",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1,
    "length": 120
   },
   {
    "name": "Proto-Capsule POIS",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1,
    "length": 10
   },
   {
    "name": "INCARNARE III",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1.25,
    "length": 60
   }
  ],
  "amountLabel": "DAMAGE",
  "notes": [],
  "givers": [
   {
    "name": "PTA-AMP ROT",
    "kind": "ammo",
    "amount": 1,
    "tick": 1,
    "length": 20
   },
   {
    "name": ".308 POIS",
    "kind": "ammo",
    "amount": 0.8,
    "tick": 1,
    "length": 120
   },
   {
    "name": "8x30mm BC POIS",
    "kind": "ammo",
    "amount": 0.8,
    "tick": 1,
    "length": 30
   },
   {
    "name": "INCARNARE IV",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1,
    "length": 120
   },
   {
    "name": "Proto-Capsule POIS",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1,
    "length": 10
   },
   {
    "name": "INCARNARE III",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1.25,
    "length": 60
   }
  ]
 },
 {
  "key": "Fracture",
  "title": "Fracture",
  "kind": "debuff",
  "color": "#ff4102",
  "desc": "Every hand action takes ×1.5 as long (50% slower).",
  "does": [
   "Aim time, equipping, loading and unloading mags, reloading (and unjamming), healing and every other progress bar: ×1.5 time",
   "On semi-auto guns the gap between shots goes through aim time too, so follow-up shots are slower",
   "Hits build up hidden Fracture Points; at 100 you're fractured and the points reset to 0",
   "Doesn't stack; getting fractured again resets its timer"
  ],
  "removedBy": [
   "Recovery",
   "Splint",
   "Fracture immunity"
  ],
  "immune": [
   "Recovery",
   "Splint."
  ],
  "sources": [],
  "amountLabel": "",
  "notes": [
   "Time multipliers multiply together. Under ×1 is faster, over ×1 is slower.",
   "Amethyst Amulet: loading/unloading mags, healing and equipping ×0.6, reloading ×0.4. Lapis Amulet: aiming and equipping ×0.75.",
   "Other speed-ups that stack: Recovery healing ×0.25, UNSC buff every hand action ×0.2, Assault Chest Rig reloading ×0.5, Designer Bag equipping ×0.5.",
   "How long it lasts and how many Fracture Points a hit adds is decided by the server, so it isn't known.",
   "You can only wear one amulet at a time."
  ],
  "givers": [],
  "table": {
   "title": "WITH AND WITHOUT AMULETS",
   "head": [
    "ACTION",
    "NORMAL",
    "FRACTURED",
    "+ FOCUS",
    "+ AMETHYST",
    "+ LAPIS"
   ],
   "rows": [
    [
     "Aim time",
     "×1",
     "×1.5",
     "×0.9",
     "×1.5",
     "×1.125"
    ],
    [
     "Equipping",
     "×1",
     "×1.5",
     "×0.9",
     "×0.9",
     "×1.125"
    ],
    [
     "Loading / unloading mags",
     "×1",
     "×1.5",
     "×0.9",
     "×0.9",
     "×1.5"
    ],
    [
     "Reloading (and unjamming)",
     "×1",
     "×1.5",
     "×0.9",
     "×0.6",
     "×1.5"
    ],
    [
     "Healing",
     "×1",
     "×1.5",
     "×1.5",
     "×0.9",
     "×1.5"
    ],
    [
     "Other progress bars",
     "×1",
     "×1.5",
     "×1.5",
     "×1.5",
     "×1.5"
    ]
   ]
  }
 },
 {
  "key": "Fragile",
  "title": "Fragile",
  "kind": "debuff",
  "color": "#ff5b55",
  "desc": "Slowdown and negative defense.",
  "does": [
   "Defense −75",
   "Walk speed ×0.6"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [],
  "amountLabel": "",
  "notes": [],
  "givers": []
 },
 {
  "key": "Weakness",
  "title": "Weakness",
  "kind": "debuff",
  "color": "#433aa5",
  "desc": "Reduced defense and walk speed slowdown.",
  "does": [
   "Defense −15",
   "Walk speed ×0.7"
  ],
  "removedBy": [
   "Recovery"
  ],
  "immune": [],
  "sources": [
   {
    "name": "10x3 GUNGNIR SPEAR",
    "kind": "ammo",
    "amount": 2,
    "tick": 0.5,
    "length": 60
   },
   {
    "name": "10x3 WHALING HARPOON",
    "kind": "ammo",
    "amount": 1,
    "tick": 0.5,
    "length": 10
   },
   {
    "name": "Proto-Capsule ELECTRIFIED",
    "kind": "ammo",
    "amount": 1.2,
    "length": 1.25
   },
   {
    "name": "INCARNARE I",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1,
    "length": 30
   },
   {
    "name": "INCARNARE II",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1,
    "length": 30
   },
   {
    "name": ".308 SLW",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG BALL M2",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG M21",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG M33",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR SLAP",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR TRACER (SLAP-T), M962",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG TRACER M1",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": "ULTRA CELL",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": "Glompsoda",
    "kind": "item",
    "length": 15
   },
   {
    "name": "12.7x55mm STs-130",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": "12.7x55mm STs-130PT2",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": "12.7x55mm STs-130PU",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": "12.7x55mm STs-130VPS",
    "kind": "ammo",
    "length": 10
   }
  ],
  "amountLabel": "DAMAGE",
  "notes": [],
  "givers": [
   {
    "name": "10x3 GUNGNIR SPEAR",
    "kind": "ammo",
    "amount": 2,
    "tick": 0.5,
    "length": 60
   },
   {
    "name": "10x3 WHALING HARPOON",
    "kind": "ammo",
    "amount": 1,
    "tick": 0.5,
    "length": 10
   },
   {
    "name": "Proto-Capsule ELECTRIFIED",
    "kind": "ammo",
    "amount": 1.2,
    "length": 1.25
   },
   {
    "name": "INCARNARE I",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1,
    "length": 30
   },
   {
    "name": "INCARNARE II",
    "kind": "ammo",
    "amount": 0.1,
    "tick": 1,
    "length": 30
   },
   {
    "name": ".308 SLW",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG BALL M2",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG M21",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG M33",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR SLAP",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR TRACER (SLAP-T), M962",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": ".50 BMG TRACER M1",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": "ULTRA CELL",
    "kind": "ammo",
    "length": 30
   },
   {
    "name": "Glompsoda",
    "kind": "item",
    "length": 15
   },
   {
    "name": "12.7x55mm STs-130",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": "12.7x55mm STs-130PT2",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": "12.7x55mm STs-130PU",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": "12.7x55mm STs-130VPS",
    "kind": "ammo",
    "length": 10
   }
  ]
 },
 {
  "key": "Enervated",
  "title": "Enervated",
  "kind": "debuff",
  "color": "#dd3c67",
  "desc": "Reduced super armour causing incoming damage sources to deal more.",
  "does": [
   "Super armour −14"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "5 KG-SOMAFLUID SLUG",
    "kind": "ammo",
    "amount": 1.25,
    "tick": 0.5,
    "length": 30
   },
   {
    "name": "12/70 GLDN XM8*",
    "kind": "ammo",
    "length": 120
   },
   {
    "name": "9x19mm FXX2",
    "kind": "ammo",
    "length": 60
   },
   {
    "name": ".50 BMG BALL M2",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG M21",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG M33",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR SLAP",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR TRACER (SLAP-T), M962",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG TRACER M1",
    "kind": "ammo",
    "length": 10
   }
  ],
  "amountLabel": "DAMAGE",
  "notes": [],
  "givers": [
   {
    "name": "5 KG-SOMAFLUID SLUG",
    "kind": "ammo",
    "amount": 1.25,
    "tick": 0.5,
    "length": 30
   },
   {
    "name": "12/70 GLDN XM8*",
    "kind": "ammo",
    "length": 120
   },
   {
    "name": "9x19mm FXX2",
    "kind": "ammo",
    "length": 60
   },
   {
    "name": ".50 BMG BALL M2",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG M21",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG M33",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR SLAP",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR TRACER (SLAP-T), M962",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG TRACER M1",
    "kind": "ammo",
    "length": 10
   }
  ]
 },
 {
  "key": "Stun",
  "title": "Stun",
  "kind": "debuff",
  "color": "#ffc235",
  "desc": "Inability to use items.",
  "does": [
   "Can't use or equip items",
   "Stun resistance shortens it by that %; 100% or more blocks it"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "5 KG-SOMAFLUID SLUG",
    "kind": "ammo",
    "amount": 1,
    "tick": 0.5,
    "length": 4
   },
   {
    "name": "8x30mm BC STUN-C+",
    "kind": "ammo",
    "amount": 1.25,
    "tick": 1,
    "length": 1
   },
   {
    "name": ".50 BMG BALL M2",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG M21",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG M33",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR SLAP",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR TRACER (SLAP-T), M962",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG TRACER M1",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": "PTA-AMP STUN",
    "kind": "ammo",
    "length": 5
   },
   {
    "name": "Proto-Capsule ELECTRIFIED",
    "kind": "ammo",
    "length": 4
   }
  ],
  "amountLabel": "DAMAGE",
  "notes": [],
  "givers": [
   {
    "name": "5 KG-SOMAFLUID SLUG",
    "kind": "ammo",
    "amount": 1,
    "tick": 0.5,
    "length": 4
   },
   {
    "name": "8x30mm BC STUN-C+",
    "kind": "ammo",
    "amount": 1.25,
    "tick": 1,
    "length": 1
   },
   {
    "name": ".50 BMG BALL M2",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG M21",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG M33",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR SLAP",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG SABOTED LIGHT ARMOR PENETRATOR TRACER (SLAP-T), M962",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": ".50 BMG TRACER M1",
    "kind": "ammo",
    "length": 10
   },
   {
    "name": "PTA-AMP STUN",
    "kind": "ammo",
    "length": 5
   },
   {
    "name": "Proto-Capsule ELECTRIFIED",
    "kind": "ammo",
    "length": 4
   }
  ]
 },
 {
  "key": "PassiveHealing",
  "title": "Heal",
  "kind": "buff",
  "color": "#45ff80",
  "desc": "Heal over time.",
  "does": [
   "Heals its amount every tick",
   "Several Heals can run at once"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "HealingAmpule",
    "kind": "item",
    "amount": 3,
    "tick": 0.2,
    "length": 120
   },
   {
    "name": "MCVE SENTINEL RIG",
    "kind": "gear",
    "amount": 1,
    "tick": 0.2,
    "length": 10
   },
   {
    "name": "E3K Cola",
    "kind": "item",
    "amount": 0.5,
    "tick": 0.1,
    "length": 5
   },
   {
    "name": "Syringe",
    "kind": "item",
    "amount": 1,
    "tick": 0.25,
    "length": 30
   },
   {
    "name": "Advanced Bandage",
    "kind": "item",
    "amount": 2,
    "tick": 0.5,
    "length": 15
   },
   {
    "name": "VLTS Cola",
    "kind": "item",
    "amount": 1,
    "tick": 0.5,
    "length": 120
   },
   {
    "name": "Bandage",
    "kind": "item",
    "amount": 1,
    "tick": 0.5,
    "length": 15
   },
   {
    "name": "Aseptic Bandage",
    "kind": "item",
    "amount": 1,
    "tick": 1,
    "length": 25
   }
  ],
  "amountLabel": "HEAL",
  "notes": [],
  "givers": [
   {
    "name": "HealingAmpule",
    "kind": "item",
    "amount": 3,
    "tick": 0.2,
    "length": 120
   },
   {
    "name": "MCVE SENTINEL RIG",
    "kind": "gear",
    "amount": 1,
    "tick": 0.2,
    "length": 10
   },
   {
    "name": "E3K Cola",
    "kind": "item",
    "amount": 0.5,
    "tick": 0.1,
    "length": 5
   },
   {
    "name": "Syringe",
    "kind": "item",
    "amount": 1,
    "tick": 0.25,
    "length": 30
   },
   {
    "name": "Advanced Bandage",
    "kind": "item",
    "amount": 2,
    "tick": 0.5,
    "length": 15
   },
   {
    "name": "VLTS Cola",
    "kind": "item",
    "amount": 1,
    "tick": 0.5,
    "length": 120
   },
   {
    "name": "Bandage",
    "kind": "item",
    "amount": 1,
    "tick": 0.5,
    "length": 15
   },
   {
    "name": "Aseptic Bandage",
    "kind": "item",
    "amount": 1,
    "tick": 1,
    "length": 25
   }
  ]
 },
 {
  "key": "IronSkin",
  "title": "Iron Skin",
  "kind": "buff",
  "color": "#ffe13a",
  "desc": "Boosts defense percentage.",
  "does": [
   "Defense + the amount the source gives"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Syringe",
    "kind": "item",
    "amount": 15,
    "length": 70
   },
   {
    "name": "Havoc Hotsauce",
    "kind": "item",
    "amount": 100,
    "length": 60
   },
   {
    "name": "HealingAmpule",
    "kind": "item",
    "amount": 50,
    "length": 30
   }
  ],
  "amountLabel": "DEFENSE",
  "notes": [],
  "givers": [
   {
    "name": "Syringe",
    "kind": "item",
    "amount": 15,
    "length": 70
   },
   {
    "name": "Havoc Hotsauce",
    "kind": "item",
    "amount": 100,
    "length": 60
   },
   {
    "name": "HealingAmpule",
    "kind": "item",
    "amount": 50,
    "length": 30
   }
  ]
 },
 {
  "key": "Superskin",
  "title": "Superskin",
  "kind": "buff",
  "color": "#99ff00",
  "desc": "Boosted super armour.",
  "does": [
   "Super armour +20"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "VLTS Cola",
    "kind": "item",
    "length": 60
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "VLTS Cola",
    "kind": "item",
    "length": 60
   }
  ]
 },
 {
  "key": "Overcharge",
  "title": "Overcharge",
  "kind": "buff",
  "color": "#00d0ff",
  "desc": "1.9x walkspeed multiplier.",
  "does": [
   "Walk speed ×1.9"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Syringe",
    "kind": "item",
    "length": 15
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "Syringe",
    "kind": "item",
    "length": 15
   }
  ]
 },
 {
  "key": "Invigorated",
  "title": "Invigorated",
  "kind": "buff",
  "color": "#ffbd54",
  "desc": "1.35x walkspeed multiplier.",
  "does": [
   "Walk speed ×1.35"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Monolithic Cola",
    "kind": "item",
    "length": 120
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "Monolithic Cola",
    "kind": "item",
    "length": 120
   }
  ]
 },
 {
  "key": "Energized",
  "title": "Energized",
  "kind": "buff",
  "color": "#ffea00",
  "desc": "1.3x walk speed multiplier.",
  "does": [
   "Walk speed ×1.3"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "E3K Cola",
    "kind": "item",
    "length": 30
   },
   {
    "name": "Havoc Hotsauce",
    "kind": "item",
    "length": 30
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "E3K Cola",
    "kind": "item",
    "length": 30
   },
   {
    "name": "Havoc Hotsauce",
    "kind": "item",
    "length": 30
   }
  ]
 },
 {
  "key": "Motivated",
  "title": "Motivated",
  "kind": "buff",
  "color": "#ff915e",
  "desc": "Sprint speed ×1.2 and stamina drains half as fast.",
  "does": [
   "Stamina drains half as fast",
   "Sprint speed ×1.2"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Espresso",
    "kind": "item",
    "length": 200
   },
   {
    "name": "Rhodiola",
    "kind": "item",
    "length": 30
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "Espresso",
    "kind": "item",
    "length": 200
   },
   {
    "name": "Rhodiola",
    "kind": "item",
    "length": 30
   }
  ]
 },
 {
  "key": "AmethystAmulet",
  "title": "Amethyst Amulet",
  "kind": "buff",
  "color": "#9b5de5",
  "desc": "Sleight of hands: faster mag loading, healing, equipping and reloading.",
  "does": [
   "Loading and unloading mags, healing and equipping: ×0.6 time",
   "Reloading: ×0.4 time (60% faster)"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Amethyst Amulet",
    "kind": "gear",
    "note": "while worn"
   }
  ],
  "amountLabel": "",
  "notes": [
   "You can only wear one amulet at a time."
  ],
  "givers": [
   {
    "name": "Amethyst Amulet",
    "kind": "gear",
    "note": "while worn"
   }
  ]
 },
 {
  "key": "LapisAmulet",
  "title": "Lapis Amulet",
  "kind": "buff",
  "color": "#3a6fe0",
  "desc": "Faster reaction: quicker aiming and equipping.",
  "does": [
   "Aiming and equipping: ×0.75 time"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Lapis Amulet",
    "kind": "gear",
    "note": "while worn"
   }
  ],
  "amountLabel": "",
  "notes": [
   "You can only wear one amulet at a time."
  ],
  "givers": [
   {
    "name": "Lapis Amulet",
    "kind": "gear",
    "note": "while worn"
   }
  ]
 },
 {
  "key": "EmeraldAmulet",
  "title": "Emerald Amulet",
  "kind": "buff",
  "color": "#2ecc71",
  "desc": "Bleed immunity and slow healing after a hit.",
  "does": [
   "Immune to Bleed",
   "Putting it on cuts any current Bleed to 25% of its time left",
   "Heals +1 HP per second, starting 1 second after a hit, until you're full",
   "Taking damage stops the healing; it starts again after another second"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Emerald Amulet",
    "kind": "gear",
    "note": "while worn"
   }
  ],
  "amountLabel": "",
  "notes": [
   "You can only wear one amulet at a time."
  ],
  "givers": [
   {
    "name": "Emerald Amulet",
    "kind": "gear",
    "note": "while worn"
   }
  ]
 },
 {
  "key": "DesignerBag",
  "title": "Designer Bag",
  "kind": "buff",
  "color": "#c9a46a",
  "desc": "Faster equipping.",
  "does": [
   "Equipping: ×0.5 time"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Designer Bag",
    "kind": "gear",
    "note": "while worn"
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "Designer Bag",
    "kind": "gear",
    "note": "while worn"
   }
  ]
 },
 {
  "key": "AssaultChestRig",
  "title": "Assault Chest Rig",
  "kind": "buff",
  "color": "#8a9a5b",
  "desc": "Faster reloading.",
  "does": [
   "Reloading: ×0.5 time"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Assault Chest Rig",
    "kind": "gear",
    "note": "while worn"
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "Assault Chest Rig",
    "kind": "gear",
    "note": "while worn"
   }
  ]
 },
 {
  "key": "Bandaid",
  "title": "Bandaid",
  "kind": "cure",
  "color": "#ff9e5d",
  "desc": "Drops active bleed to 10% of the time it has left and prevents bleed.",
  "does": [
   "Active Bleed drops to 10% of the time it has left"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Aseptic Bandage",
    "kind": "item",
    "length": 360
   },
   {
    "name": "Bandage",
    "kind": "item",
    "length": 120
   },
   {
    "name": "Advanced Bandage",
    "kind": "item",
    "length": 60
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "Aseptic Bandage",
    "kind": "item",
    "length": 360
   },
   {
    "name": "Bandage",
    "kind": "item",
    "length": 120
   },
   {
    "name": "Advanced Bandage",
    "kind": "item",
    "length": 60
   }
  ]
 },
 {
  "key": "Splint",
  "title": "Splint",
  "kind": "cure",
  "color": "#cbff86",
  "desc": "Prevents damage sources that apply fracture and reduces the duration of fracture, fragile and weakness if present.",
  "does": [
   "Fracture build-up resets to 0",
   "Active Fracture, Fragile and Weakness drop to 10% of the time they have left"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Splint",
    "kind": "item",
    "length": 360
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "Splint",
    "kind": "item",
    "length": 360
   }
  ]
 },
 {
  "key": "FocusVitamin",
  "title": "Focus",
  "kind": "cure",
  "color": "#5770ff",
  "desc": "Gun handling takes ×0.6 as long (40% faster) and cuts Fracture.",
  "does": [
   "Aiming, equipping, loading, unloading and reloading: ×0.6 time",
   "Doesn't speed up healing or other progress bars",
   "When it starts, Fracture Points reset to 0 and an active Fracture drops to 25% of its time left",
   "With Fracture, gun actions come out at 1.5 × 0.6 = ×0.9, slightly faster than normal"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "Vitamin FE-8C",
    "kind": "item",
    "length": 90
   },
   {
    "name": "Glompsoda",
    "kind": "item",
    "length": 15
   },
   {
    "name": "Rhodiola",
    "kind": "item",
    "length": 15
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "Vitamin FE-8C",
    "kind": "item",
    "length": 90
   },
   {
    "name": "Glompsoda",
    "kind": "item",
    "length": 15
   },
   {
    "name": "Rhodiola",
    "kind": "item",
    "length": 15
   }
  ]
 },
 {
  "key": "Violas",
  "title": "Recovery",
  "kind": "cure",
  "color": "#fb83ff",
  "desc": "All medical items use speed will be greatly boosted. Heavily reduces the duration of fracture, bleed, poison, weakness and fragile.",
  "does": [
   "Healing takes ×0.25 as long",
   "Fracture build-up resets to 0",
   "Active Fracture, Bleed, Poison, Weakness and Fragile drop to 5% of their length"
  ],
  "removedBy": [],
  "immune": [],
  "sources": [
   {
    "name": "VLTS Cola",
    "kind": "item",
    "length": 200
   }
  ],
  "amountLabel": "",
  "notes": [],
  "givers": [
   {
    "name": "VLTS Cola",
    "kind": "item",
    "length": 200
   }
  ]
 }
];
