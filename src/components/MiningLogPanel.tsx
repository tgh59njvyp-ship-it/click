import React, { useState } from 'react';
import { MiningLogItem } from '../types';
import { Terminal, Trash2, Filter } from 'lucide-react';

interface MiningLogPanelProps {
  logs: MiningLogItem[];
  onClear: () => void;
}

export function MiningLogPanel({ logs, onClear }: MiningLogPanelProps) {
  const [filter, setFilter] = useState<'all' | 'break' | 'ore' | 'smelt' | 'buy' | 'skill'>('all');

  const filteredLogs = filter === 'all' ? logs : logs.filter(l => l.type === filter);

  const getTypeBadge = (type: MiningLogItem['type']) => {
    switch (type) {
      case 'break':
        return <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30 font-bold">岩破壊</span>;
      case 'ore':
        return <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30 font-bold">鉱石獲得</span>;
      case 'smelt':
        return <span className="text-[10px] bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded border border-orange-500/30 font-bold">精錬</span>;
      case 'buy':
        return <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">購入</span>;
      case 'skill':
        return <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30 font-bold">スキル</span>;
      default:
        return <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700 font-bold">採掘</span>;
    }
  };

  return (
    <div className="w-full bg-[#111827]/80 backdrop-blur-md border border-slate-800/80 rounded-3xl p-5 shadow-2xl flex flex-col mt-6">
      {/* Header & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              リアルタイム採掘ログ
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono">
                {logs.length}件の履歴
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">採掘・獲得・精錬・スキルのアクション履歴がここに流れます</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[#0d1322] p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg font-bold transition ${filter === 'all' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              すべて
            </button>
            <button
              onClick={() => setFilter('break')}
              className={`px-3 py-1 rounded-lg font-bold transition ${filter === 'break' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              岩破壊
            </button>
            <button
              onClick={() => setFilter('smelt')}
              className={`px-3 py-1 rounded-lg font-bold transition ${filter === 'smelt' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              精錬
            </button>
            <button
              onClick={() => setFilter('buy')}
              className={`px-3 py-1 rounded-lg font-bold transition ${filter === 'buy' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              購入
            </button>
            <button
              onClick={() => setFilter('skill')}
              className={`px-3 py-1 rounded-lg font-bold transition ${filter === 'skill' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              スキル
            </button>
          </div>

          <button
            onClick={onClear}
            className="p-2 bg-slate-800/80 hover:bg-rose-950/50 border border-slate-700 hover:border-rose-900 rounded-xl text-slate-400 hover:text-rose-400 transition"
            title="ログをクリア"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Log Feed Box */}
      <div className="h-44 overflow-y-auto pr-2 space-y-2 custom-scrollbar bg-[#090d16] p-3 rounded-2xl border border-slate-800 font-mono text-xs">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center py-6">
            <Terminal className="w-8 h-8 mb-2 opacity-40" />
            <span>まだログはありません。岩を掘ったりアイテムを精錬してみましょう！</span>
          </div>
        ) : (
          filteredLogs.map(log => (
            <div 
              key={log.id}
              className="flex items-start gap-3 p-2.5 rounded-xl bg-[#0d1322]/80 border border-slate-800/80 hover:border-slate-700 transition animate-fadeIn"
            >
              <span className="text-slate-500 shrink-0 text-[11px]">{log.time}</span>
              <div className="shrink-0">{getTypeBadge(log.type)}</div>
              <span className="text-slate-200 font-sans text-xs leading-relaxed flex-1">{log.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
