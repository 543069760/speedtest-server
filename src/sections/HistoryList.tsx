import { motion, AnimatePresence } from 'framer-motion';
import { History, Trash2, X, Wifi, Download, Upload, Calendar, FileDown } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { TestResult } from '@/types';

interface HistoryListProps {
  history: TestResult[];
  onDelete: (id: string) => void;
  onClear: () => void;
  onExport: () => void;
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatSpeed(speed: number): string {
  if (speed >= 1000) {
    return `${(speed / 1000).toFixed(2)}G`;
  }
  return `${speed.toFixed(0)}M`;
}

export function HistoryList({ history, onDelete, onClear, onExport }: HistoryListProps) {
  const { theme } = useTheme();

  if (history.length === 0) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full px-4"
      >
        <div 
          className="rounded-xl p-6 text-center"
          style={{
            background: theme === 'dark'
              ? 'rgba(255, 255, 255, 0.02)'
              : 'rgba(0, 0, 0, 0.02)',
            border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
          }}
        >
          <History className="w-8 h-8 mx-auto mb-2" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)' }} />
          <p className="text-sm" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
            暂无测试记录
          </p>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full px-4"
    >
      <div 
        className="rounded-xl overflow-hidden"
        style={{
          background: theme === 'dark'
            ? 'rgba(255, 255, 255, 0.02)'
            : 'rgba(0, 0, 0, 0.02)',
          border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
        }}
      >
        {/* Header */}
        <div 
          className="px-4 py-3 flex items-center justify-between"
          style={{
            background: theme === 'dark'
              ? 'rgba(0, 240, 255, 0.05)'
              : 'rgba(0, 240, 255, 0.08)',
            borderBottom: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
          }}
        >
          <div className="flex items-center gap-2">
            <History className="w-4 h-4" style={{ color: '#00f0ff' }} />
            <h3 
              className="text-sm font-semibold"
              style={{ 
                fontFamily: 'Rajdhani, sans-serif',
                color: theme === 'dark' ? '#ffffff' : '#1a1a1a',
              }}
            >
              测试历史
            </h3>
            <span 
              className="text-[10px] px-1.5 py-0.5 rounded-full"
              style={{
                background: theme === 'dark' ? 'rgba(0, 240, 255, 0.15)' : 'rgba(0, 240, 255, 0.2)',
                color: '#00f0ff',
              }}
            >
              {history.length}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onExport}
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[#00f0ff20] transition-colors"
              title="导出CSV"
            >
              <FileDown className="w-3.5 h-3.5" style={{ color: '#00f0ff' }} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClear}
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-400/20 transition-colors"
              title="清空"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" />
            </motion.button>
          </div>
        </div>

        {/* List */}
        <ScrollArea className="h-48">
          <div className="p-2 space-y-1">
            <AnimatePresence mode="popLayout">
              {history.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={{ scale: 1.005 }}
                  className="rounded-lg p-2.5 flex items-center justify-between"
                  style={{
                    background: theme === 'dark'
                      ? 'rgba(255, 255, 255, 0.03)'
                      : 'rgba(255, 255, 255, 0.6)',
                    border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
                  }}
                >
                  {/* Left: Date & Size */}
                  <div className="flex items-center gap-3 min-w-[100px]">
                    <div 
                      className="flex items-center gap-1 text-xs"
                      style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}
                    >
                      <Calendar className="w-3 h-3" />
                      {formatDate(item.timestamp)}
                    </div>
                    <span 
                      className="text-[10px] px-1.5 py-0.5 rounded"
                      style={{
                        background: theme === 'dark' ? 'rgba(112, 0, 255, 0.15)' : 'rgba(112, 0, 255, 0.1)',
                        color: '#7000ff',
                      }}
                    >
                      {item.testSize}MB
                    </span>
                  </div>

                  {/* Right: Results */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Wifi className="w-3 h-3" style={{ color: '#00f0ff' }} />
                      <span className="text-xs font-medium" style={{ color: theme === 'dark' ? '#ffffff' : '#1a1a1a' }}>
                        {Math.round(item.ping)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Download className="w-3 h-3" style={{ color: '#00ff9d' }} />
                      <span className="text-xs font-medium" style={{ color: theme === 'dark' ? '#ffffff' : '#1a1a1a' }}>
                        {formatSpeed(item.downloadSpeed)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Upload className="w-3 h-3" style={{ color: '#7000ff' }} />
                      <span className="text-xs font-medium" style={{ color: theme === 'dark' ? '#ffffff' : '#1a1a1a' }}>
                        {formatSpeed(item.uploadSpeed)}
                      </span>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => onDelete(item.id)}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-red-400/20 transition-colors"
                    >
                      <X className="w-3 h-3 text-red-400" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </div>
    </motion.section>
  );
}
