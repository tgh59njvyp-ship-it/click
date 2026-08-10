export interface Ore {
  id: string;
  name: string;
  jpName: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
  color: string;
  bgColor: string;
  baseSellPrice: number;
  description: string;
}

export const ORES: Ore[] = [
  { id: 'stone', name: 'Stone', jpName: '普通の石', rarity: 'common', color: 'text-stone-400', bgColor: 'bg-stone-800/50', baseSellPrice: 1, description: 'どこにでもある普通の石ころ。' },
  { id: 'coal', name: 'Coal', jpName: '石炭', rarity: 'common', color: 'text-zinc-400', bgColor: 'bg-zinc-800/50', baseSellPrice: 3, description: '燃料や精錬に使える黒い鉱石。' },
  { id: 'copper', name: 'Copper', jpName: '銅鉱石', rarity: 'common', color: 'text-amber-600', bgColor: 'bg-amber-950/40', baseSellPrice: 8, description: '赤みがかった実用的な金属。' },
  { id: 'iron', name: 'Iron', jpName: '鉄鉱石', rarity: 'uncommon', color: 'text-slate-300', bgColor: 'bg-slate-800/50', baseSellPrice: 20, description: '道具やインフラ作りの基本素材。' },
  { id: 'tin', name: 'Tin', jpName: '錫鉱石', rarity: 'uncommon', color: 'text-zinc-300', bgColor: 'bg-zinc-700/50', baseSellPrice: 25, description: '青銅の合金を作るのに必須。' },
  { id: 'silver', name: 'Silver', jpName: '銀鉱石', rarity: 'rare', color: 'text-sky-300', bgColor: 'bg-sky-950/40', baseSellPrice: 70, description: '美しい輝きを放つ貴金属。' },
  { id: 'gold', name: 'Gold', jpName: '金鉱石', rarity: 'rare', color: 'text-yellow-400', bgColor: 'bg-yellow-950/40', baseSellPrice: 180, description: 'ずっしりと重い黄金の塊。' },
  { id: 'platinum', name: 'Platinum', jpName: 'プラチナ', rarity: 'epic', color: 'text-indigo-300', bgColor: 'bg-indigo-950/40', baseSellPrice: 500, description: '非常に希少な白金の鉱石。' },
  { id: 'mithril', name: 'Mithril', jpName: 'ミスリル', rarity: 'epic', color: 'text-teal-400', bgColor: 'bg-teal-950/40', baseSellPrice: 1400, description: '軽くて強靭な伝説の金属。' },
  { id: 'crystal', name: 'Crystal', jpName: '魔力の水晶', rarity: 'legendary', color: 'text-cyan-400', bgColor: 'bg-cyan-950/40', baseSellPrice: 4000, description: '神秘的な魔力を宿した結晶。' },
  { id: 'obsidian', name: 'Obsidian', jpName: '黒曜石', rarity: 'legendary', color: 'text-purple-400', bgColor: 'bg-purple-950/40', baseSellPrice: 10000, description: 'マグマが急速に冷えてできた漆黒の岩。' },
  { id: 'orichalcum', name: 'Orichalcum', jpName: 'オリハルコン', rarity: 'mythic', color: 'text-rose-400', bgColor: 'bg-rose-950/40', baseSellPrice: 35000, description: '神話の時代に作られた幻の金属。' },
  { id: 'diamond', name: 'Diamond', jpName: 'ダイヤモンド', rarity: 'mythic', color: 'text-pink-400', bgColor: 'bg-pink-950/40', baseSellPrice: 100000, description: '世界で最も硬い究極の宝石。' }
];

export interface SmeltRecipe {
  id: string;
  name: string;
  jpName: string;
  inputOreId: string;
  inputCount: number;
  fuelCoalCount: number;
  outputName: string;
  outputPrice: number;
  description: string;
}

