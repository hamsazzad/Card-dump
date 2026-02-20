/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, 
  Terminal as TerminalIcon, 
  Trash2, 
  Download, 
  Play, 
  ChevronLeft,
  ShieldCheck,
  Cpu,
  User
} from 'lucide-react';

type CardType = 'VISA' | 'MASTERCARD' | 'UNIONPAY' | null;

interface ParsedCard {
  id: string;
  name: string;
  number: string;
  mm: string;
  yy: string;
  cvv: string;
}

const FIRST_NAMES = [
  'James', 'John', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Charles',
  'Christopher', 'Daniel', 'Matthew', 'Anthony', 'Mark', 'Donald', 'Steven', 'Paul', 'Andrew', 'Joshua',
  'Kenneth', 'Kevin', 'Brian', 'George', 'Edward', 'Ronald', 'Timothy', 'Jason', 'Jeffrey', 'Ryan',
  'Jacob', 'Gary', 'Nicholas', 'Eric', 'Jonathan', 'Stephen', 'Larry', 'Justin', 'Scott', 'Brandon',
  'Benjamin', 'Samuel', 'Gregory', 'Alexander', 'Frank', 'Patrick', 'Raymond', 'Jack', 'Dennis', 'Jerry',
  'Olivia', 'Emma', 'Amelia', 'Sophia', 'Charlotte', 'Isabella', 'Ava', 'Mia', 'Evelyn', 'Luna'
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'
];

const generateName = (index: number) => {
  const f = FIRST_NAMES[(index * 7) % FIRST_NAMES.length];
  const l = LAST_NAMES[(index * 13) % LAST_NAMES.length];
  return `${f} ${l}`;
};

