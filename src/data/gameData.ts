import { UpgradeItem, WorkerItem, Achievement, Inventory } from '../types';
import { ORES } from '../types';

export interface RockTier {
  name: string;
  jpName: string;
  depth: string;
  unlockCost: number;
  description: string;
  maxHp: number;
  color: string;
  borderColor: string;
  bgGradient: string;
  minReward: number;
  maxReward: number;
  // Weighted drop table or pool of ores
  oreDropRates: { oreId: string; weight: number }[];
}

export const ROCK_TIERS: RockTier[] = [
  {
    name: 'Standard Rock',
    jpName: '普通の岩山',
    depth: '深度 0m (地上)',
    unlockCost: 0,
    description: 'どこにでもある普通の岩山。基礎的な石や鉱物が手に入ります。',
    maxHp: 25,
    color: 'from-stone-600 to-stone-800',
    borderColor: 'border-stone-500',
    bgGradient: 'bg-stone-900',
    minReward: 8,
    maxReward: 20,
    oreDropRates: [
      { oreId: 'stone', weight: 70 },
      { oreId: 'coal', weight: 20 },
      { oreId: 'copper', weight: 10 }
    ]
  },
  {
    name: 'Iron Rich Rock',
    jpName: '鉄鉱脈の壁',
    depth: '深度 150m',
    unlockCost: 1500,
    description: '頑丈な鉄や銅の鉱脈が眠る地層。',
    maxHp: 180,
    color: 'from-amber-800 to-stone-800',
    borderColor: 'border-amber-700',
    bgGradient: 'bg-stone-900',
    minReward: 40,
    maxReward: 100,
    oreDropRates: [
      { oreId: 'stone', weight: 40 },
      { oreId: 'coal', weight: 30 },
      { oreId: 'copper', weight: 20 },
      { oreId: 'iron', weight: 8 },
      { oreId: 'tin', weight: 2 }
    ]
  },
  {
    name: 'Silver & Crystal Cave',
    jpName: '銀と水晶の洞窟',
    depth: '深度 800m',
    unlockCost: 35000,
    description: '眩い銀や魔力水晶が輝く神秘的な地下洞窟。',
    maxHp: 1200,
    color: 'from-cyan-700 to-blue-900',
    borderColor: 'border-cyan-500',
    bgGradient: 'bg-slate-950',
    minReward: 250,
    maxReward: 600,
    oreDropRates: [
      { oreId: 'iron', weight: 35 },
      { oreId: 'tin', weight: 25 },
      { oreId: 'silver', weight: 25 },
      { oreId: 'gold', weight: 10 },
      { oreId: 'crystal', weight: 5 }
    ]
  },
  {
    name: 'Magma Core Block',
    jpName: 'マグマの核心岩',
    depth: '深度 3,500m',
    unlockCost: 800000,
    description: '超高温のマグマと高価な貴金属・ミスリルが眠る地殻深部。',
    maxHp: 9000,
    color: 'from-orange-700 to-red-950',
    borderColor: 'border-orange-500',
    bgGradient: 'bg-zinc-950',
    minReward: 1200,
    maxReward: 3500,
    oreDropRates: [
      { oreId: 'gold', weight: 30 },
      { oreId: 'platinum', weight: 25 },
      { oreId: 'mithril', weight: 20 },
      { oreId: 'crystal', weight: 15 },
      { oreId: 'obsidian', weight: 10 }
    ]
  },
  {
    name: 'Obsidian Monolith',
    jpName: '黒曜石の古代モノリス',
    depth: '深度 12,000m',
    unlockCost: 25000000,
    description: '古代文明の痕跡が残る漆黒の超硬質モノリス。',
    maxHp: 60000,
    color: 'from-purple-900 to-zinc-950',
    borderColor: 'border-purple-600',
    bgGradient: 'bg-black',
    minReward: 10000,
    maxReward: 25000,
    oreDropRates: [
      { oreId: 'mithril', weight: 30 },
      { oreId: 'obsidian', weight: 30 },
      { oreId: 'orichalcum', weight: 25 },
      { oreId: 'diamond', weight: 15 }
    ]
  },
  {
    name: 'Celestial Diamond Core',
    jpName: '星屑の神殿コア',
    depth: '深度 50,000m (最深部)',
    unlockCost: 500000000,
    description: '地球の深遠、神々の息吹が宿る究極の神殿コア。',
    maxHp: 400000,
    color: 'from-indigo-600 via-purple-600 to-pink-600',
    borderColor: 'border-pink-400',
    bgGradient: 'bg-slate-950',
    minReward: 60000,
    maxReward: 180000,
    oreDropRates: [
      { oreId: 'orichalcum', weight: 40 },
      { oreId: 'diamond', weight: 60 }
    ]
  }
];

