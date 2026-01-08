
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { GroundingChunk } from '../types';

export const GeminiTutor: React.FC = () => {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sources, setSources] = useState<GroundingChunk[]>([]);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setResponse("");
    setSources([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I am a 2nd year CSE student working on a Voting System mini project using Data Structures. 
        Explain the following concept simply and concisely, relating it to the project if possible: ${prompt}`,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      setResponse(result.text || "I couldn't generate an answer. Try rephrasing!");
      if (result.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        setSources(result.candidates[0].groundingMetadata.groundingChunks);
      }
    } catch (error) {
      console.error(error);
      setResponse("An error occurred while contacting the AI Tutor. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 pb-12 space-y-10">
      <header className="text-center space-y-4 pt-8">
        <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-white mx-auto shadow-2xl shadow-indigo-200 float">
           <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
        </div>
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">AI Academic Advisor</h2>
        <p className="text-slate-500 font-medium text-lg">Instant insights for your Data Structures lab record.</p>
      </header>

      <div className="glass rounded-[3rem] shadow-2xl border border-white overflow-hidden p-8 md:p-12 space-y-10">
        <form onSubmit={handleAsk} className="relative group">
          <input 
            type="text" 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about Hash Functions, Linked Lists, or C logic..."
            className="w-full px-8 py-6 pr-24 rounded-[2rem] border-2 border-slate-100 focus:border-indigo-500 focus:ring-8 focus:ring-indigo-50 transition-all outline-none text-lg font-medium shadow-inner bg-slate-50/50 focus:bg-white"
          />
          <button 
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-14 h-14 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 disabled:opacity-20 flex items-center justify-center active:scale-95"
          >
            {isLoading ? (
              <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
            )}
          </button>
        </form>

        {response ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="p-8 md:p-10 bg-gradient-to-br from-slate-50 to-white rounded-[2.5rem] border border-slate-100 shadow-sm relative group">
              <div className="absolute -top-4 -left-4 w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl rotate-[-12deg] group-hover:rotate-0 transition-transform">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
              </div>
              <div className="text-slate-700 leading-relaxed whitespace-pre-wrap font-medium text-lg">
                {response}
              </div>
            </div>

            {sources.length > 0 && (
              <div className="space-y-4 px-2">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Supplementary Learning Materials</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sources.map((source, idx) => source.web && (
                    <a 
                      key={idx} 
                      href={source.web.uri} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-4 p-5 rounded-[1.5rem] border border-slate-100 bg-white hover:border-indigo-500 hover:shadow-lg transition-all group"
                    >
                      <div className="bg-slate-50 p-3 rounded-xl group-hover:bg-indigo-50 transition-colors">
                        <svg className="w-5 h-5 text-slate-400 group-hover:text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      </div>
                      <span className="text-sm font-bold text-slate-600 truncate">{source.web.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : !isLoading && (
          <div className="text-center py-20 opacity-30 select-none">
            <svg className="w-32 h-32 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
            <p className="font-black uppercase tracking-[0.2em] text-sm">Consultation History Empty</p>
          </div>
        )}
      </div>
    </div>
  );
};
