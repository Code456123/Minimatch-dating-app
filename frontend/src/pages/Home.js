import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user } = useAuth();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative romantic-gradient hero-bg-pattern text-white py-32 pt-40 min-h-screen flex items-center overflow-hidden">
        <div className="floating-hearts"></div>
        
        {/* Decorative Elements */}
        <div className="absolute top-20 left-10 pulse-ring opacity-20"></div>
        <div className="absolute bottom-20 right-10 pulse-ring opacity-20" style={{animationDelay: '1s'}}></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className={`fade-in-up ${isVisible ? 'animate-fadeInUp' : ''}`}>
            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight text-white-enhanced">
              Find Your Perfect
              <span className="block text-pink-400 animate-pulse text-shadow-strong" style={{
                color: '#ff69b4',
                textShadow: '0 0 20px #ff1493, 0 0 40px #ff69b4, 2px 2px 4px rgba(0,0,0,0.8)'
              }}>
                ❤️ Soulmate ❤️
              </span>
            </h1>
          </div>
          
          <div className={`fade-in-up delay-1 ${isVisible ? 'animate-fadeInUp' : ''}`}>
            <p className="text-2xl md:text-3xl mb-12 max-w-4xl mx-auto font-medium leading-relaxed text-white-enhanced">
              Discover magical connections with people who share your 
              <span className="font-bold text-yellow-100 text-shadow-strong"> dreams</span>, 
              <span className="font-bold text-pink-100 text-shadow-strong"> passions</span>, and 
              <span className="font-bold text-blue-100 text-shadow-strong"> heart</span> ✨
            </p>
          </div>
          
          {!user && (
            <div className={`fade-in-up delay-2 ${isVisible ? 'animate-fadeInUp' : ''} flex flex-col sm:flex-row gap-6 justify-center items-center`}>
              <Link
                to="/register"
                className="glow-button text-xl px-12 py-5 font-bold transform hover:scale-110 transition-all duration-300"
              >
                <i className="fas fa-heart mr-3"></i>
                Start Your Love Story
              </Link>
              <Link
                to="/login"
                className="glass-button-enhanced px-12 py-5 rounded-full text-xl font-bold transition-all duration-300 transform hover:scale-105"
              >
                <i className="fas fa-sign-in-alt mr-3"></i>
                Welcome Back
              </Link>
            </div>
          )}


        </div>

        {/* Floating Elements */}
        <div className="absolute top-1/4 left-1/4 text-6xl animate-bounce" style={{animationDelay: '0s'}}>💕</div>
        <div className="absolute top-1/3 right-1/4 text-4xl animate-bounce" style={{animationDelay: '1s'}}>💖</div>
        <div className="absolute bottom-1/4 left-1/3 text-5xl animate-bounce" style={{animationDelay: '2s'}}>💝</div>
        <div className="absolute bottom-1/3 right-1/3 text-3xl animate-bounce" style={{animationDelay: '1.5s'}}>💗</div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-100/20 to-purple-100/20"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="neon-text">Why Choose</span>
              <span className="block text-gray-800">MiniMatch? 💫</span>
            </h2>
            <p className="text-2xl text-gray-600 max-w-3xl mx-auto font-light">
              We make finding your perfect match magical, safe, and absolutely delightful ✨
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <div className="glass-card p-10 text-center group">
              <div className="relative mb-8">
                <div className="w-24 h-24 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center mx-auto shadow-2xl transform group-hover:rotate-12 transition-transform duration-300">
                  <i className="fas fa-heart-pulse text-white text-3xl"></i>
                </div>
                <div className="absolute -top-2 -right-2 text-2xl animate-spin">💕</div>
              </div>
              <h3 className="text-3xl font-bold mb-6 text-gray-800">Perfect Compatibility</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Our advanced matching system connects you with highly compatible people based on shared values, interests, lifestyle, and relationship goals 💖
              </p>
            </div>

            <div className="glass-card p-10 text-center group">
              <div className="relative mb-8">
                <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center mx-auto shadow-2xl transform group-hover:rotate-12 transition-transform duration-300">
                  <i className="fas fa-shield-heart text-white text-3xl"></i>
                </div>
                <div className="absolute -top-2 -right-2 text-2xl animate-pulse">🛡️</div>
              </div>
              <h3 className="text-3xl font-bold mb-6 text-gray-800">Ultra Safe & Secure</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Military-grade encryption, verified profiles, and 24/7 moderation ensure your safety while you focus on finding love 🔒
              </p>
            </div>

            <div className="glass-card p-10 text-center group">
              <div className="relative mb-8">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mx-auto shadow-2xl transform group-hover:rotate-12 transition-transform duration-300">
                  <i className="fas fa-heart-pulse text-white text-3xl"></i>
                </div>
                <div className="absolute -top-2 -right-2 text-2xl animate-bounce">💝</div>
              </div>
              <h3 className="text-3xl font-bold mb-6 text-gray-800">Real Love Stories</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Join thousands of couples who found their happily ever after through meaningful connections, not just swipes 💕
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories Section */}
      <section className="py-32 romantic-gradient text-white relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-5xl md:text-6xl font-bold mb-16">
            Love Stories That Started Here 💕
          </h2>
          
          <div className="grid md:grid-cols-2 gap-12">
            <div className="glassmorphism p-8 rounded-3xl">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full flex items-center justify-center mr-4">
                  <span className="text-2xl">👫</span>
                </div>
                <div>
                  <h4 className="text-xl font-bold">Sarah & Mike</h4>
                  <p className="text-white/70">Married after 8 months</p>
                </div>
              </div>
              <p className="text-lg italic">
                "MiniMatch didn't just help us find each other, it helped us find our forever. The personality matching was so accurate - we knew we were meant to be from day one! 💖"
              </p>
            </div>
            
            <div className="glassmorphism p-8 rounded-3xl">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-green-500 rounded-full flex items-center justify-center mr-4">
                  <span className="text-2xl">👩‍❤️‍👨</span>
                </div>
                <div>
                  <h4 className="text-xl font-bold">Emma & David</h4>
                  <p className="text-white/70">Together for 2 years</p>
                </div>
              </div>
              <p className="text-lg italic">
                "We were both skeptical about dating apps, but MiniMatch felt different. The quality of matches and genuine connections made all the difference! ✨"
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
