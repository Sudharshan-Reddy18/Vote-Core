
import React, { useState } from 'react';
import { C_SOURCE_CODE, ALGORITHM_STEPS, COMPLEXITY_ANALYSIS } from '../constants';

export const Documentation: React.FC = () => {
  const [activeFile, setActiveFile] = useState('main.c');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12 pb-20">
      <header className="text-center space-y-6">
        <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-2">
          Technical Submission Showcase
        </div>
        <h2 className="text-6xl font-black text-slate-900 tracking-tighter leading-tight">
          System Architecture <br/>& Modular Codebase
        </h2>
        <p className="text-slate-500 font-medium text-lg max-w-2xl mx-auto italic border-l-4 border-indigo-500 pl-6 text-left">
          A C-based implementation of a secure voting platform utilizing O(1) Hash Table lookup 
          for voter validation and dynamic Singly Linked Lists for candidate registry management.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Technical Specification Side */}
        <div className="xl:col-span-4 space-y-8">
          <section className="glass p-8 rounded-[2.5rem] shadow-xl border border-slate-200/60 space-y-8">
            <div className="space-y-2">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-3">
                <span className="w-2 h-6 bg-indigo-600 rounded-full"></span>
                Operation Flow
              </h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Implementation Steps</p>
            </div>
            
            <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
              {ALGORITHM_STEPS.map(s => (
                <div key={s.step} className="flex gap-6 relative group">
                  <div className="shrink-0 w-8 h-8 rounded-full bg-white border-2 border-slate-100 flex items-center justify-center text-xs font-black text-slate-400 group-hover:border-indigo-600 group-hover:text-indigo-600 transition-all z-10 shadow-sm">
                    {s.step}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800 mb-1 leading-none">{s.title}</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass p-8 rounded-[2.5rem] shadow-xl border border-slate-200/60">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-3 mb-8">
              <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
              Performance Metrics
            </h3>
            <div className="space-y-4">
              {COMPLEXITY_ANALYSIS.map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-50/50 rounded-2xl flex justify-between items-center border border-slate-100 group hover:bg-white hover:border-emerald-200 transition-all">
                  <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{item.ds}</p>
                    <p className="text-xs font-black text-slate-800">{item.op}</p>
                  </div>
                  <span className="font-mono text-[11px] font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                    {item.complexity}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Source Code Side */}
        <div className="xl:col-span-8">
          <section className="glass-dark rounded-[3.5rem] overflow-hidden shadow-[0_32px_64px_-16px_rgba(15,23,42,0.4)] h-full flex flex-col min-h-[750px]">
            <div className="bg-slate-800/90 px-10 py-8 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-3">
                {Object.keys(C_SOURCE_CODE).map(fileName => (
                  <button 
                    key={fileName}
                    onClick={() => setActiveFile(fileName)}
                    className={`px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${
                      activeFile === fileName 
                        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/20 scale-105' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    {fileName}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <button 
                   onClick={() => navigator.clipboard.writeText(C_SOURCE_CODE[activeFile as keyof typeof C_SOURCE_CODE])}
                   className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] hover:text-indigo-400 transition-colors"
                >
                   Copy Implementation
                </button>
              </div>
            </div>
            
            <div className="flex-1 p-12 bg-[#0d1117]/80 overflow-auto custom-scrollbar">
              <pre className="code-font text-[13px] text-slate-300 leading-relaxed">
                <code className="block">
                  {C_SOURCE_CODE[activeFile as keyof typeof C_SOURCE_CODE].trim().split('\n').map((line, i) => (
                    <div key={i} className="flex group">
                      <span className="w-12 shrink-0 text-slate-600 text-[10px] select-none text-right pr-6 font-mono opacity-50 group-hover:opacity-100 transition-opacity">{i + 1}</span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  ))}
                </code>
              </pre>
            </div>
            
            <div className="px-10 py-6 bg-slate-900 flex justify-between items-center border-t border-white/5">
              <div className="text-[10px] font-mono text-slate-500">
                STATUS: PRODUCTION_READY_C11
              </div>
              <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                Source: {activeFile}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
