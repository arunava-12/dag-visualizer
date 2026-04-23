import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Code2, 
  GitBranch, 
  Settings2, 
  AlertCircle, 
  CheckCircle2
} from 'lucide-react';
import { processCode, ProcessResult } from './lib/compiler';
import DagVisualizer from './components/DagVisualizer';

export default function App() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ProcessResult | null>(null);

  const handleProcess = () => {
    const processed = processCode(input);
    setResult(processed);
  };

  useEffect(() => {
    handleProcess();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <div className="max-w-[1400px] mx-auto space-y-6 flex flex-col h-full bg-slate-100">
        
        {/* Header Section */}
        <header className="mb-2 space-y-4">
          <div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-slate-900 uppercase">
              DAG COMPILER <span className="text-indigo-600">OPTIMIZER</span>
            </h1>
            <p className="text-lg text-slate-500 font-medium tracking-tight">
              Intermediate Representation & Directed Acyclic Graph Visualization
            </p>
          </div>
          
          <div className="bg-white border-2 border-slate-900 px-6 py-4 flex gap-6 items-center shadow-neo">
            <span className="text-xs font-black uppercase text-slate-400 tracking-widest whitespace-nowrap">Expression:</span>
            <code className="text-xl font-black text-indigo-600 truncate">
              {input.replace(/\n/g, ' ')}
            </code>
          </div>
        </header>

        <div className="h-4"></div> {/* Specific spacing shown in screenshot annotation area */}

        {/* Bento Grid Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 pb-12 items-start">
          
          {/* Left Column: Input & TAC */}
          <div className="md:col-span-4 space-y-6">
            {/* Input Card */}
            <div className="bg-white border-2 border-slate-900 p-6 shadow-neo">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Multi-Line Editor</h3>
              </div>
              <div className="flex flex-col gap-6">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="w-full p-6 bg-white border border-slate-200 rounded font-mono text-xs focus:outline-none focus:ring-2 focus:ring-slate-900 min-h-[160px] shadow-inner"
                />
                <button
                  onClick={handleProcess}
                  className="bg-[#0f172a] hover:bg-slate-800 text-white font-black py-4 px-6 rounded uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all active:translate-x-1 active:translate-y-1 active:shadow-none"
                >
                  <Play size={16} fill="currentColor" />
                  Compile & Optimize
                </button>
              </div>
            </div>

            {/* TAC Card */}
            <div className="bg-white border-2 border-slate-900 p-6 shadow-neo flex flex-col max-h-[450px]">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Intermediate Code (TAC)</h3>
              </div>
              <div className="bg-white border border-slate-100 rounded p-4 font-mono text-xs flex-1 overflow-auto custom-scrollbar">
                <div className="flex gap-4 border-b border-slate-200 pb-2 mb-3 text-[10px] font-black uppercase text-slate-400">
                  <span className="w-8">Line</span>
                  <span>Instruction</span>
                </div>
                {result && result.tac.length > 0 ? (
                  <div className="space-y-3">
                    {result.tac.map((instr, i) => (
                      <div key={i} className="flex gap-4 items-center group">
                        <span className="w-8 text-slate-400 font-bold text-[10px]">{(i + 1).toString().padStart(2, '0')}</span>
                        <div className="flex gap-2 text-[11px]">
                          <span className="text-indigo-600 font-bold">{instr.result}</span>
                          <span className="text-slate-400">=</span>
                          <span className="text-slate-900">{instr.arg1}</span>
                          {instr.op !== '=' && (
                            <>
                              <span className="text-indigo-600 font-black">{instr.op}</span>
                              <span className="text-slate-900">{instr.arg2}</span>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-slate-400 italic py-8 text-center uppercase text-[10px] tracking-widest">Awaiting Analysis</div>
                )}
              </div>
            </div>
          </div>

          {/* Middle Column: DAG Visualization */}
          <div className="md:col-span-5">
            <div className="bg-[#f8fafc] border-2 border-slate-900 p-6 shadow-neo relative overflow-hidden flex flex-col min-h-[650px]">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">DAG Representation</h3>
                </div>
                {result && (
                  <div className="text-[10px] font-black uppercase text-slate-500 tracking-tighter bg-white px-3 py-1 border-2 border-slate-900 rounded">
                    NODES: {result.stats.nodeCount}
                  </div>
                )}
              </div>
              <div className="flex-1 border-2 border-slate-900 bg-white shadow-inner flex items-center justify-center overflow-hidden relative">
                {result ? (
                  <DagVisualizer nodes={result.dagNodes} />
                ) : (
                  <div className="text-slate-200 font-black uppercase tracking-widest text-3xl opacity-50">Empty Graph</div>
                )}
              </div>
              <div className="mt-6 flex items-center gap-6 border-t border-slate-200 pt-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-slate-900 rounded-sm"></div>
                  <span className="text-[10px] font-black uppercase text-slate-500">Operators</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-white border border-slate-900 rounded-sm"></div>
                  <span className="text-[10px] font-black uppercase text-slate-500">Leaves</span>
                </div>
                <div className="flex-1 text-right">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter italic">
                    Drag nodes to move • Scroll to zoom • Drag background to pan
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="md:col-span-3 flex flex-col gap-6">
            
            {/* Optimization Status Card */}
            <div className="bg-white border-2 border-slate-900 p-8 shadow-neo">
              <h3 className="text-xs font-black uppercase tracking-widest mb-6 text-[#7c3aed]">OPTIMIZATION SPECS</h3>
              <div className="flex gap-4 mb-6">
                <div className="flex-1 bg-white p-4 border-2 border-slate-200 text-center flex flex-col items-center justify-center">
                  <p className="text-4xl font-black text-slate-900">{result?.stats.subexpressionsEliminated || 0}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-[#7c3aed] leading-tight">CSE Saved</p>
                </div>
                <div className="flex-1 bg-white p-4 border-2 border-slate-200 text-center flex flex-col items-center justify-center">
                  <p className="text-4xl font-black text-slate-900">{result?.stats.uniqueIdentifers || 0}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-[#7c3aed] leading-tight">Unique IDs</p>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-[10px] font-bold leading-relaxed text-[#7c3aed] uppercase tracking-tight">
                  {result?.optimizations[0] || "Waiting for code input..."}
                </p>
              </div>
            </div>

            {/* Graph Properties Card */}
            <div className="bg-[#fffbeb] border-2 border-slate-900 p-8 shadow-neo flex-1">
              <h3 className="text-sm font-black text-slate-900 mb-8 uppercase tracking-widest">Graph Properties</h3>
              <div className="space-y-6">
                 <div className="flex justify-between items-end border-b border-slate-200 pb-3">
                   <span className="text-[10px] font-black uppercase text-slate-400">Complexity</span>
                   <span className="text-md font-black text-slate-900">
                     {result ? (result.stats.totalInstructions > 10 ? 'HIGH' : 'LOW') : 'N/A'}
                   </span>
                 </div>
                 <div className="flex justify-between items-end border-b border-slate-200 pb-3">
                   <span className="text-[10px] font-black uppercase text-slate-400">Total Nodes</span>
                   <span className="text-md font-black text-slate-900">{result?.stats.nodeCount || 0}</span>
                 </div>
                 <div className="mt-8">
                    <h4 className="text-[10px] font-black uppercase text-slate-400 mb-3">Notice</h4>
                    <p className="text-[11px] font-bold text-slate-600 leading-tight">
                      {result?.stats.subexpressionsEliminated ? 
                        "DAG successfully reduced the tree size by identifying repeated operand patterns." :
                        "No common subexpression found."}
                    </p>
                 </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
