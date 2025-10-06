import React from "react";

const Footer = () => {
  return (
    <footer className="relative bg-gradient-to-r from-gray-900 via-purple-900 to-pink-900 text-white py-16 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 text-4xl animate-pulse">💕</div>
        <div className="absolute top-16 right-20 text-3xl animate-pulse" style={{animationDelay: '1s'}}>💖</div>
        <div className="absolute bottom-20 left-1/4 text-5xl animate-pulse" style={{animationDelay: '2s'}}>💝</div>
        <div className="absolute bottom-16 right-1/3 text-3xl animate-pulse" style={{animationDelay: '0.5s'}}>✨</div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="relative">
              <i className="fas fa-heart text-4xl neon-text"></i>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full animate-pulse"></div>
            </div>
            <span className="text-4xl font-bold neon-text tracking-tight">MiniMatch</span>
          </div>
          
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto font-light">
            Where love stories begin and dreams come true ✨
          </p>

          {/* Social Links */}
          <div className="flex justify-center space-x-8 mb-10">
            <a 
              href="#" 
              className="w-14 h-14 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xl hover:scale-110 transition-all duration-300 hover:shadow-xl"
            >
              <i className="fab fa-facebook-f"></i>
            </a>
            <a 
              href="#" 
              className="w-14 h-14 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center text-white text-xl hover:scale-110 transition-all duration-300 hover:shadow-xl"
            >
              <i className="fab fa-instagram"></i>
            </a>
            <a 
              href="#" 
              className="w-14 h-14 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xl hover:scale-110 transition-all duration-300 hover:shadow-xl"
            >
              <i className="fab fa-twitter"></i>
            </a>
            <a 
              href="#" 
              className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-xl hover:scale-110 transition-all duration-300 hover:shadow-xl"
            >
              <i className="fab fa-tiktok"></i>
            </a>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10 text-center">
            <div>
              <h4 className="font-semibold text-lg mb-3 text-pink-300">About</h4>
              <ul className="space-y-2 text-white/70">
                <li><a href="#" className="hover:text-pink-300 transition-colors">How it Works</a></li>
                <li><a href="#" className="hover:text-pink-300 transition-colors">Success Stories</a></li>
                <li><a href="#" className="hover:text-pink-300 transition-colors">Safety</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-lg mb-3 text-purple-300">Support</h4>
              <ul className="space-y-2 text-white/70">
                <li><a href="#" className="hover:text-purple-300 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-purple-300 transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-purple-300 transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-lg mb-3 text-blue-300">Legal</h4>
              <ul className="space-y-2 text-white/70">
                <li><a href="#" className="hover:text-blue-300 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-blue-300 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-blue-300 transition-colors">Cookies</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-lg mb-3 text-green-300">Download</h4>
              <ul className="space-y-2 text-white/70">
                <li><a href="#" className="hover:text-green-300 transition-colors">iOS App</a></li>
                <li><a href="#" className="hover:text-green-300 transition-colors">Android App</a></li>
                <li><a href="#" className="hover:text-green-300 transition-colors">Desktop</a></li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-white/20 pt-8">
            <p className="text-white/60 text-lg">
              &copy; 2025 MiniMatch. Made with 💖 for finding true love.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