export const INITIAL_UPGRADES: UpgradeItem[] = [
  {
    id: 'copper_pick',
    name: '銅のピッケル',
    description: 'クリックあたりの採掘力が +3 増加します。',
    cost: 20,
    costMultiplier: 1.15,
    level: 0,
    power: 3,
    type: 'click',
    icon: 'Pickaxe',
    currency: 'stone'
  },
  {
    id: 'iron_pick',
    name: '鉄のピッケル',
    description: 'クリックあたりの採掘力が +12 増加します。',
    cost: 150,
    costMultiplier: 1.18,
    level: 0,
    power: 12,
    type: 'click',
    icon: 'Hammer',
    currency: 'stone'
  },
  {
    id: 'steel_hammer',
    name: '鋼鉄のハンマー',
    description: '強力な打撃でクリック力が +50 増加します。',
    cost: 1200,
    costMultiplier: 1.2,
    level: 0,
    power: 50,
    type: 'click',
    icon: 'Wrench',
    currency: 'stone'
  },
  {
    id: 'diamond_drill',
    name: 'ダイヤモンドドリル',
    description: '硬い岩も一網打尽！クリック力 +220。',
    cost: 9500,
    costMultiplier: 1.22,
    level: 0,
    power: 220,
    type: 'click',
    icon: 'Zap',
    currency: 'stone'
  },
  {
    id: 'plasma_laser',
    name: 'プラズマレーザー',
    description: '高熱レーザーで岩を溶かす！クリック力 +1,100。',
    cost: 70000,
    costMultiplier: 1.25,
    level: 0,
    power: 1100,
    type: 'click',
    icon: 'Flame',
    currency: 'stone'
  },
  {
    id: 'quantum_breaker',
    name: '量子クラッシャー',
    description: '素粒子レベルで岩を破壊する！クリック力 +5,500。',
    cost: 500000,
    costMultiplier: 1.28,
    level: 0,
    power: 5500,
    type: 'click',
    icon: 'Sparkles',
    currency: 'stone'
  }
];

export const INITIAL_WORKERS: WorkerItem[] = [
  {
    id: 'apprentice_miner',
    name: '見習い採掘者',
    description: 'コツコツと石を削ります (DPS +1.5)',
    cost: 60,
    costMultiplier: 1.15,
    level: 0,
    dps: 1.5,
    icon: 'User',
    currency: 'stone'
  },
  {
    id: 'steam_excavator',
    name: '蒸気ショベルカー',
    description: '自動で大量の石を掘り出します (DPS +10)',
    cost: 500,
    costMultiplier: 1.17,
    level: 0,
    dps: 10,
    icon: 'Truck',
    currency: 'stone'
  },
  {
    id: 'auto_drill_rig',
    name: '自動ドリルリグ',
    description: '昼夜問わず回転し続ける強力なドリル (DPS +60)',
    cost: 4000,
    costMultiplier: 1.19,
    level: 0,
    dps: 60,
    icon: 'Cog',
    currency: 'stone'
  },
  {
    id: 'mining_drone',
    name: '採掘ドローン隊',
    description: '上空から正確なレーザーを照射 (DPS +320)',
    cost: 30000,
    costMultiplier: 1.21,
    level: 0,
    dps: 320,
    icon: 'Bot',
    currency: 'stone'
  },
  {
    id: 'magma_extractor',
    name: 'マグマ採掘プラント',
    description: '地底深くから貴重な鉱石を吸い上げる (DPS +1,800)',
    cost: 200000,
    costMultiplier: 1.23,
    level: 0,
    dps: 1800,
    icon: 'Factory',
    currency: 'stone'
  },
  {
    id: 'quantum_harvester',
    name: '量子採掘ハーベスター',
    description: '次元の壁を超えて無限の資源を回収 (DPS +11,000)',
    cost: 1500000,
    costMultiplier: 1.25,
    level: 0,
    dps: 11000,
    icon: 'Atom',
    currency: 'stone'
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'click_10',
    name: '最初のツルハシ',
    description: '岩を合計10回クリックする',
    rewardText: '報酬: +100 石',
    unlocked: false,
    condition: (stats) => stats.totalClicks >= 10
  },
  {
    id: 'click_100',
    name: '熱心な掘削者',
    description: '岩を合計100回クリックする',
    rewardText: '報酬: +1,000 石',
    unlocked: false,
    condition: (stats) => stats.totalClicks >= 100
  },
  {
    id: 'mine_1000',
    name: '石の山',
    description: '合計1,000個の石を集める',
    rewardText: '報酬: クリック力 +10%',
    unlocked: false,
    condition: (stats) => stats.totalStonesMined >= 1000
  },
  {
    id: 'break_10',
    name: '岩を砕く者',
    description: '岩を10個完全に破壊する',
    rewardText: '報酬: +5 鉄鉱石',
    unlocked: false,
    condition: (stats) => stats.rocksBroken >= 10
  },
  {
    id: 'break_50',
    name: '地底の破壊神',
    description: '岩を50個完全に破壊する',
    rewardText: '報酬: +10 鉄鉱石 & +5 金鉱石',
    unlocked: false,
    condition: (stats) => stats.rocksBroken >= 50
  },
  {
    id: 'prestige_1',
    name: '地底への目覚め',
    description: '初めて転生（レリック獲得）を行う',
    rewardText: '報酬: 転生ボーナス解放',
    unlocked: false,
    condition: (stats) => stats.prestigeCount >= 1
  }
];
