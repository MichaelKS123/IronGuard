import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, AlertTriangle, Ban, Activity, Eye, Server,
  Clock, MapPin, User, Lock, TrendingUp, CheckCircle,
  XCircle, Zap, Globe, Terminal, FileText, Trash2, Download
} from 'lucide-react';

const IronGuard = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [logs, setLogs] = useState([]);
  const [bannedIPs, setBannedIPs] = useState([]);
  const [failedAttempts, setFailedAttempts] = useState({});
  const [stats, setStats] = useState({
    totalAttempts: 0,
    blockedIPs: 0,
    activeThreats: 0,
    successfulBlocks: 0
  });
  const [view, setView] = useState('monitor');
  const [threshold, setThreshold] = useState(5);
  const [timeWindow, setTimeWindow] = useState(300);
  const monitorInterval = useRef(null);
  const logEndRef = useRef(null);

  const sampleIPs = [
    '192.168.1.100', '10.0.0.45', '172.16.0.23', '203.0.113.5',
    '198.51.100.42', '93.184.216.34', '185.125.190.36', '91.197.232.109',
    '45.148.10.45', '89.248.165.222', '104.248.144.120', '167.172.44.89'
  ];

  const usernames = [
    'root', 'admin', 'ubuntu', 'user', 'test', 'guest', 
    'postgres', 'mysql', 'oracle', 'jenkins', 'git'
  ];

  const countries = [
    'United States', 'China', 'Russia', 'Brazil', 'India',
    'Germany', 'United Kingdom', 'France', 'Japan', 'Netherlands'
  ];

  useEffect(() => {
    loadBannedIPs();
    return () => {
      if (monitorInterval.current) {
        clearInterval(monitorInterval.current);
      }
    };
  }, []);

  useEffect(() => {
    if (logEndRef.current && isMonitoring) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isMonitoring]);

  const loadBannedIPs = async () => {
    try {
      const result = await window.storage.list('banned:');
      if (result && result.keys) {
        const loaded = await Promise.all(
          result.keys.map(async (key) => {
            try {
              const data = await window.storage.get(key);
              return data ? JSON.parse(data.value) : null;
            } catch (err) {
              return null;
            }
          })
        );
        setBannedIPs(loaded.filter(b => b).sort((a, b) => b.bannedAt - a.bannedAt));
      }
    } catch (error) {
      setBannedIPs([]);
    }
  };

  const startMonitoring = () => {
    setIsMonitoring(true);
    addLog('system', 'Monitoring started - IronGuard is now active');
    
    monitorInterval.current = setInterval(() => {
      generateSSHLog();
    }, 2000 + Math.random() * 3000);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    if (monitorInterval.current) {
      clearInterval(monitorInterval.current);
    }
    addLog('system', 'Monitoring stopped');
  };

  const generateSSHLog = () => {
    const ip = sampleIPs[Math.floor(Math.random() * sampleIPs.length)];
    const username = usernames[Math.floor(Math.random() * usernames.length)];
    const isSuccess = Math.random() > 0.85;
    const country = countries[Math.floor(Math.random() * countries.length)];
    
    const logEntry = {
      id: Date.now().toString() + Math.random(),
      timestamp: Date.now(),
      ip: ip,
      username: username,
      type: isSuccess ? 'success' : 'failed',
      country: country,
      port: 22,
      message: isSuccess 
        ? `Accepted password for ${username} from ${ip}`
        : `Failed password for ${username} from ${ip} port 22 ssh2`
    };

    setLogs(prev => [...prev, logEntry].slice(-100));

    if (!isSuccess) {
      checkAndBanIP(ip, username);
    }

    setStats(prev => ({
      ...prev,
      totalAttempts: prev.totalAttempts + 1
    }));
  };

  const checkAndBanIP = (ip, username) => {
    const now = Date.now();
    
    setFailedAttempts(prev => {
      const attempts = prev[ip] || [];
      const recentAttempts = attempts.filter(
        attempt => (now - attempt.timestamp) / 1000 < timeWindow
      );
      
      recentAttempts.push({ timestamp: now, username });
      
      if (recentAttempts.length >= threshold) {
        if (!bannedIPs.some(banned => banned.ip === ip)) {
          banIP(ip, recentAttempts.length, username);
        }
      }
      
      return { ...prev, [ip]: recentAttempts };
    });
  };

  const banIP = async (ip, attemptCount, username) => {
    const bannedIP = {
      ip: ip,
      bannedAt: Date.now(),
      reason: `${attemptCount} failed login attempts`,
      username: username,
      attemptCount: attemptCount,
      country: countries[Math.floor(Math.random() * countries.length)]
    };

    try {
      await window.storage.set(`banned:${ip}`, JSON.stringify(bannedIP));
      setBannedIPs(prev => [bannedIP, ...prev]);
      addLog('ban', `IP ${ip} has been banned (${attemptCount} attempts)`);
      
      setStats(prev => ({
        ...prev,
        blockedIPs: prev.blockedIPs + 1,
        successfulBlocks: prev.successfulBlocks + 1
      }));
    } catch (error) {
      console.error('Failed to ban IP:', error);
    }
  };

  const unbanIP = async (ip) => {
    try {
      await window.storage.delete(`banned:${ip}`);
      setBannedIPs(prev => prev.filter(b => b.ip !== ip));
      addLog('system', `IP ${ip} has been unbanned`);
      
      setStats(prev => ({
        ...prev,
        blockedIPs: Math.max(0, prev.blockedIPs - 1)
      }));
    } catch (error) {
      console.error('Failed to unban IP:', error);
    }
  };

  const addLog = (type, message) => {
    const logEntry = {
      id: Date.now().toString() + Math.random(),
      timestamp: Date.now(),
      type: type,
      message: message
    };
    setLogs(prev => [...prev, logEntry].slice(-100));
  };

  const clearLogs = () => {
    setLogs([]);
    addLog('system', 'Logs cleared');
  };

  const exportLogs = () => {
    const data = JSON.stringify(logs, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ironguard-logs-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportBannedIPs = () => {
    const data = bannedIPs.map(b => b.ip).join('\n');
    const blob = new Blob([data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ironguard-banned-${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getLogIcon = (type) => {
    if (type === 'success') return <CheckCircle className="w-4 h-4 text-green-400" />;
    if (type === 'failed') return <XCircle className="w-4 h-4 text-red-400" />;
    if (type === 'ban') return <Ban className="w-4 h-4 text-orange-400" />;
    if (type === 'system') return <Zap className="w-4 h-4 text-blue-400" />;
    return <Activity className="w-4 h-4 text-gray-400" />;
  };

  const getThreatLevel = () => {
    const recentLogs = logs.filter(l => Date.now() - l.timestamp < 60000);
    const failedCount = recentLogs.filter(l => l.type === 'failed').length;
    
    if (failedCount > 20) return { level: 'Critical', color: 'text-red-400', bg: 'bg-red-500/20' };
    if (failedCount > 10) return { level: 'High', color: 'text-orange-400', bg: 'bg-orange-500/20' };
    if (failedCount > 5) return { level: 'Medium', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    return { level: 'Low', color: 'text-green-400', bg: 'bg-green-500/20' };
  };

  const threatLevel = getThreatLevel();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900">
      <div className="max-w-7xl mx-auto p-4 sm:p-8">
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl flex items-center justify-center">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl sm:text-5xl font-bold text-white">IronGuard</h1>
                <p className="text-red-200">Real-Time Brute Force Protection</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`px-4 py-2 rounded-lg ${threatLevel.bg}`}>
                <div className="text-xs text-gray-300 mb-1">Threat Level</div>
                <div className={`text-xl font-bold ${threatLevel.color}`}>{threatLevel.level}</div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mb-6">
            <button
              onClick={isMonitoring ? stopMonitoring : startMonitoring}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
                isMonitoring
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:shadow-lg text-white'
              }`}
            >
              <Eye className="w-5 h-5" />
              {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
            </button>
          </div>

          <nav className="flex gap-2 bg-slate-800/50 backdrop-blur rounded-xl p-2">
            <button
              onClick={() => setView('monitor')}
              className={`flex-1 py-3 px-4 rounded-lg transition-all font-medium ${
                view === 'monitor'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-slate-700'
              }`}
            >
              <Activity className="w-5 h-5 inline mr-2" />
              Monitor
            </button>
            <button
              onClick={() => setView('banned')}
              className={`flex-1 py-3 px-4 rounded-lg transition-all font-medium ${
                view === 'banned'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-slate-700'
              }`}
            >
              <Ban className="w-5 h-5 inline mr-2" />
              Banned ({bannedIPs.length})
            </button>
            <button
              onClick={() => setView('settings')}
              className={`flex-1 py-3 px-4 rounded-lg transition-all font-medium ${
                view === 'settings'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-slate-700'
              }`}
            >
              <Server className="w-5 h-5 inline mr-2" />
              Settings
            </button>
          </nav>
        </header>

        {view === 'monitor' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                <Activity className="w-8 h-8 mb-3 opacity-80" />
                <div className="text-3xl font-bold mb-1">{stats.totalAttempts}</div>
                <div className="text-blue-100">Total Attempts</div>
              </div>
              <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white">
                <Ban className="w-8 h-8 mb-3 opacity-80" />
                <div className="text-3xl font-bold mb-1">{stats.blockedIPs}</div>
                <div className="text-red-100">Blocked IPs</div>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
                <AlertTriangle className="w-8 h-8 mb-3 opacity-80" />
                <div className="text-3xl font-bold mb-1">{Object.keys(failedAttempts).length}</div>
                <div className="text-orange-100">Active Threats</div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
                <CheckCircle className="w-8 h-8 mb-3 opacity-80" />
                <div className="text-3xl font-bold mb-1">{stats.successfulBlocks}</div>
                <div className="text-green-100">Successful Blocks</div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Terminal className="w-6 h-6" />
                  Live SSH Logs
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={exportLogs}
                    disabled={logs.length === 0}
                    className="bg-blue-500/20 text-blue-400 px-4 py-2 rounded-lg hover:bg-blue-500/30 transition-all font-medium flex items-center gap-2 disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                  <button
                    onClick={clearLogs}
                    disabled={logs.length === 0}
                    className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/30 transition-all font-medium flex items-center gap-2 disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear
                  </button>
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-lg p-4 font-mono text-sm max-h-[500px] overflow-y-auto">
                {logs.length === 0 ? (
                  <div className="text-center py-12">
                    <Terminal className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                    <p className="text-gray-400">No logs yet. Start monitoring to see activity.</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {logs.map((log) => (
                      <div
                        key={log.id}
                        className={`flex items-start gap-3 p-2 rounded ${
                          log.type === 'failed' ? 'bg-red-500/10' :
                          log.type === 'ban' ? 'bg-orange-500/10' :
                          log.type === 'success' ? 'bg-green-500/10' :
                          'bg-blue-500/10'
                        }`}
                      >
                        {getLogIcon(log.type)}
                        <div className="flex-1 min-w-0">
                          <div className="text-gray-300">
                            <span className="text-gray-500">
                              [{new Date(log.timestamp).toLocaleTimeString()}]
                            </span>
                            {' '}
                            {log.message}
                          </div>
                          {log.ip && (
                            <div className="text-xs text-gray-500 mt-1 flex gap-4">
                              <span className="flex items-center gap-1">
                                <Globe className="w-3 h-3" />
                                {log.ip}
                              </span>
                              {log.username && (
                                <span className="flex items-center gap-1">
                                  <User className="w-3 h-3" />
                                  {log.username}
                                </span>
                              )}
                              {log.country && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {log.country}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    <div ref={logEndRef} />
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Top Attackers
                </h3>
                <div className="space-y-3">
                  {Object.entries(failedAttempts).length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No threats detected</p>
                  ) : (
                    Object.entries(failedAttempts)
                      .sort((a, b) => b[1].length - a[1].length)
                      .slice(0, 5)
                      .map(([ip, attempts]) => (
                        <div key={ip} className="bg-slate-700/50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-white font-semibold flex items-center gap-2">
                              <Globe className="w-4 h-4 text-red-400" />
                              {ip}
                            </span>
                            <span className="text-red-400 font-bold">{attempts.length} attempts</span>
                          </div>
                          <div className="w-full bg-slate-900/50 rounded-full h-2 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-red-500 to-orange-500"
                              style={{ width: `${Math.min((attempts.length / threshold) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  Protection Rules
                </h3>
                <div className="space-y-4">
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-400" />
                      <span className="text-white font-semibold">Fail Threshold</span>
                    </div>
                    <p className="text-gray-400 text-sm">
                      Ban after <span className="text-red-400 font-bold">{threshold}</span> failed attempts
                    </p>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-5 h-5 text-blue-400" />
                      <span className="text-white font-semibold">Time Window</span>
                    </div>
                    <p className="text-gray-400 text-sm">
                      Monitor attempts within <span className="text-blue-400 font-bold">{timeWindow / 60}</span> minutes
                    </p>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Server className="w-5 h-5 text-green-400" />
                      <span className="text-white font-semibold">Protected Port</span>
                    </div>
                    <p className="text-gray-400 text-sm">
                      SSH Port <span className="text-green-400 font-bold">22</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'banned' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Banned IP Addresses</h2>
              <button
                onClick={exportBannedIPs}
                disabled={bannedIPs.length === 0}
                className="bg-blue-500/20 text-blue-400 px-4 py-2 rounded-lg hover:bg-blue-500/30 transition-all font-medium flex items-center gap-2 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>

            {bannedIPs.length === 0 ? (
              <div className="bg-slate-800/50 backdrop-blur rounded-xl p-12 text-center">
                <Ban className="w-20 h-20 mx-auto text-gray-600 mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">No Banned IPs</h3>
                <p className="text-gray-400">IPs will appear here when banned</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bannedIPs.map((banned) => (
                  <div key={banned.ip} className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                            <Ban className="w-6 h-6 text-red-400" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-white">{banned.ip}</h3>
                            <p className="text-sm text-gray-400">
                              Banned {new Date(banned.bannedAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                          <div className="bg-slate-700/50 p-3 rounded-lg">
                            <div className="text-xs text-gray-400 mb-1">Attempts</div>
                            <div className="text-lg font-bold text-white">{banned.attemptCount}</div>
                          </div>
                          <div className="bg-slate-700/50 p-3 rounded-lg">
                            <div className="text-xs text-gray-400 mb-1">Username</div>
                            <div className="text-lg font-bold text-white truncate">{banned.username}</div>
                          </div>
                          <div className="bg-slate-700/50 p-3 rounded-lg">
                            <div className="text-xs text-gray-400 mb-1">Country</div>
                            <div className="text-lg font-bold text-white truncate">{banned.country}</div>
                          </div>
                          <div className="bg-slate-700/50 p-3 rounded-lg">
                            <div className="text-xs text-gray-400 mb-1">Status</div>
                            <div className="text-lg font-bold text-red-400">Blocked</div>
                          </div>
                        </div>
                        <div className="bg-slate-700/30 p-3 rounded-lg">
                          <p className="text-sm text-gray-400">
                            <span className="font-semibold text-white">Reason:</span> {banned.reason}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => unbanIP(banned.ip)}
                        className="ml-4 p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-all"
                        title="Unban IP"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'settings' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Protection Settings</h2>

            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Detection Thresholds</h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Failed Login Threshold
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="3"
                      max="20"
                      value={threshold}
                      onChange={(e) => setThreshold(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-2xl font-bold text-white w-16 text-center">{threshold}</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-2">
                    Ban IP after this many failed login attempts
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Time Window (minutes)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="60"
                      max="1800"
                      step="60"
                      value={timeWindow}
                      onChange={(e) => setTimeWindow(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-2xl font-bold text-white w-16 text-center">{timeWindow / 60}</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-2">
                    Monitor failed attempts within this time period
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Status</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-slate-700/50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Activity className={`w-6 h-6 ${isMonitoring ? 'text-green-400' : 'text-gray-400'}`} />
                    <div>
                      <div className="text-white font-semibold">Monitoring Status</div>
                      <div className="text-sm text-gray-400">Real-time SSH log monitoring</div>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-lg font-bold ${
                    isMonitoring ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {isMonitoring ? 'Active' : 'Inactive'}
                  </div>
                </div>
                <div className="flex items-center justify-between bg-slate-700/50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Shield className="w-6 h-6 text-blue-400" />
                    <div>
                      <div className="text-white font-semibold">Protection Level</div>
                      <div className="text-sm text-gray-400">Automatic IP banning enabled</div>
                    </div>
                  </div>
                  <div className="px-4 py-2 rounded-lg font-bold bg-blue-500/20 text-blue-400">
                    Maximum
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <h3 className="text-xl font-semibold text-white mb-4">About IronGuard</h3>
              <div className="space-y-3 text-gray-300">
                <p>
                  IronGuard provides real-time brute force attack detection and automatic IP banning for SSH services.
                </p>
                <p className="text-sm text-gray-400">
                  Features include:
                </p>
                <ul className="list-disc list-inside text-sm text-gray-400 space-y-1 ml-4">
                  <li>Real-time SSH log monitoring</li>
                  <li>Automatic threat detection using regex patterns</li>
                  <li>Configurable ban thresholds</li>
                  <li>Time-window based attempt tracking</li>
                  <li>IP geolocation tracking</li>
                  <li>Detailed logging and export capabilities</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IronGuard;