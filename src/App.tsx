import React, { useState, useEffect, useRef } from 'react';
import { 
  Pickaxe, Hammer, Wrench, Zap, Flame, Sparkles, User, Truck, Cog, 
  Bot, Factory, Atom, Trophy, RotateCcw, Volume2, VolumeX, Bomb, 
  Mountain, RefreshCw, BarChart3, Award, Coins, Flame as FlameIcon, ShoppingBag
} from 'lucide-react';
import { Resources, UpgradeItem, WorkerItem, Achievement, GameStats, FloatingText, Inventory, SmelteryQueueItem, MiningLogItem, Particle } from './types';
import { ROCK_TIERS, INITIAL_UPGRADES, INITIAL_WORKERS, ACHIEVEMENTS } from './data/gameData';
import { ORES, SMELT_RECIPES, SmeltRecipe } from './types';
import { soundManager } from './utils/audio';
import { MiningLogPanel } from './components/MiningLogPanel';
import { ThreeMiningCanvas } from './components/ThreeMiningCanvas';

export default function App() {
  // Mining Logs
  const [miningLogs, setMiningLogs] = useState<MiningLogItem[]>([]);
  const nextLogId = useRef(0);

  const addLog = (text: string, type: MiningLogItem['type'] = 'damage') => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    const newItem: MiningLogItem = {
      id: (nextLogId.current++).toString(),
      time: timeStr,
      text,
      type
    };
    setMiningLogs(prev => [newItem, ...prev.slice(0, 49)]);
  };
  // Game Resources (Money + Prestige)
  const [money, setMoney] = useState<number>(() => {
    const saved = localStorage.getItem('stone_clicker_money');
    return saved ? parseFloat(saved) : 100;
  });

  const [prestigePoints, setPrestigePoints] = useState<number>(() => {
    const saved = localStorage.getItem('stone_clicker_prestige');
    return saved ? parseInt(saved, 10) : 0;
  });

  // Ores Inventory
  const [inventory, setInventory] = useState<Inventory>(() => {
    const saved = localStorage.getItem('stone_clicker_inventory');
    if (saved) return JSON.parse(saved);
    const initial: Inventory = {};
    ORES.forEach(o => { initial[o.id] = o.id === 'stone' ? 50 : o.id === 'coal' ? 10 : 0; });
    return initial;
  });

  // Smeltery Queue
  const [smelteryQueue, setSmelteryQueue] = useState<SmelteryQueueItem[]>(() => {
    const saved = localStorage.getItem('stone_clicker_smeltery');
    return saved ? JSON.parse(saved) : [];
  });

  // Current rock layer & HP
  const [currentTierIndex, setCurrentTierIndex] = useState<number>(() => {
    const saved = localStorage.getItem('stone_clicker_tier');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [unlockedTiers, setUnlockedTiers] = useState<number[]>(() => {
    const saved = localStorage.getItem('stone_clicker_unlocked_tiers');
    return saved ? JSON.parse(saved) : [0];
  });

  const [showDepthModal, setShowDepthModal] = useState<boolean>(false);

  const currentTier = ROCK_TIERS[currentTierIndex];

  const [rockHp, setRockHp] = useState<number>(() => {
    const saved = localStorage.getItem('stone_clicker_hp');
    return saved ? parseFloat(saved) : ROCK_TIERS[0].maxHp;
  });

  useEffect(() => {
    localStorage.setItem('stone_clicker_unlocked_tiers', JSON.stringify(unlockedTiers));
  }, [unlockedTiers]);

  useEffect(() => {
    localStorage.setItem('stone_clicker_tier', currentTierIndex.toString());
  }, [currentTierIndex]);

  useEffect(() => {
    localStorage.setItem('stone_clicker_hp', rockHp.toString());
  }, [rockHp]);

  // Upgrades & Workers
  const [upgrades, setUpgrades] = useState<UpgradeItem[]>(() => {
    const saved = localStorage.getItem('stone_clicker_upgrades');
    return saved ? JSON.parse(saved) : INITIAL_UPGRADES;
  });

  const [workers, setWorkers] = useState<WorkerItem[]>(() => {
    const saved = localStorage.getItem('stone_clicker_workers');
    return saved ? JSON.parse(saved) : INITIAL_WORKERS;
  });

  // Achievements
  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('stone_clicker_achievements');
    if (saved) {
      const parsed = JSON.parse(saved);
      return ACHIEVEMENTS.map(a => {
        const found = parsed.find((p: Achievement) => p.id === a.id);
        return found ? { ...a, unlocked: found.unlocked } : a;
      });
    }
    return ACHIEVEMENTS;
  });

  // Stats
  const [stats, setStats] = useState<GameStats>(() => {
    const saved = localStorage.getItem('stone_clicker_stats');
    return saved ? JSON.parse(saved) : {
      totalClicks: 0,
      totalStonesMined: 0,
      totalDamageDealt: 0,
      rocksBroken: 0,
      prestigeCount: 0,
      playTime: 0
    };
  });

  // Active tab in right panel
  const [activeTab, setActiveTab] = useState<'market' | 'smeltery' | 'upgrades' | 'workers' | 'achievements' | 'prestige' | 'stats'>('market');

  // Floating texts
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const nextTextId = useRef(0);

  // Rock animation states
  const [isShaking, setIsShaking] = useState(false);
  const [clickScale, setClickScale] = useState(1);

  // Particles state
  const [particles, setParticles] = useState<Particle[]>([]);
  const nextParticleId = useRef(0);

  const spawnParticles = (clientX: number, clientY: number, targetRect: DOMRect) => {
    const newParticles: Particle[] = [];
    const count = 12;
    const localX = clientX - targetRect.left;
    const localY = clientY - targetRect.top;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 8;
      newParticles.push({
        id: nextParticleId.current++,
        x: localX,
        y: localY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        color: ['bg-amber-300', 'bg-stone-300', 'bg-yellow-400', 'bg-orange-400', 'bg-white', 'bg-cyan-300'][Math.floor(Math.random() * 6)],
        size: 5 + Math.random() * 6,
        life: 0,
        maxLife: 15 + Math.floor(Math.random() * 12)
      });
    }

    setParticles(prev => [...prev, ...newParticles]);
  };

  useEffect(() => {
    if (particles.length === 0) return;
    const interval = setInterval(() => {
      setParticles(prev =>
        prev
          .map(p => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.55, // gravity
            life: p.life + 1
          }))
          .filter(p => p.life < p.maxLife)
      );
    }, 25);
    return () => clearInterval(interval);
  }, [particles]);

  // Skills
  const [frenzyActive, setFrenzyActive] = useState(false);
  const [frenzyTimer, setFrenzyTimer] = useState(0);
  const [dynamiteCooldown, setDynamiteCooldown] = useState(0);

  // Sound enabled
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Computed Click Power
  const clickPower = 1 + upgrades.reduce((sum, u) => sum + (u.level * u.power), 0) * (1 + prestigePoints * 0.1) * (frenzyActive ? 2 : 1);

  // Computed DPS
  const totalDps = workers.reduce((sum, w) => sum + (w.level * w.dps), 0) * (1 + prestigePoints * 0.1);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('stone_clicker_money', money.toString());
    localStorage.setItem('stone_clicker_prestige', prestigePoints.toString());
    localStorage.setItem('stone_clicker_inventory', JSON.stringify(inventory));
    localStorage.setItem('stone_clicker_smeltery', JSON.stringify(smelteryQueue));
    localStorage.setItem('stone_clicker_tier', currentTierIndex.toString());
    localStorage.setItem('stone_clicker_hp', rockHp.toString());
    localStorage.setItem('stone_clicker_upgrades', JSON.stringify(upgrades));
    localStorage.setItem('stone_clicker_workers', JSON.stringify(workers));
    localStorage.setItem('stone_clicker_achievements', JSON.stringify(achievements));
    localStorage.setItem('stone_clicker_stats', JSON.stringify(stats));
  }, [money, prestigePoints, inventory, smelteryQueue, currentTierIndex, rockHp, upgrades, workers, achievements, stats]);

  // Game Loop
  useEffect(() => {
    const interval = setInterval(() => {
      // Play time
      setStats(prev => ({ ...prev, playTime: prev.playTime + 1 }));

      // Frenzy timer
      if (frenzyActive) {
        setFrenzyTimer(prev => {
          if (prev <= 1) {
            setFrenzyActive(false);
            return 0;
          }
          return prev - 1;
        });
      }

      // Dynamite cooldown
      if (dynamiteCooldown > 0) {
        setDynamiteCooldown(prev => Math.max(0, prev - 1));
      }

      // Smeltery progress (each item takes 5 seconds by default)
      if (smelteryQueue.length > 0) {
        setSmelteryQueue(prev => {
          const updated = [...prev];
          const first = updated[0];
          first.progress += 20; // 10 ticks per second (20% per 0.1s -> 5 seconds total)
          
          if (first.progress >= 100) {
            // Completed! Give money or special product
            const recipe = SMELT_RECIPES.find(r => r.id === first.recipeId);
            if (recipe) {
              setMoney(m => m + recipe.outputPrice);
              soundManager.playBuy();
              addLog(`【精錬完了】${recipe.jpName} が完成し、¥${recipe.outputPrice.toLocaleString()} で自動売却されました！`, 'smelt');
            }
            updated.shift(); // remove completed
          }
          return updated;
        });
      }

      // DPS damage tick
      if (totalDps > 0) {
        dealDamage(totalDps * 0.1, false);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [totalDps, rockHp, currentTierIndex, frenzyActive, dynamiteCooldown, smelteryQueue]);

  // Check achievements
  useEffect(() => {
    setAchievements(prev => 
      prev.map(ach => {
        if (!ach.unlocked && ach.condition(stats)) {
          soundManager.playCrit();
          return { ...ach, unlocked: true };
        }
        return ach;
      })
    );
  }, [stats]);

  const addFloatingText = (x: number, y: number, text: string, color = 'text-amber-300') => {
    const id = nextTextId.current++;
    setFloatingTexts(prev => [...prev, { id, x, y, text, color }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(item => item.id !== id));
    }, 800);
  };

  const getRandomOreDrop = (): string => {
    const rates = currentTier.oreDropRates;
    const totalWeight = rates.reduce((sum, r) => sum + r.weight, 0);
    let rand = Math.random() * totalWeight;
    for (const r of rates) {
      if (rand < r.weight) return r.oreId;
      rand -= r.weight;
    }
    return 'stone';
  };

  const dealDamage = (damage: number, isManualClick = false, clientX?: number, clientY?: number) => {
    const isCrit = isManualClick && Math.random() < 0.15;
    const finalDmg = isCrit ? damage * 2 : damage;

    setStats(prev => ({
      ...prev,
      totalDamageDealt: prev.totalDamageDealt + finalDmg
    }));

    let newHp = rockHp - finalDmg;

    if (clientX && clientY) {
      addFloatingText(
        clientX, 
        clientY, 
        `-${Math.round(finalDmg)}${isCrit ? ' CRIT!' : ''}`, 
        isCrit ? 'text-pink-400 font-extrabold text-xl' : isManualClick ? 'text-amber-200 font-bold text-base' : 'text-slate-400 text-xs'
      );
    }

    if (newHp <= 0) {
      // Rock broken! Respawn at current depth
      soundManager.playBreak();
      const earnedStoneCount = Math.floor(Math.random() * (currentTier.maxReward - currentTier.minReward + 1)) + currentTier.minReward;
      
      // Also drop random ores based on rock tier
      const droppedOreId = getRandomOreDrop();
      const droppedOreCount = Math.floor(Math.random() * 3) + 1;
      const droppedOre = ORES.find(o => o.id === droppedOreId);

      addLog(`【岩破壊】「${currentTier.jpName}」を破壊！ 石 +${earnedStoneCount} と ${droppedOre?.jpName || droppedOreId} +${droppedOreCount} を獲得しました！`, 'break');

      setInventory(prev => ({
        ...prev,
        stone: (prev.stone || 0) + earnedStoneCount,
        [droppedOreId]: (prev[droppedOreId] || 0) + droppedOreCount
      }));

      setStats(prev => ({
        ...prev,
        totalStonesMined: prev.totalStonesMined + earnedStoneCount,
        rocksBroken: prev.rocksBroken + 1
      }));

      newHp = currentTier.maxHp;
    }

    setRockHp(newHp);
  };

  const unlockTier = (tierIndex: number) => {
    const tier = ROCK_TIERS[tierIndex];
    if (unlockedTiers.includes(tierIndex)) {
      setCurrentTierIndex(tierIndex);
      setRockHp(tier.maxHp);
      soundManager.playClick();
      addLog(`【深度変更】${tier.jpName} (${tier.depth}) に移動しました。`, 'skill');
      setShowDepthModal(false);
      return;
    }
    if (money >= tier.unlockCost) {
      setMoney(m => m - tier.unlockCost);
      const newUnlocked = [...unlockedTiers, tierIndex];
      setUnlockedTiers(newUnlocked);
      setCurrentTierIndex(tierIndex);
      setRockHp(tier.maxHp);
      soundManager.playBuy();
      addLog(`【深度解放】「${tier.jpName} (${tier.depth})」を新しく解放し、移動しました！`, 'skill');
      setShowDepthModal(false);
    } else {
      soundManager.playClick();
      addLog(`【資金不足】${tier.jpName} の解放には ¥${tier.unlockCost.toLocaleString()} が必要です。`, 'skill');
    }
  };

  const handleRockClick = (e: React.MouseEvent<HTMLDivElement>) => {
    soundManager.playClick();
    if (Math.random() < 0.15) {
      soundManager.playCrit();
    }

    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 200);

    setClickScale(0.92);
    setTimeout(() => setClickScale(1), 90);

    setStats(prev => ({ ...prev, totalClicks: prev.totalClicks + 1 }));

    const rect = e.currentTarget.getBoundingClientRect();
    spawnParticles(e.clientX, e.clientY, rect);

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    dealDamage(clickPower, true, x + rect.left, y + rect.top);
  };

  const sellOre = (oreId: string, count: number) => {
    const ore = ORES.find(o => o.id === oreId);
    if (!ore) return;
    const currentCount = inventory[oreId] || 0;
    const sellCount = count === -1 ? currentCount : Math.min(currentCount, count);
    if (sellCount <= 0) return;

    soundManager.playBuy();
    const earnedMoney = sellCount * ore.baseSellPrice;
    setMoney(m => m + earnedMoney);
    setInventory(inv => ({
      ...inv,
      [oreId]: (inv[oreId] || 0) - sellCount
    }));
    addLog(`【市場売却】${ore.jpName} × ${sellCount}個を ¥${earnedMoney.toLocaleString()} で売却しました。`, 'ore');
  };

  const sellAllOres = () => {
    let totalEarned = 0;
    const newInv = { ...inventory };
    ORES.forEach(ore => {
      const count = newInv[ore.id] || 0;
      if (count > 0) {
        totalEarned += count * ore.baseSellPrice;
        newInv[ore.id] = 0;
      }
    });

    if (totalEarned > 0) {
      soundManager.playBuy();
      setMoney(m => m + totalEarned);
      setInventory(newInv);
      addLog(`【一括売却】すべての鉱石を ¥${totalEarned.toLocaleString()} で売却しました！`, 'ore');
    }
  };

  const startSmelting = (recipe: SmeltRecipe) => {
    const currentCount = inventory[recipe.inputOreId] || 0;
    const coalCount = inventory['coal'] || 0;
    if (currentCount < recipe.inputCount || coalCount < recipe.fuelCoalCount) {
      soundManager.playClick();
      addLog(`【材料・石炭不足】${recipe.jpName} の精錬には ${recipe.inputOreId === 'coal' ? '' : '鉱石と '}石炭 ${recipe.fuelCoalCount}個 が必要です。`, 'smelt');
      return;
    }

    soundManager.playBuy();
    setInventory(inv => ({
      ...inv,
      [recipe.inputOreId]: (inv[recipe.inputOreId] || 0) - recipe.inputCount,
      coal: (inv['coal'] || 0) - recipe.fuelCoalCount
    }));

    setSmelteryQueue(q => [
      ...q,
      {
        id: Math.random().toString(),
        recipeId: recipe.id,
        progress: 0,
        totalTime: 5
      }
    ]);
    addLog(`【精錬開始】石炭 ${recipe.fuelCoalCount}個を使って ${recipe.jpName} の精錬を開始しました。`, 'smelt');
  };

  const buyUpgrade = (id: string) => {
    const upgrade = upgrades.find(u => u.id === id);
    if (!upgrade) return;

    const cost = Math.floor(upgrade.cost * Math.pow(upgrade.costMultiplier, upgrade.level));
    if (money < cost) return;

    soundManager.playBuy();
    setMoney(m => m - cost);
    setUpgrades(prev => prev.map(u => u.id === id ? { ...u, level: u.level + 1 } : u));
    addLog(`【装備強化】「${upgrade.name}」を購入しました (Lv.${upgrade.level + 1})`, 'buy');
  };

  const buyWorker = (id: string) => {
    const worker = workers.find(w => w.id === id);
    if (!worker) return;

    const cost = Math.floor(worker.cost * Math.pow(worker.costMultiplier, worker.level));
    if (money < cost) return;

    soundManager.playBuy();
    setMoney(m => m - cost);
    setWorkers(prev => prev.map(w => w.id === id ? { ...w, level: w.level + 1 } : w));
    addLog(`【自動化】「${worker.name}」を雇用しました (Lv.${worker.level + 1})`, 'buy');
  };

  const triggerDynamite = () => {
    if (dynamiteCooldown > 0) return;
    soundManager.playBreak();
    const blastDmg = currentTier.maxHp * 0.4;
    dealDamage(blastDmg, true);
    setDynamiteCooldown(30);
    addLog(`【スキル】ダイナマイト爆破を発動！ 岩に大ダメージを与えました。`, 'skill');
  };

  const triggerFrenzy = () => {
    if (frenzyActive) return;
    soundManager.playCrit();
    setFrenzyActive(true);
    setFrenzyTimer(15);
    addLog(`【スキル】狂乱採掘を発動！ 15秒間クリック力が2倍になります。`, 'skill');
  };

  const handlePrestige = () => {
    const earnedRelics = Math.floor(inventory['stone'] / 100000);
    if (earnedRelics <= 0) return;

    if (!window.confirm(`地底転生を行いますか？\n所持金・鉱石・装備はリセットされますが、永続バフとなる「レリック (+${earnedRelics}個)」を獲得します！`)) {
      return;
    }

    soundManager.playBuy();
    setMoney(100);
    const initial: Inventory = {};
    ORES.forEach(o => { initial[o.id] = o.id === 'stone' ? 50 : 0; });
    setInventory(initial);
    setSmelteryQueue([]);
    setPrestigePoints(p => p + earnedRelics);
    setCurrentTierIndex(0);
    setRockHp(ROCK_TIERS[0].maxHp);
    setUpgrades(INITIAL_UPGRADES);
    setWorkers(INITIAL_WORKERS);
    setStats(prev => ({ ...prev, prestigeCount: prev.prestigeCount + 1 }));
  };

  const toggleSound = () => {
    soundManager.enabled = !soundEnabled;
    setSoundEnabled(!soundEnabled);
  };

  const hpPercentage = Math.max(0, Math.min(100, (rockHp / currentTier.maxHp) * 100));

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans select-none overflow-x-hidden">
      {/* Floating Damage Texts */}
      {floatingTexts.map(item => (
        <div
          key={item.id}
          className={`absolute pointer-events-none z-50 animate-bounce font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] ${item.color}`}
          style={{ left: item.x, top: item.y }}
        >
          {item.text}
        </div>
      ))}

      {/* Header Bar */}
      <header className="bg-[#111827]/90 backdrop-blur-md border-b border-slate-800/80 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-xl sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-br from-amber-500 to-amber-700 p-2.5 rounded-2xl shadow-lg border border-amber-400/30 flex items-center justify-center text-white">
            <Mountain className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-wide text-white flex items-center gap-2">
              鉱石王国クリッカー
              <span className="text-xs bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/30 font-semibold">v2.0</span>
            </h1>
            <p className="text-xs text-slate-400">掘って、売って、精錬して大富豪を目指せ！</p>
          </div>
        </div>

        {/* Currency & Money Bar */}
        <div className="flex flex-wrap items-center gap-4 bg-[#0d1322] px-5 py-2.5 rounded-2xl border border-slate-800 shadow-inner">
          <div className="flex items-center gap-2" title="所持金 (Money)">
            <span className="text-base">💰</span>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">資金</span>
              <span className="font-extrabold text-emerald-400 text-sm">¥{Math.floor(money).toLocaleString()}</span>
            </div>
          </div>
          <div className="h-6 w-[1px] bg-slate-800" />
          <div className="flex items-center gap-2" title="所持石 (Stone)">
            <span className="text-base">🪨</span>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">石</span>
              <span className="font-extrabold text-amber-300 text-sm">{(inventory['stone'] || 0).toLocaleString()}</span>
            </div>
          </div>
          {prestigePoints > 0 && (
            <>
              <div className="h-6 w-[1px] bg-slate-800" />
              <div className="flex items-center gap-2" title="レリック (Relic)">
                <span className="text-base">✨</span>
                <div className="flex flex-col">
                  <span className="text-[10px] text-purple-400 uppercase tracking-wider font-bold">レリック</span>
                  <span className="font-extrabold text-purple-300 text-sm">{prestigePoints}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={toggleSound}
            className={`p-2.5 rounded-xl border transition flex items-center justify-center ${soundEnabled ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
            title={soundEnabled ? "音声ON" : "音声OFF"}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
          <button
            onClick={() => {
              if (window.confirm('本当にセーブデータをリセットして最初からやり直しますか？')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="p-2.5 bg-rose-950/30 hover:bg-rose-900/50 border border-rose-900/50 rounded-xl transition text-rose-400"
            title="データリセット"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Section: Rock Mining Stage */}
        <div className="lg:col-span-7 flex flex-col bg-[#111827]/70 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Depth Map Button */}
          <div className="mb-4 z-10 flex items-center justify-between">
            <button
              onClick={() => setShowDepthModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-2xl font-black text-xs shadow-lg flex items-center gap-2 border border-amber-500/40 transition"
            >
              <span>🗺️ 深度マップ・解放 ({currentTier.depth})</span>
              <span className="bg-black/40 px-2.5 py-0.5 rounded-full text-[10px] text-amber-300 font-mono">
                {unlockedTiers.length} / {ROCK_TIERS.length} 解放
              </span>
            </button>
          </div>

          {/* Tier Header */}
          <div className="flex items-center justify-between mb-6 z-10 bg-[#0d1322]/80 p-4 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-widest text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  レイヤー {currentTierIndex + 1} / {ROCK_TIERS.length}
                </span>
                {prestigePoints > 0 && (
                  <span className="text-xs bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded border border-purple-500/20 font-bold">
                    +{prestigePoints * 10}% 効率UP
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-black text-white mt-1 flex items-center gap-2">
                {currentTier.jpName}
              </h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">クリック力</div>
              <div className="text-sm font-extrabold text-amber-300">+{Math.round(clickPower).toLocaleString()}</div>
              <div className="text-xs text-slate-400 mt-1">自動採掘 (DPS)</div>
              <div className="text-sm font-extrabold text-emerald-400">+{Math.round(totalDps).toLocaleString()}/秒</div>
            </div>
          </div>

          {/* HP Bar */}
          <div className="w-full mb-6 z-10">
            <div className="flex justify-between text-xs text-slate-400 mb-1.5 font-semibold">
              <span>岩の耐久度 (HP)</span>
              <span>{Math.max(0, Math.round(rockHp)).toLocaleString()} / {currentTier.maxHp.toLocaleString()} ({Math.round(hpPercentage)}%)</span>
            </div>
            <div className="w-full bg-[#090d16] rounded-full h-5 border border-slate-800 overflow-hidden p-1 shadow-inner">
              <div 
                className="bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-400 h-full rounded-full transition-all duration-150 shadow-md"
                style={{ width: `${hpPercentage}%` }}
              />
            </div>
          </div>

          {/* 3D Clickable Rock Canvas */}
          <div className="flex-1 flex items-center justify-center my-4 z-10 relative overflow-hidden">
            <ThreeMiningCanvas
              currentTier={currentTier}
              rockHp={rockHp}
              onMine={handleRockClick}
              isShaking={isShaking}
            />
          </div>

          {/* Action Skills */}
          <div className="w-full grid grid-cols-2 gap-4 z-10 mt-2">
            <button
              onClick={triggerDynamite}
              disabled={dynamiteCooldown > 0}
              className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl font-extrabold text-sm transition border shadow-lg ${
                dynamiteCooldown > 0 
                  ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-rose-950 to-red-900 hover:from-rose-900 hover:to-red-800 border-rose-700/60 text-rose-100 cursor-pointer hover:shadow-rose-900/30'
              }`}
            >
              <Bomb className="w-5 h-5 text-rose-400" />
              {dynamiteCooldown > 0 ? `ダイナマイト (${dynamiteCooldown}s)` : 'ダイナマイト爆破'}
            </button>

            <button
              onClick={triggerFrenzy}
              disabled={frenzyActive}
              className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl font-extrabold text-sm transition border shadow-lg ${
                frenzyActive 
                  ? 'bg-amber-600 border-amber-400 text-white animate-pulse shadow-amber-500/50' 
                  : 'bg-gradient-to-r from-amber-950 to-amber-900 hover:from-amber-900 hover:to-amber-800 border-amber-700/60 text-amber-100 cursor-pointer hover:shadow-amber-900/30'
              }`}
            >
              <Zap className="w-5 h-5 text-amber-400" />
              {frenzyActive ? `狂乱中! (${frenzyTimer}s)` : '狂乱採掘 (2倍)'}
            </button>
          </div>
        </div>

        {/* Right Section: Shop, Market, Smeltery, etc. */}
        <div className="lg:col-span-5 flex flex-col bg-[#111827]/70 backdrop-blur-md border border-slate-800/80 rounded-3xl p-5 shadow-2xl h-[700px]">
          
          {/* Navigation Tabs */}
          <div className="grid grid-cols-7 gap-1 bg-[#0d1322] p-1 rounded-2xl border border-slate-800 mb-4 shadow-inner">
            <button
              onClick={() => setActiveTab('market')}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-[10px] font-bold transition ${activeTab === 'market' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
              title="市場 (売却)"
            >
              <Coins className="w-3.5 h-3.5 mb-0.5" />
              <span>市場</span>
            </button>
            <button
              onClick={() => setActiveTab('smeltery')}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-[10px] font-bold transition ${activeTab === 'smeltery' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
              title="精錬所"
            >
              <FlameIcon className="w-3.5 h-3.5 mb-0.5" />
              <span>精錬</span>
            </button>
            <button
              onClick={() => setActiveTab('upgrades')}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-[10px] font-bold transition ${activeTab === 'upgrades' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
              title="装備"
            >
              <Pickaxe className="w-3.5 h-3.5 mb-0.5" />
              <span>装備</span>
            </button>
            <button
              onClick={() => setActiveTab('workers')}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-[10px] font-bold transition ${activeTab === 'workers' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
              title="自動化"
            >
              <Bot className="w-3.5 h-3.5 mb-0.5" />
              <span>自動</span>
            </button>
            <button
              onClick={() => setActiveTab('achievements')}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-[10px] font-bold transition ${activeTab === 'achievements' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
              title="実績"
            >
              <Trophy className="w-3.5 h-3.5 mb-0.5" />
              <span>実績</span>
            </button>
            <button
              onClick={() => setActiveTab('prestige')}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-[10px] font-bold transition ${activeTab === 'prestige' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
              title="転生"
            >
              <RotateCcw className="w-3.5 h-3.5 mb-0.5" />
              <span>転生</span>
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-[10px] font-bold transition ${activeTab === 'stats' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
              title="統計"
            >
              <BarChart3 className="w-3.5 h-3.5 mb-0.5" />
              <span>統計</span>
            </button>
          </div>

          {/* Content Pane */}
          <div className="flex-1 overflow-y-auto pr-1.5 space-y-3 custom-scrollbar">
            
            {/* MARKET (SELL ORES) TAB */}
            {activeTab === 'market' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-extrabold">鉱石市場（売却）</h3>
                  <button
                    onClick={sellAllOres}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition shadow"
                  >
                    すべて売却
                  </button>
                </div>

                {ORES.map(ore => {
                  const count = inventory[ore.id] || 0;
                  return (
                    <div 
                      key={ore.id}
                      className="bg-[#0d1322] border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl ${ore.bgColor} border border-white/5 flex items-center justify-center font-bold ${ore.color} shrink-0 text-lg`}>
                          💎
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className={`font-extrabold text-sm ${ore.color}`}>{ore.jpName}</h4>
                            <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                              所持: {count.toLocaleString()}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">価値: ¥{ore.baseSellPrice.toLocaleString()} /個</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => sellOre(ore.id, 1)}
                          disabled={count < 1}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-xs transition ${
                            count >= 1 ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer' : 'bg-slate-900 text-slate-600 cursor-not-allowed'
                          }`}
                        >
                          1個
                        </button>
                        <button
                          onClick={() => sellOre(ore.id, 10)}
                          disabled={count < 10}
                          className={`px-2.5 py-1.5 rounded-xl font-bold text-xs transition ${
                            count >= 10 ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer' : 'bg-slate-900 text-slate-600 cursor-not-allowed'
                          }`}
                        >
                          10個
                        </button>
                        <button
                          onClick={() => sellOre(ore.id, -1)}
                          disabled={count < 1}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition shadow ${
                            count >= 1 ? 'bg-amber-600 hover:bg-amber-500 text-white cursor-pointer' : 'bg-slate-900 text-slate-600 cursor-not-allowed'
                          }`}
                        >
                          全部
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* SMELTERY TAB */}
            {activeTab === 'smeltery' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-extrabold">精錬所（高値で販売）</h3>
                  <span className="text-[10px] text-orange-400 font-medium">キュージョン中: {smelteryQueue.length}件</span>
                </div>

                {/* Queue status */}
                {smelteryQueue.length > 0 && (
                  <div className="bg-[#090d16] border border-orange-500/30 rounded-2xl p-3 space-y-2">
                    <div className="text-xs font-bold text-orange-300 flex items-center gap-2">
                      <FlameIcon className="w-4 h-4 animate-bounce text-orange-400" />
                      精錬キュー稼働中...
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-800">
                      <div 
                        className="bg-gradient-to-r from-orange-600 to-amber-400 h-full transition-all duration-100"
                        style={{ width: `${smelteryQueue[0].progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {SMELT_RECIPES.map(recipe => {
                  const inputOre = ORES.find(o => o.id === recipe.inputOreId);
                  const currentCount = inventory[recipe.inputOreId] || 0;
                  const coalCount = inventory['coal'] || 0;
                  const canSmelt = currentCount >= recipe.inputCount && coalCount >= recipe.fuelCoalCount;

                  return (
                    <div 
                      key={recipe.id}
                      className="bg-[#0d1322] border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-md"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-sm text-white">{recipe.jpName}</h4>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded-full font-mono border border-emerald-500/25">
                            売却額: ¥{recipe.outputPrice.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{recipe.description}</p>
                        <p className="text-[11px] text-slate-300 mt-1 font-medium">
                          必要素材: <span className={inputOre?.color}>{inputOre?.jpName}</span> × {recipe.inputCount} (所持: {currentCount}) ＋ <span className="text-zinc-300">石炭</span> × {recipe.fuelCoalCount} (所持: {coalCount})
                        </p>
                      </div>

                      <button
                        onClick={() => startSmelting(recipe)}
                        disabled={!canSmelt}
                        className={`px-4 py-2.5 rounded-xl font-extrabold text-xs transition shadow-md shrink-0 ${
                          canSmelt 
                            ? 'bg-orange-600 hover:bg-orange-500 text-white cursor-pointer hover:shadow-orange-600/30' 
                            : 'bg-slate-800/60 border border-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        精錬する
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* UPGRADES TAB */}
            {activeTab === 'upgrades' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-extrabold">ピッケル & 掘削ツール</h3>
                  <span className="text-[10px] text-amber-400 font-medium">クリック力アップ</span>
                </div>

                {upgrades.map(item => {
                  const cost = Math.floor(item.cost * Math.pow(item.costMultiplier, item.level));
                  const canAfford = money >= cost;

                  return (
                    <div 
                      key={item.id}
                      className={`border rounded-2xl p-3.5 flex items-center justify-between gap-3 transition ${
                        canAfford 
                          ? 'bg-[#0d1322] border-slate-700/80 hover:border-amber-500/50 shadow-md' 
                          : 'bg-[#0d1322]/50 border-slate-800/60 opacity-75'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold shrink-0 shadow-inner">
                          {item.id.includes('pick') ? <Pickaxe className="w-6 h-6" /> : item.id.includes('hammer') ? <Hammer className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-extrabold text-sm text-white">{item.name}</h4>
                            <span className="text-[10px] bg-slate-800 text-amber-300 px-2 py-0.5 rounded-full font-mono border border-slate-700">Lv.{item.level}</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.description}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => buyUpgrade(item.id)}
                        disabled={!canAfford}
                        className={`px-4 py-2.5 rounded-xl font-extrabold text-xs flex flex-col items-end transition shrink-0 shadow-md ${
                          canAfford 
                            ? 'bg-amber-600 hover:bg-amber-500 text-white cursor-pointer hover:shadow-amber-600/30' 
                            : 'bg-slate-800/60 border border-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <span>購入</span>
                        <span className="text-[10px] font-mono opacity-90">¥{cost.toLocaleString()}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* WORKERS TAB */}
            {activeTab === 'workers' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-extrabold">自動化・労働者</h3>
                  <span className="text-[10px] text-emerald-400 font-medium">毎秒自動で石を採掘</span>
                </div>

                {workers.map(item => {
                  const cost = Math.floor(item.cost * Math.pow(item.costMultiplier, item.level));
                  const canAfford = money >= cost;

                  return (
                    <div 
                      key={item.id}
                      className={`border rounded-2xl p-3.5 flex items-center justify-between gap-3 transition ${
                        canAfford 
                          ? 'bg-[#0d1322] border-slate-700/80 hover:border-emerald-500/50 shadow-md' 
                          : 'bg-[#0d1322]/50 border-slate-800/60 opacity-75'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold shrink-0 shadow-inner">
                          {item.id.includes('apprentice') ? <User className="w-6 h-6" /> : item.id.includes('steam') ? <Truck className="w-6 h-6" /> : item.id.includes('drone') ? <Bot className="w-6 h-6" /> : <Factory className="w-6 h-6" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-extrabold text-sm text-white">{item.name}</h4>
                            <span className="text-[10px] bg-slate-800 text-emerald-300 px-2 py-0.5 rounded-full font-mono border border-slate-700">Lv.{item.level}</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.description}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => buyWorker(item.id)}
                        disabled={!canAfford}
                        className={`px-4 py-2.5 rounded-xl font-extrabold text-xs flex flex-col items-end transition shrink-0 shadow-md ${
                          canAfford 
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer hover:shadow-emerald-600/30' 
                            : 'bg-slate-800/60 border border-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <span>雇用</span>
                        <span className="text-[10px] font-mono opacity-90">¥{cost.toLocaleString()}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ACHIEVEMENTS TAB */}
            {activeTab === 'achievements' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-extrabold">実績と称号</h3>
                  <span className="text-[10px] text-amber-400 font-medium">
                    達成数: {achievements.filter(a => a.unlocked).length} / {achievements.length}
                  </span>
                </div>

                {achievements.map(ach => (
                  <div 
                    key={ach.id}
                    className={`border rounded-2xl p-3.5 flex items-center justify-between gap-3 transition ${
                      ach.unlocked 
                        ? 'bg-amber-950/20 border-amber-500/40 text-white shadow-md' 
                        : 'bg-[#0d1322]/40 border-slate-800/60 text-slate-400 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shrink-0 ${ach.unlocked ? 'bg-amber-500/20 border border-amber-500/40 text-amber-400 shadow-inner' : 'bg-slate-800 border border-slate-700 text-slate-500'}`}>
                        <Trophy className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className={`font-extrabold text-sm ${ach.unlocked ? 'text-amber-300' : 'text-slate-300'}`}>{ach.name}</h4>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${ach.unlocked ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                            {ach.unlocked ? '達成済' : '未達成'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{ach.description}</p>
                        <p className="text-[10px] text-amber-400/90 mt-1 font-bold">{ach.rewardText}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PRESTIGE TAB */}
            {activeTab === 'prestige' && (
              <div className="space-y-4 bg-gradient-to-b from-[#0d1322] to-purple-950/20 border border-purple-500/30 rounded-3xl p-5 text-center shadow-xl">
                <div className="w-14 h-14 bg-purple-500/20 border border-purple-500/40 rounded-2xl mx-auto flex items-center justify-center text-purple-400 shadow-inner">
                  <RotateCcw className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">地底転生（プレステージ）</h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    すべての石・お金・装備をリセットする代わりに、強力な「地底レリック」を獲得します。
                    所持レリック数に応じて、すべての採掘効率が永久に <strong className="text-purple-300 font-extrabold">+10% / 個</strong> 強化されます！
                  </p>
                </div>

                <div className="bg-[#090d16] border border-slate-800 rounded-2xl p-4">
                  <div className="text-xs text-slate-400">獲得できるレリック予想</div>
                  <div className="text-3xl font-black text-purple-400 mt-1">
                    +{Math.floor((inventory['stone'] || 0) / 100000)} 個
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">※100,000石につき1個獲得できます（現在: {(inventory['stone'] || 0).toLocaleString()} 石）</div>
                </div>

                <button
                  onClick={handlePrestige}
                  disabled={(inventory['stone'] || 0) < 100000}
                  className={`w-full py-4 rounded-2xl font-black text-sm transition shadow-lg ${
                    (inventory['stone'] || 0) >= 100000 
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white cursor-pointer shadow-purple-900/40' 
                      : 'bg-slate-800/80 text-slate-500 border border-slate-700 cursor-not-allowed'
                  }`}
                >
                  転生してレリックを獲得する
                </button>
              </div>
            )}

            {/* STATS TAB */}
            {activeTab === 'stats' && (
              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-wider text-slate-400 font-extrabold px-1">採掘の統計データ</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#0d1322] border border-slate-800 rounded-2xl p-3.5 shadow-md">
                    <div className="text-xs text-slate-400">総クリック数</div>
                    <div className="text-lg font-black text-amber-300 mt-1">{stats.totalClicks.toLocaleString()} 回</div>
                  </div>
                  <div className="bg-[#0d1322] border border-slate-800 rounded-2xl p-3.5 shadow-md">
                    <div className="text-xs text-slate-400">採掘した総石量</div>
                    <div className="text-lg font-black text-amber-300 mt-1">{Math.floor(stats.totalStonesMined).toLocaleString()} 個</div>
                  </div>
                  <div className="bg-[#0d1322] border border-slate-800 rounded-2xl p-3.5 shadow-md">
                    <div className="text-xs text-slate-400">与えた総ダメージ</div>
                    <div className="text-lg font-black text-amber-300 mt-1">{Math.floor(stats.totalDamageDealt).toLocaleString()}</div>
                  </div>
                  <div className="bg-[#0d1322] border border-slate-800 rounded-2xl p-3.5 shadow-md">
                    <div className="text-xs text-slate-400">破壊した岩の数</div>
                    <div className="text-lg font-black text-amber-300 mt-1">{stats.rocksBroken} 個</div>
                  </div>
                  <div className="bg-[#0d1322] border border-slate-800 rounded-2xl p-3.5 shadow-md">
                    <div className="text-xs text-slate-400">転生回数</div>
                    <div className="text-lg font-black text-purple-300 mt-1">{stats.prestigeCount} 回</div>
                  </div>
                  <div className="bg-[#0d1322] border border-slate-800 rounded-2xl p-3.5 shadow-md">
                    <div className="text-xs text-slate-400">プレイ時間</div>
                    <div className="text-lg font-black text-emerald-300 mt-1">
                      {Math.floor(stats.playTime / 60)}分 {stats.playTime % 60}秒
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Mining Log Panel at bottom */}
        <MiningLogPanel logs={miningLogs} onClear={() => setMiningLogs([])} />

      </main>

      {/* Depth Map Modal */}
      {showDepthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-[#111827] border border-slate-700 w-full max-w-2xl rounded-3xl p-6 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  🗺️ 採掘深度マップ & 解放
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">お金を集めてより深い地層を解放し、高級な鉱石を手に入れよう！</p>
              </div>
              <button
                onClick={() => setShowDepthModal(false)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition"
              >
                ✕ 閉じる
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
              {ROCK_TIERS.map((tier, idx) => {
                const isUnlocked = unlockedTiers.includes(idx);
                const isCurrent = currentTierIndex === idx;
                const canAfford = money >= tier.unlockCost;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                      isCurrent
                        ? 'bg-amber-950/20 border-amber-500/50 shadow-lg shadow-amber-950/20'
                        : isUnlocked
                        ? 'bg-[#0d1322] border-slate-700 hover:border-slate-600'
                        : 'bg-[#090d16] border-slate-800/80 opacity-80'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                          {tier.depth}
                        </span>
                        {isCurrent ? (
                          <span className="text-[10px] bg-amber-500 text-black px-2 py-0.5 rounded font-black tracking-wide">
                            採掘中
                          </span>
                        ) : isUnlocked ? (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                            解放済
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700 font-bold">
                            未解放
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-extrabold text-white">{tier.jpName}</h4>
                      <p className="text-xs text-slate-400">{tier.description}</p>
                      <div className="text-[11px] text-amber-300 font-medium">
                        耐久度(HP): {tier.maxHp.toLocaleString()} | 報酬: 石 {tier.minReward}〜{tier.maxReward}個
                      </div>
                    </div>

                    <div className="shrink-0 w-full sm:w-auto text-right">
                      {isUnlocked ? (
                        <button
                          onClick={() => unlockTier(idx)}
                          disabled={isCurrent}
                          className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-extrabold text-xs transition ${
                            isCurrent
                              ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-default'
                              : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-950/40 cursor-pointer'
                          }`}
                        >
                          {isCurrent ? '現在の深度' : '移動する'}
                        </button>
                      ) : (
                        <button
                          onClick={() => unlockTier(idx)}
                          disabled={!canAfford}
                          className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-extrabold text-xs transition shadow-lg ${
                            canAfford
                              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white cursor-pointer shadow-emerald-950/40'
                              : 'bg-slate-800/80 text-slate-500 border border-slate-700 cursor-not-allowed'
                          }`}
                        >
                          ¥{tier.unlockCost.toLocaleString()} で解放
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
