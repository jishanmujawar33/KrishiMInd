import React from 'react';

const Navbar = ({ currentLang, setLang, t }) => {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-krishi-border/30 bg-krishi-darker/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-2">
            <span className="text-3xl" role="img" aria-label="sprout">🌾</span>
            <h1 className="text-2xl font-bold gradient-text tracking-tight">
              {t.appName}
            </h1>
          </div>
          
          <div className="hidden md:block">
            <div className="flex items-center space-x-8">
              <a href="#" className="text-gray-300 hover:text-krishi-green transition-colors font-medium">{t.nav.home}</a>
              <a href="#" className="text-gray-300 hover:text-krishi-green transition-colors font-medium">{t.nav.about}</a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group">
              <select 
                value={currentLang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-krishi-dark border border-krishi-border rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-krishi-green outline-none appearance-none cursor-pointer pr-8 hover:bg-krishi-card transition-colors"
                id="language-select"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="mr">मराठी</option>
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
