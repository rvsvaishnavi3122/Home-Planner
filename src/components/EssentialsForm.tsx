/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { Home, UserPlus, Building2, IndianRupee, Loader2, Sparkles, Wand2, MapPin } from 'lucide-react';
import { AccommodationType, HomeItem, UserPreferences } from '../types';
import { generateEssentials } from '../lib/gemini';

interface Props {
  preferences: UserPreferences;
  onComplete: (prefs: UserPreferences, items: HomeItem[]) => void;
}

const ACCOMMODATIONS: { type: AccommodationType; label: string; icon: any; desc: string }[] = [
  { type: 'PG', label: 'PG / Co-living', icon: Building2, desc: 'Single or shared room with meals' },
  { type: 'Shared', label: 'Shared Flat', icon: UserPlus, desc: 'Shared living space with roommates' },
  { type: 'Flat', label: 'Private Flat', icon: Home, desc: 'Your own apartment' },
];

export default function EssentialsForm({ preferences, onComplete }: Props) {
  const [prefs, setPrefs] = useState<UserPreferences>(preferences);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prefs.accommodationType) return;
    
    setIsGenerating(true);
    try {
      const items = await generateEssentials(
        prefs.accommodationType, 
        prefs.budget, 
        prefs.targetCity,
        prefs.assistantPersona
      );
      onComplete(prefs, items);
    } catch (error) {
      console.error(error);
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-10 pb-12">
      <div className="space-y-4">
        <h2 className="text-3xl font-serif font-medium text-ink">Essentials Setup 🌿</h2>
        <p className="text-ink/60 text-lg">Help us understand your setup so we can generate your smart checklist.</p>
      </div>

      <div className="space-y-6">
        <label className="text-sm font-semibold uppercase tracking-wider text-ink/40 block ml-2">Which city are you moving to?</label>
        <div className="relative group">
          <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-olive font-semibold" size={20} />
          <input
            type="text"
            value={prefs.targetCity || ''}
            onChange={(e) => setPrefs(p => ({ ...p, targetCity: e.target.value }))}
            className="w-full bg-white/60 backdrop-blur-[10px] border-2 border-white/40 rounded-3xl py-5 pl-12 pr-6 text-xl font-serif font-medium focus:outline-none focus:border-olive shadow-sm transition-all text-ink focus:shadow-md"
            placeholder="e.g. Pune, Bangalore, Mumbai..."
          />
        </div>
        {prefs.targetCity && prefs.targetCity.length > 2 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/40 backdrop-blur-md rounded-3xl p-6 border-2 border-white/60 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-olive/10 flex items-center justify-center text-olive">
                <Building2 size={20} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-ink uppercase tracking-tight">Property Finder</p>
                <p className="text-xs text-ink/50 leading-tight">Find {prefs.accommodationType || 'PG/Flats'} in {prefs.targetCity}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { name: 'Housing', url: `https://housing.com/in/rent/search?q=${prefs.targetCity}` },
                { name: 'NoBroker', url: `https://www.nobroker.in/property/rent/${prefs.targetCity}/` },
                { name: 'MagicBricks', url: `https://www.magicbricks.com/property-for-rent-in-${prefs.targetCity.toLowerCase()}` }
              ].map(platform => (
                <a
                  key={platform.name}
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-white rounded-xl text-xs font-bold text-olive border border-olive/10 hover:border-olive/30 shadow-sm transition-all"
                >
                  {platform.name}
                </a>
              ))}
              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(`${prefs.accommodationType || 'PG/Flat'} for rent in ${prefs.targetCity}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-olive text-white rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all border border-olive/20"
              >
                Google Search
              </a>
            </div>
          </motion.div>
        )}
      </div>

      <div className="space-y-6">
        <label className="text-sm font-semibold uppercase tracking-wider text-ink/40 block ml-2">What is your Target Budget? (₹)</label>
        <div className="relative group">
          <IndianRupee className="absolute left-5 top-1/2 -translate-y-1/2 text-olive font-semibold" size={20} />
          <input
            type="number"
            value={prefs.budget || ''}
            onChange={(e) => setPrefs(p => ({ ...p, budget: parseInt(e.target.value) || 0 }))}
            className="w-full bg-white/60 backdrop-blur-[10px] border-2 border-white/40 rounded-3xl py-5 pl-12 pr-6 text-xl font-serif font-medium focus:outline-none focus:border-olive shadow-sm transition-all text-ink focus:shadow-md"
            placeholder="e.g. 50000"
          />
        </div>
      </div>

      <div className="space-y-6">
        <label className="text-sm font-semibold uppercase tracking-wider text-ink/40 block ml-2">Accommodation Type</label>
        <div className="grid grid-cols-1 gap-4">
          {ACCOMMODATIONS.map((item) => (
            <button
              key={item.type}
              onClick={() => setPrefs(p => ({ ...p, accommodationType: item.type }))}
              className={`flex items-center gap-5 p-5 rounded-3xl transition-all border-2 text-left group ${
                prefs.accommodationType === item.type 
                ? 'bg-sage/20 border-olive shadow-md' 
                : 'bg-white border-white/40 hover:border-sage shadow-sm'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm ${
                prefs.accommodationType === item.type ? 'bg-olive text-white' : 'bg-beige text-ink/40 group-hover:bg-sage/20 group-hover:text-olive'
              }`}>
                <item.icon size={24} />
              </div>
              <div className="flex-1">
                <p className={`font-semibold text-lg ${prefs.accommodationType === item.type ? 'text-olive' : 'text-ink'}`}>{item.label}</p>
                <p className="text-sm text-ink/40">{item.desc}</p>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                prefs.accommodationType === item.type ? 'border-olive bg-olive' : 'border-ink/10'
              }`}>
                {prefs.accommodationType === item.type && <div className="w-2 h-2 bg-white rounded-full" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      <motion.button
        onClick={handleGenerate}
        disabled={!prefs.accommodationType || isGenerating}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full bg-olive text-white p-6 rounded-3xl font-semibold text-xl shadow-xl shadow-olive/20 flex items-center justify-center gap-3 disabled:opacity-50 transition-all border-none outline-none ring-offset-2 focus:ring-2 focus:ring-olive"
      >
        {isGenerating ? (
          <>
            <Loader2 className="animate-spin" /> Generating...
          </>
        ) : (
          <>
             Generate Checklist <Wand2 size={24} />
          </>
        )}
      </motion.button>
      
      {isGenerating && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="flex flex-col items-center gap-2 pt-4"
        >
          <div className="flex gap-1">
            <Sparkles className="text-sage animate-pulse" size={18} />
            <p className="text-sm text-sage-dark font-medium italic">Consulting AI for essentials...</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
