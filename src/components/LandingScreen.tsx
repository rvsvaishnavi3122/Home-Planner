/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Home, ArrowRight, Sparkles } from 'lucide-react';

interface Props {
  onStart: () => void;
}

export default function LandingScreen({ onStart }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] text-center space-y-12">
      <motion.div
        initial={{ rotate: -10, scale: 0.9 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ 
          type: "spring", 
          stiffness: 100, 
          damping: 10,
          repeat: Infinity,
          repeatType: "reverse",
          duration: 3
        }}
        className="w-24 h-24 bg-sage/20 rounded-3xl flex items-center justify-center text-olive relative"
      >
        <Home size={48} strokeWidth={1.5} />
        <div className="absolute -top-1 -right-1 text-terracotta">
          <Sparkles size={24} fill="currentColor" />
        </div>
      </motion.div>

      <div className="space-y-4">
        <motion.h1 
          className="text-4xl font-serif font-medium leading-tight text-ink"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Let’s build your <br />
          <span className="serif-italic text-olive">perfect home 🌿</span>
        </motion.h1>
        
        <motion.p 
          className="text-ink/60 text-lg max-w-[280px] mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          A calm, guided space to plan your move and set up your new life.
        </motion.p>
      </div>

      <motion.button
        onClick={onStart}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="group relative flex items-center gap-3 bg-olive text-white px-10 py-5 rounded-3xl font-medium text-lg shadow-xl shadow-olive/20 overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        Get Started
        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
      </motion.button>

      <motion.div 
        className="pt-12 flex gap-8 grayscale opacity-40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ delay: 0.6 }}
      >
        <span className="text-xs uppercase tracking-widest font-semibold">Peaceful</span>
        <span className="text-xs uppercase tracking-widest font-semibold">Guided</span>
        <span className="text-xs uppercase tracking-widest font-semibold">Smart</span>
      </motion.div>
    </div>
  );
}
