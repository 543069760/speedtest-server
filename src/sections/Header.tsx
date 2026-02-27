import { motion } from 'framer-motion';
import { Sun, Moon, Zap } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.165, 0.84, 0.44, 1] }}
      className="fixed top-0 left-0 right-0 z-50 h-14"
      style={{
        background: theme === 'dark' 
          ? 'rgba(10, 10, 10, 0.85)' 
          : 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: `1px solid ${theme === 'dark' ? 'rgba(0,240,255,0.1)' : 'rgba(0,240,255,0.2)'}`,
      }}
    >
      <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between">
        {/* Logo */}
        <motion.div 
          className="flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
        >
          <motion.div 
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #00f0ff, #7000ff)',
            }}
            animate={{
              boxShadow: [
                '0 0 10px rgba(0, 240, 255, 0.5)',
                '0 0 20px rgba(0, 240, 255, 0.8)',
                '0 0 10px rgba(0, 240, 255, 0.5)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Zap className="w-4 h-4 text-white" />
          </motion.div>
          <span 
            className="text-lg font-bold"
            style={{
              fontFamily: 'Rajdhani, sans-serif',
              color: theme === 'dark' ? '#ffffff' : '#1a1a1a',
            }}
          >
            SpeedTest
            <span 
              className="ml-1"
              style={{ 
                color: '#00f0ff',
                textShadow: theme === 'dark' ? '0 0 10px #00f0ff' : 'none',
              }}
            >
              Pro
            </span>
          </span>
        </motion.div>

        {/* Theme Toggle */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          className="relative w-9 h-9 rounded-lg flex items-center justify-center overflow-hidden"
          style={{
            background: theme === 'dark' 
              ? 'rgba(0, 240, 255, 0.1)' 
              : 'rgba(0, 240, 255, 0.15)',
            border: `1px solid ${theme === 'dark' ? 'rgba(0, 240, 255, 0.3)' : 'rgba(0, 240, 255, 0.4)'}`,
          }}
        >
          <motion.div
            initial={false}
            animate={{ 
              rotate: theme === 'dark' ? 0 : 180,
              opacity: theme === 'dark' ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <Moon className="w-4 h-4" style={{ color: '#00f0ff' }} />
          </motion.div>
          <motion.div
            initial={false}
            animate={{ 
              rotate: theme === 'dark' ? -180 : 0,
              opacity: theme === 'dark' ? 0 : 1,
            }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <Sun className="w-4 h-4" style={{ color: '#00b8c4' }} />
          </motion.div>
        </motion.button>
      </div>
    </motion.header>
  );
}
