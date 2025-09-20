'use client';

export default function Navbar() {
  return (
    <nav className="floating-nav">
      <div className="glass-morphism p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">🦁</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">WildLife Pro</h1>
              <p className="text-sm text-white/70">Animal Management System</p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            <span className="text-white/90 font-medium">Dashboard</span>
            <span className="text-white/70">Analytics</span>
            <span className="text-white/70">Reports</span>
          </div>
        </div>
      </div>
    </nav>
  );
}