export const SMELT_RECIPES: SmeltRecipe[] = [
  { id: 'stone_brick', name: 'Stone Brick', jpName: '石レンガ', inputOreId: 'stone', inputCount: 20, fuelCoalCount: 2, outputName: '圧縮石ブロック', outputPrice: 30, description: '固く焼き固められた建築用レンガ。' },
  { id: 'coal_coke', name: 'Coke Coal', jpName: 'コークス炭', inputOreId: 'coal', inputCount: 10, fuelCoalCount: 5, outputName: '高熱コークス', outputPrice: 50, description: '純度の高い燃焼用燃料。' },
  { id: 'copper_bar', name: 'Copper Bar', jpName: '銅の延べ棒', inputOreId: 'copper', inputCount: 10, fuelCoalCount: 5, outputName: '銅インゴット', outputPrice: 120, description: '石炭火力で精錬された銅の延べ棒。' },
  { id: 'bronze_bar', name: 'Bronze Alloy', jpName: '青銅の合金棒', inputOreId: 'copper', inputCount: 15, fuelCoalCount: 8, outputName: '青銅インゴット', outputPrice: 200, description: '石炭と錫を使って合金化した青銅。' },
  { id: 'iron_bar', name: 'Iron Bar', jpName: '鉄の延べ棒', inputOreId: 'iron', inputCount: 10, fuelCoalCount: 10, outputName: '精錬鉄インゴット', outputPrice: 320, description: '石炭の高温炉で精錬した強靭な鉄。' },
  { id: 'steel_bar', name: 'Steel Alloy', jpName: '鋼鉄の合金棒', inputOreId: 'iron', inputCount: 15, fuelCoalCount: 15, outputName: '鋼鉄インゴット', outputPrice: 600, description: '石炭と炭素で強化された鋼鉄。' },
  { id: 'tin_bar', name: 'Tin Bar', jpName: '錫の延べ棒', inputOreId: 'tin', inputCount: 10, fuelCoalCount: 8, outputName: '錫インゴット', outputPrice: 380, description: '美しく焼き上げられた純錫。' },
  { id: 'silver_bar', name: 'Silver Bar', jpName: '銀の延べ棒', inputOreId: 'silver', inputCount: 10, fuelCoalCount: 12, outputName: '純銀インゴット', outputPrice: 1050, description: '石炭炉で溶かした純銀の延べ棒。' },
  { id: 'gold_bar', name: 'Gold Bar', jpName: '黄金の延べ棒', inputOreId: 'gold', inputCount: 10, fuelCoalCount: 15, outputName: '純金インゴット', outputPrice: 2800, description: '輝く黄金のインゴット。' },
  { id: 'platinum_bar', name: 'Platinum Bar', jpName: 'プラチナ延べ棒', inputOreId: 'platinum', inputCount: 8, fuelCoalCount: 18, outputName: '白金インゴット', outputPrice: 8000, description: '高熱炉で精錬された白金。' },
  { id: 'mithril_bar', name: 'Mithril Bar', jpName: 'ミスリル延べ棒', inputOreId: 'mithril', inputCount: 6, fuelCoalCount: 20, outputName: '伝説のミスリル棒', outputPrice: 24000, description: '魔導石炭炉で精錬した神秘の金属。' },
  { id: 'crystal_lens', name: 'Crystal Lens', jpName: '魔力水晶レンズ', inputOreId: 'crystal', inputCount: 5, fuelCoalCount: 15, outputName: '高精度水晶レンズ', outputPrice: 70000, description: '高熱加工された魔導レンズ。' },
  { id: 'obsidian_plate', name: 'Obsidian Plate', jpName: '黒曜石プレート', inputOreId: 'obsidian', inputCount: 5, fuelCoalCount: 25, outputName: '漆黒の装甲板', outputPrice: 175000, description: '溶鉱炉で強化された黒曜石。' },
  { id: 'orichalcum_bar', name: 'Orichalcum Bar', jpName: 'オリハルコン延べ棒', inputOreId: 'orichalcum', inputCount: 4, fuelCoalCount: 30, outputName: '神話のオリハルコン', outputPrice: 600000, description: '神鉄を極限まで焼き上げた延べ棒。' },
  { id: 'diamond_gem', name: 'Polished Diamond', jpName: '極上のカットダイヤ', inputOreId: 'diamond', inputCount: 2, fuelCoalCount: 20, outputName: '最高級宝石ダイヤ', outputPrice: 1600000, description: '磨き上げられた究極のダイヤ。' }
];

export interface Inventory {
  [oreId: string]: number;
}

export interface SmelteryQueueItem {
  id: string;
  recipeId: string;
  progress: number;
  totalTime: number;
}

export interface Resources {
  stone: number;
  iron: number;
  gold: number;
  crystal: number;
  obsidian: number;
  diamond: number;
  prestigePoints: number;
}

export interface UpgradeItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  costMultiplier: number;
  level: number;
  power: number;
  type: 'click';
  icon: string;
  currency: keyof Resources;
}

export interface WorkerItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  costMultiplier: number;
  level: number;
  dps: number;
  icon: string;
  currency: keyof Resources;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  rewardText: string;
  unlocked: boolean;
  condition: (stats: GameStats) => boolean;
}

export interface GameStats {
  totalClicks: number;
  totalStonesMined: number;
  totalDamageDealt: number;
  rocksBroken: number;
  prestigeCount: number;
  playTime: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

export interface MiningLogItem {
  id: string;
  time: string;
  text: string;
  type: 'damage' | 'break' | 'ore' | 'smelt' | 'buy' | 'skill';
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}
