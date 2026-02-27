import { motion } from 'framer-motion';
import { Wifi, Activity } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import type { TestPhase, PingDataPoint } from '@/types';
import {
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface PingTestProps {
  phase: TestPhase;
  ping: number;
  jitter: number;
  data: PingDataPoint[];
}

function getPingStatus(ping: number): { label: string; color: string } {
  if (ping === 0) return { label: '等待测试', color: '#888888' };
  if (ping < 30) return { label: '极佳', color: '#00ff9d' };
  if (ping < 60) return { label: '优秀', color: '#00f0ff' };
  if (ping < 100) return { label: '良好', color: '#00ccff' };
  if (ping < 150) return { label: '一般', color: '#ffcc00' };
  return { label: '较差', color: '#ff0055' };
}

function getJitterStatus(jitter: number): { label: string; color: string } {
  if (jitter === 0) return { label: '--', color: '#888888' };
  if (jitter < 5) return { label: '极稳', color: '#00ff9d' };
  if (jitter < 15) return { label: '稳定', color: '#00f0ff' };
  if (jitter < 30) return { label: '一般', color: '#ffcc00' };
  return { label: '波动大', color: '#ff0055' };
}

export function PingTest({ phase, ping, jitter, data }: PingTestProps) {
  const { theme } = useTheme();
  const isActive = phase === 'ping';
  const isComplete = ping > 0;
  const pingStatus = getPingStatus(ping);
  const jitterStatus = getJitterStatus(jitter);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className="w-full px-4"
    >
      <div 
        className="rounded-xl p-4"
        style={{
          background: theme === 'dark'
            ? 'rgba(255, 255, 255, 0.02)'
            : 'rgba(0, 0, 0, 0.02)',
          border: `1px solid ${isActive 
            ? 'rgba(0, 240, 255, 0.4)' 
            : theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
          boxShadow: isActive ? '0 0 30px rgba(0, 240, 255, 0.15)' : 'none',
        }}
      >
        <div className="flex items-center gap-4">
          {/* Left: Icon & Title */}
          <div className="flex items-center gap-3 min-w-[120px]">
            <motion.div 
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                background: isActive 
                  ? 'rgba(0, 240, 255, 0.15)' 
                  : theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                border: `1px solid ${isActive ? 'rgba(0, 240, 255, 0.4)' : 'transparent'}`,
              }}
              animate={isActive ? {
                boxShadow: [
                  '0 0 10px rgba(0, 240, 255, 0.3)',
                  '0 0 20px rgba(0, 240, 255, 0.5)',
                  '0 0 10px rgba(0, 240, 255, 0.3)',
                ],
              } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Wifi className="w-5 h-5" style={{ color: isActive ? '#00f0ff' : theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }} />
            </motion.div>
            <div>
              <p className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
                网络延迟
              </p>
              <p className="text-sm font-semibold" style={{ color: theme === 'dark' ? '#ffffff' : '#1a1a1a' }}>
                Ping
              </p>
            </div>
          </div>

          {/* Center: Mini Chart */}
          <div className="flex-1 h-14">
            {data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pingGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="latency"
                    stroke="#00f0ff"
                    strokeWidth={2}
                    fill="url(#pingGradient)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <p className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)' }}>
                  {isActive ? '测试中...' : '等待测试'}
                </p>
              </div>
            )}
          </div>

          {/* Right: Values */}
          <div className="flex items-center gap-6">
            {/* Ping */}
            <div className="text-right min-w-[80px]">
              <motion.div 
                className="text-2xl font-bold"
                style={{ 
                  fontFamily: 'Rajdhani, sans-serif',
                  color: isComplete ? pingStatus.color : theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
                  textShadow: isComplete && theme === 'dark' ? `0 0 15px ${pingStatus.color}` : 'none',
                }}
                key={ping}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
              >
                {isComplete ? Math.round(ping) : '--'}
              </motion.div>
              <div className="flex items-center gap-1 justify-end">
                <span className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }}>ms</span>
                {isComplete && (
                  <span 
                    className="text-[10px] px-1.5 py-0.5 rounded-full"
                    style={{ background: `${pingStatus.color}30`, color: pingStatus.color }}
                  >
                    {pingStatus.label}
                  </span>
                )}
              </div>
            </div>

            {/* Divider */}
            <div className="w-px h-10" style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }} />

            {/* Jitter */}
            <div className="text-right min-w-[80px]">
              <div className="flex items-center gap-1 justify-end mb-0.5">
                <Activity className="w-3 h-3" style={{ color: '#7000ff' }} />
                <span className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>Jitter</span>
              </div>
              <motion.div 
                className="text-xl font-bold"
                style={{ 
                  fontFamily: 'Rajdhani, sans-serif',
                  color: isComplete ? jitterStatus.color : theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
                }}
                key={jitter}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
              >
                {isComplete ? jitter.toFixed(1) : '--'}
              </motion.div>
              {isComplete && (
                <span 
                  className="text-[10px] px-1.5 py-0.5 rounded-full"
                  style={{ background: `${jitterStatus.color}30`, color: jitterStatus.color }}
                >
                  {jitterStatus.label}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
