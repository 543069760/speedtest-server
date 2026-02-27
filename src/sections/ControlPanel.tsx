import { motion } from 'framer-motion';
import { Play, RotateCcw, Settings, Cpu } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { TestPhase } from '@/types';

interface ControlPanelProps {
  testSize: number;
  threadCount: number;
  unit: 'mbps' | 'mbs';
  onTestSizeChange: (size: number) => void;
  onThreadCountChange: (count: number) => void;
  onUnitChange: (unit: 'mbps' | 'mbs') => void;
  phase: TestPhase;
  onStart: () => void;
  onReset: () => void;
}

const TEST_SIZES = [
  { value: 10, label: '10 MB' },
  { value: 50, label: '50 MB' },
  { value: 100, label: '100 MB' },
  { value: 500, label: '500 MB' },
];

const THREAD_OPTIONS = [
  { value: 1, label: '1 线程' },
  { value: 2, label: '2 线程' },
  { value: 4, label: '4 线程' },
  { value: 8, label: '8 线程' },
];

export function ControlPanel({ 
  testSize, 
  threadCount,
  unit,
  onTestSizeChange, 
  onThreadCountChange,
  onUnitChange,
  phase, 
  onStart, 
  onReset 
}: ControlPanelProps) {
  const { theme } = useTheme();
  const isRunning = phase !== 'idle' && phase !== 'complete';
  const isComplete = phase === 'complete';

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.165, 0.84, 0.44, 1] }}
      className="w-full px-4"
    >
      <div 
        className="rounded-xl p-4"
        style={{
          background: theme === 'dark'
            ? 'rgba(0, 240, 255, 0.03)'
            : 'rgba(0, 240, 255, 0.06)',
          border: `1px solid ${theme === 'dark' ? 'rgba(0, 240, 255, 0.15)' : 'rgba(0, 240, 255, 0.25)'}`,
        }}
      >
        {/* Settings Row */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Test Size */}
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4" style={{ color: '#00f0ff' }} />
            <Select
              value={testSize.toString()}
              onValueChange={(value) => onTestSizeChange(Number(value))}
              disabled={isRunning}
            >
              <SelectTrigger 
                className="w-24 h-9 text-sm rounded-lg"
                style={{
                  background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                  border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'}`,
                  color: theme === 'dark' ? '#ffffff' : '#1a1a1a',
                }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent 
                className="rounded-lg"
                style={{
                  background: theme === 'dark' ? '#1a1a1a' : '#ffffff',
                  border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'}`,
                }}
              >
                {TEST_SIZES.map((size) => (
                  <SelectItem key={size.value} value={size.value.toString()} className="text-sm">
                    {size.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Thread Count */}
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4" style={{ color: '#7000ff' }} />
            <Select
              value={threadCount.toString()}
              onValueChange={(value) => onThreadCountChange(Number(value))}
              disabled={isRunning}
            >
              <SelectTrigger 
                className="w-24 h-9 text-sm rounded-lg"
                style={{
                  background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                  border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'}`,
                  color: theme === 'dark' ? '#ffffff' : '#1a1a1a',
                }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent 
                className="rounded-lg"
                style={{
                  background: theme === 'dark' ? '#1a1a1a' : '#ffffff',
                  border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'}`,
                }}
              >
                {THREAD_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value.toString()} className="text-sm">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Unit Toggle */}
          <div 
            className="flex items-center rounded-lg p-0.5"
            style={{
              background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
              border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'}`,
            }}
          >
            <button
              onClick={() => onUnitChange('mbps')}
              className="px-3 py-1.5 text-xs font-medium rounded-md transition-all"
              style={{
                background: unit === 'mbps' 
                  ? 'linear-gradient(135deg, #00f0ff, #7000ff)' 
                  : 'transparent',
                color: unit === 'mbps' ? '#0a0a0a' : theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)',
              }}
            >
              Mbps
            </button>
            <button
              onClick={() => onUnitChange('mbs')}
              className="px-3 py-1.5 text-xs font-medium rounded-md transition-all"
              style={{
                background: unit === 'mbs' 
                  ? 'linear-gradient(135deg, #00f0ff, #7000ff)' 
                  : 'transparent',
                color: unit === 'mbs' ? '#0a0a0a' : theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)',
              }}
            >
              MB/s
            </button>
          </div>

          <div className="flex-1" />

          {/* Control Buttons */}
          {!isComplete ? (
            <motion.div whileHover={{ scale: isRunning ? 1 : 1.02 }} whileTap={{ scale: isRunning ? 1 : 0.98 }}>
              <Button
                onClick={onStart}
                disabled={isRunning}
                className="h-9 px-5 rounded-lg text-sm font-semibold"
                style={{
                  background: isRunning 
                    ? 'rgba(255,255,255,0.1)' 
                    : 'linear-gradient(135deg, #00f0ff, #7000ff)',
                  color: isRunning ? theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' : '#0a0a0a',
                  boxShadow: isRunning 
                    ? 'none' 
                    : '0 0 20px rgba(0, 240, 255, 0.4)',
                }}
              >
                {isRunning ? (
                  <span className="flex items-center gap-1.5">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Settings className="w-4 h-4" />
                    </motion.div>
                    测试中
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <Play className="w-4 h-4" />
                    开始
                  </span>
                )}
              </Button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                onClick={onReset}
                className="h-9 px-5 rounded-lg text-sm font-semibold"
                style={{
                  background: 'linear-gradient(135deg, #00ff9d, #00f0ff)',
                  color: '#0a0a0a',
                  boxShadow: '0 0 20px rgba(0, 255, 157, 0.4)',
                }}
              >
                <RotateCcw className="w-4 h-4 mr-1.5" />
                重测
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