export default function App() {
  const [selectedType, setSelectedType] = useState<CardType>(null);
  const [inputText, setInputText] = useState('');
  const [parsedCards, setParsedCards] = useState<ParsedCard[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleParse = () => {
    if (!inputText.trim()) return;
    setIsParsing(true);
    
    // Simulate a bit of terminal delay for "cinematic" effect
    setTimeout(() => {
      const lines = inputText.split('\n');
      const newCards: ParsedCard[] = [];
      
      lines.forEach((line, index) => {
        // Card Number: 13-16 digits
        const cardNumber = line.match(/\d{13,16}/)?.[0];
        if (!cardNumber) return;
        
        // Expiry: MM|YYYY, MM/YYYY, MM|YY, MM/YY
        const expiryMatch = line.match(/(0[1-9]|1[0-2])[|\/](\d{2,4})/);
        if (!expiryMatch) return;
        
        const mm = expiryMatch[1];
        let yy = expiryMatch[2];
        if (yy.length === 4) yy = yy.substring(2);
        
        // CVV: 3 or 4 digits after expiry
        const afterExpiry = line.substring(line.indexOf(expiryMatch[0]) + expiryMatch[0].length);
        const cvvMatch = afterExpiry.match(/\d{3,4}/);
        if (!cvvMatch) return;
        
        newCards.push({
          id: Math.random().toString(36).substr(2, 9),
          name: generateName(parsedCards.length + newCards.length + index),
          number: cardNumber,
          mm,
          yy,
          cvv: cvvMatch[0]
        });
      });
      
      setParsedCards(prev => [...prev, ...newCards]);
      setIsParsing(false);
      setInputText('');
      
      // Scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, 600);
  };

  const handleExport = () => {
    if (parsedCards.length === 0) return;
    
    let content = "";
    parsedCards.forEach((card, idx) => {
      content += `${selectedType}\n`;
      content += `Name: ${card.name}\n`;
      content += `Number: ${card.number.replace(/(\d{4})/g, '$1 ').trim()}\n`;
      content += `Expiry: ${card.mm}/${card.yy}\n`;
      content += `CVV: ${card.cvv}\n\n`;
    });
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedType}_EXPORT_${new Date().getTime()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setParsedCards([]);
    setInputText('');
  };

  return (
    <div className="min-h-screen p-4 md:p-8 relative overflow-hidden">
      <div className="scanline pointer-events-none" />
      
      <AnimatePresence mode="wait">
        {!selectedType ? (
          <motion.div 
            key="selection"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-4xl mx-auto mt-20 text-center"
          >
            <div className="mb-12">
              <h1 className="text-4xl md:text-6xl font-bold terminal-glow text-green-500 mb-4 tracking-tighter">
                CARD DUMP PARSER
              </h1>
              <p className="text-green-800 font-mono uppercase tracking-widest text-sm">
                System v2.4.0 // Select Protocol to Initialize
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(['VISA', 'MASTERCARD', 'UNIONPAY'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className="group relative flex flex-col items-center justify-center p-12 terminal-border bg-black/50 hover:bg-green-500/10 transition-all duration-300 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <CreditCard className="w-16 h-16 mb-6 text-green-500/40 group-hover:text-green-500 transition-colors" />
                  <span className="text-2xl font-bold tracking-tighter group-hover:scale-110 transition-transform">
                    {type}
                  </span>
                  <div className="mt-4 text-[10px] text-green-900 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                    [ CLICK TO SELECT ]
                  </div>
                </button>
              ))}
            </div>
            
            <div className="mt-20 flex justify-center gap-8 opacity-20">
              <ShieldCheck className="w-6 h-6" />
              <Cpu className="w-6 h-6" />
              <TerminalIcon className="w-6 h-6" />
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="terminal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-6xl mx-auto"
          >
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-green-500/20 pb-4">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSelectedType(null)}
                  className="p-2 hover:bg-green-500/10 rounded-full transition-colors text-green-500"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <div>
                  <h2 className="text-2xl font-bold tracking-tighter flex items-center gap-2">
                    <TerminalIcon className="w-5 h-5 text-green-500" />
                    {selectedType} WORKSPACE
                  </h2>
                  <p className="text-[10px] text-green-800 font-mono">
                    STATUS: ACTIVE // ENCRYPTION: AES-256
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 bg-green-500/10 border border-green-500/30 rounded text-xs text-green-500 font-mono">
                  DETECTED: {parsedCards.length}
                </div>
                <button 
                  onClick={clearAll}
                  className="p-2 text-red-900 hover:text-red-500 transition-colors"
                  title="Clear All"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Area */}
              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute top-3 left-4 text-[10px] text-green-900 font-mono pointer-events-none">
                    PASTE RAW DUMP HERE
                  </div>
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Live | 4266843157701883|06|2031|244 | [BIN: US]..."
                    className="w-full h-[400px] bg-black/60 border border-green-500/20 rounded-lg p-8 pt-10 font-mono text-sm text-green-400 focus:outline-none focus:border-green-500/50 transition-all resize-none placeholder:text-green-900"
                  />
                </div>
                
                <button
                  onClick={handleParse}
                  disabled={isParsing || !inputText.trim()}
                  className="w-full btn-terminal flex items-center justify-center gap-3 py-4 font-bold text-lg disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {isParsing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                      PARSING DATA...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" />
                      EXECUTE PARSER
                    </>
                  )}
                </button>
              </div>

              {/* Preview Area */}
              <div className="flex flex-col h-[400px] lg:h-auto">
                <div className="flex-1 overflow-y-auto terminal-border bg-black/40 rounded-lg p-4 space-y-3 custom-scrollbar">
                  {parsedCards.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-green-900 opacity-30">
                      <Cpu className="w-12 h-12 mb-4 animate-pulse" />
                      <p className="font-mono text-sm">NO DATA DETECTED</p>
                    </div>
                  ) : (
                    parsedCards.map((card, idx) => (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={card.id}
                        className="p-4 border border-green-500/10 bg-black/40 hover:border-green-500/30 transition-colors group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2 text-green-500">
                            <User className="w-3 h-3" />
                            <span className="text-xs font-bold uppercase tracking-wider">{card.name}</span>
                          </div>
                          <span className="text-[10px] text-green-900 font-mono">#{idx + 1}</span>
                        </div>
                        <div className="font-mono text-sm space-y-1">
                          <div className="flex justify-between">
                            <span className="text-green-900">NUMBER:</span>
                            <span className="text-green-300">{card.number.replace(/(\d{4})/g, '$1 ').trim()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-green-900">EXPIRY:</span>
                            <span className="text-green-300">{card.mm}/{card.yy}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-green-900">CVV:</span>
                            <span className="text-green-300">{card.cvv}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                  <div ref={resultsRef} />
                </div>

                <div className="mt-4">
                  <button
                    onClick={handleExport}
                    disabled={parsedCards.length === 0}
                    className="w-full btn-terminal flex items-center justify-center gap-3 py-4 font-bold text-lg disabled:opacity-30 disabled:cursor-not-allowed border-blue-500/30 text-blue-500 hover:bg-blue-500/10 hover:border-blue-500"
                  >
                    <Download className="w-5 h-5" />
                    EXPORT TO TXT
                  </button>
                </div>
              </div>
            </div>
            
            {/* Footer Stats */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'CPU LOAD', value: '4%' },
                { label: 'MEMORY', value: '128MB' },
                { label: 'NETWORK', value: 'OFFLINE' },
                { label: 'UPTIME', value: '00:04:12' }
              ].map(stat => (
                <div key={stat.label} className="p-3 border border-green-500/5 bg-black/20">
                  <div className="text-[8px] text-green-900 font-mono uppercase">{stat.label}</div>
                  <div className="text-xs text-green-700 font-mono">{stat.value}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background elements */}
      <div className="fixed inset-0 pointer-events-none z-[-1]">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,65,0.05),transparent_70%)]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-500/5 blur-[100px] rounded-full" />
      </div>
    </div>
  );
}
