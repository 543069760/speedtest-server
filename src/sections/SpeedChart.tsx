import { motion } from 'framer-motion';
import { Download, Upload } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import {
  XAxis,
  YAxis,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import type { TestPhase, SpeedDataPoint } from '@/types';

interface SpeedChartProps {
  type: 'download' | 'upload';
  phase: TestPhase;
  data: SpeedDataPoint[];
  currentSpeed: number;
  progress: number;
}

export function SpeedChart({ 
  type, 
  phase, 
  data, 
  currentSpeed, 
  progress 
}: SpeedChartProps) {
  const { theme } = useTheme();
  const isDownload = type === 'download';
  const isActive = phase === type;
  const isComplete = phase === 'complete' || (phase === (isDownload ? 'upload' : 'complete') && data.length > 0);
  
  const primaryColor = isDownload ? '#00f0ff' : '#00ff9d';
  const secondaryColor = isDownload ? '#7000ff' : '#00f0ff';
  const Icon = isDownload ? Download : Upload;
  const label = isDownload ? '下载速度' : '上传速度';

  // Format speed for display
  const formatSpeed = (speed: number): string => {
    if (speed >= 1000) {
      return (speed / 1000).toFixed(2);
    }
    return speed.toFixed(1);
  };

  const getSpeedUnit = (speed: number): string => {
    if (speed >= 1000) {
      return 'Gbps';
    }
    return 'Mbps';
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease: [0.165, 0.84, 0.44, 1], delay: isDownload ? 0.3 : 0.4 }}
      className="w-full max-w-2xl mx-auto px-6"
    >
      <div 
        className="rounded-2xl p-6"
        style={{
          background: theme === 'dark'
            ? 'rgba(255, 255, 255, 0.03)'
            : 'rgba(0, 0, 0, 0.03)',
          border: `1px solid ${isActive 
            ? `${primaryColor}40` 
            : theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
          boxShadow: isActive 
            ? `0 0 30px ${primaryColor}20` 
            : 'none',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.div 
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                background: isActive 
                  ? `${primaryColor}20` 
                  : theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                border: `1px solid ${isActive ? `${primaryColor}50` : 'transparent'}`,
              }}
              animate={isActive ? {
                boxShadow: [
                  `0 0 10px ${primaryColor}40`,
                  `0 0 20px ${primaryColor}60`,
                  `0 0 10px ${primaryColor}40`,
                ],
              } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Icon 
                className="w-5 h-5" 
                style={{ color: isActive ? primaryColor : theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }} 
              />
            </motion.div>
            <div>
              <h3 
                className="text-sm font-medium"
                style={{ 
                  color: theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)',
                }}
              >
                {label}
              </h3>
            </div>
          </div>

          {/* Current Speed Display */}
          <div className="text-right">
            <motion.div 
              className="text-3xl md:text-4xl font-bold"
              style={{ 
                fontFamily: 'Rajdhani, sans-serif',
                color: isActive || isComplete ? primaryColor : theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
                textShadow: (isActive || isComplete) && theme === 'dark' 
                  ? `0 0 20px ${primaryColor}` 
                  : 'none',
              }}
              key={currentSpeed}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.1 }}
            >
              {isActive || isComplete ? formatSpeed(currentSpeed) : '--'}
            </motion.div>
            <p 
              className="text-xs"
              style={{ 
                color: theme === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)',
              }}
            >
              {isActive || isComplete ? getSpeedUnit(currentSpeed) : 'Mbps'}
            </p>
          </div>
        </div>

        {/* Chart */}
        <div 
          className="h-48 md:h-64 rounded-xl overflow-hidden"
          style={{
            background: theme === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.5)',
            border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
          }}
        >
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={`gradient-${type}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="time" 
                  hide 
                />
                <YAxis 
                  hide 
                  domain={[0, 'auto']}
                />
                <Area
                  type="monotone"
                  dataKey="speed"
                  stroke={primaryColor}
                  strokeWidth={2}
                  fill={`url(#gradient-${type})`}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <p 
                className="text-sm"
                style={{ 
                  color: theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
                }}
              >
                {isActive ? '测试中...' : '等待测试'}
              </p>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs mb-2">
            <span 
              style={{ 
                color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)',
              }}
            >
              进度
            </span>
            <span 
              style={{ 
                color: isActive ? primaryColor : theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)',
              }}
            >
              {Math.round(progress)}%
            </span>
          </div>
          <div 
            className="h-2 rounded-full overflow-hidden"
            style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{ 
                background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`,
                boxShadow: `0 0 10px ${primaryColor}`,
              }}
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>
    </motion.section>
  );
}
