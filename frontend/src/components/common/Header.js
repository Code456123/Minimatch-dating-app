import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Profile Avatar Component
const ProfileAvatar = ({ user, size = 40, className = "" }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Function to get the correct profile image URL
  const getProfileImageUrl = () => {
    if (!user) return `http://localhost:5000/api/avatar/U/${size}/${size}`;
    
    // Try different possible field names for profile picture
    const profilePic = user.profilePicture || user.profilePhoto || user.photo || user.avatar;
    
    if (profilePic && profilePic !== 'null' && profilePic !== null && profilePic !== '' && profilePic !== undefined) {
      let imageUrl;
      
      // If it's already a full URL, use it
      if (profilePic.startsWith('http')) {
        imageUrl = profilePic;
      }
      // If it starts with /, it's a relative path from server
      else if (profilePic.startsWith('/')) {
        imageUrl = `http://localhost:5000${profilePic}`;
      }
      // Otherwise, assume it's in uploads folder
      else {
        imageUrl = `http://localhost:5000/uploads/${profilePic}`;
      }
      
      return imageUrl;
    }
    
    // Fallback to personalized avatar with user initials
    const initials = (user.name || user.username || 'User').substring(0, 2);
    return `http://localhost:5000/api/avatar/${encodeURIComponent(initials)}/${size}/${size}`;
  };

  // Handle image loading errors
  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(false);
  };

  const handleImageLoad = () => {
    setImageError(false);
    setImageLoaded(true);
  };

  const initials = user ? (user.name || user.username || 'User').substring(0, 2).toUpperCase() : 'U';
  const avatarUrl = getProfileImageUrl();

  return (
    <div className={`relative ${className}`}>
      <img 
        src={avatarUrl}
        alt={user?.name || 'Profile'} 
        className={`w-${size/4} h-${size/4} rounded-full object-cover border-2 border-pink-300 shadow-lg hover:border-pink-400 transition-colors ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        onError={handleImageError}
        onLoad={handleImageLoad}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
      {(imageError || !imageLoaded) && (
        <div 
          className="absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br from-pink-400 to-purple-500 border-2 border-pink-300 shadow-lg text-white font-bold transition-opacity duration-300"
          style={{ 
            width: `${size}px`, 
            height: `${size}px`,
            fontSize: `${size/3}px`,
            opacity: imageError || !imageLoaded ? 1 : 0
          }}
        >
          {initials}
        </div>
      )}
    </div>
  );
};

const Header = () => {
  const { user, logout, getCurrentUser } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Debug logging for user data
  useEffect(() => {
    if (user) {
      console.log('Header: User data received:', user);
      console.log('Header: Profile picture field:', user.profilePicture);
    }
  }, []); // Only run once on mount

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className={`fixed w-full top-0 z-50 transition-all duration-500 ${
      isScrolled 
        ? 'nav-glass premium-shadow' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center space-x-3 hover-lift">
            <div className="relative">
              <i className="fas fa-heart text-3xl neon-text"></i>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full animate-pulse"></div>
            </div>
            <span className="text-3xl font-bold neon-text tracking-tight">
              MiniMatch
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link 
                  to="/dashboard" 
                  className="relative text-gray-700 hover:text-transparent hover:bg-gradient-to-r hover:from-pink-500 hover:to-purple-600 hover:bg-clip-text font-semibold transition-all duration-300 transform hover:scale-105"
                >
                  <i className="fas fa-tachometer-alt mr-2"></i>
                  Dashboard
                </Link>
                <Link 
                  to="/messages" 
                  className="relative text-gray-700 hover:text-transparent hover:bg-gradient-to-r hover:from-pink-500 hover:to-purple-600 hover:bg-clip-text font-semibold transition-all duration-300 transform hover:scale-105"
                >
                  <i className="fas fa-comments mr-2"></i>
                  Messages
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-bounce">
                    3
                  </span>
                </Link>
                
                {/* Profile Avatar with Dropdown */}
                <div className="relative group">
                  <Link 
                    to="/profile" 
                    className="flex items-center space-x-2 p-2 rounded-full hover:bg-white/10 transition-all duration-300 transform hover:scale-105"
                  >
                    <ProfileAvatar user={user} size={40} />
                    <span className="text-gray-700 font-semibold hidden lg:block">
                      {user.name || 'Profile'}
                    </span>
                  </Link>
                  
                  {/* Profile Info Card on Hover */}
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-50">
                    <div className="p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <ProfileAvatar user={user} size={48} />
                        <div>
                          <h4 className="font-bold text-gray-800">{user.name || 'User'}</h4>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Link 
                          to="/profile" 
                          className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-pink-50 rounded-lg transition-colors"
                        >
                          <i className="fas fa-user mr-2"></i>
                          Edit Profile
                        </Link>
                        <Link 
                          to="/dashboard" 
                          className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-pink-50 rounded-lg transition-colors"
                        >
                          <i className="fas fa-heart mr-2"></i>
                          My Matches
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="bg-gradient-to-r from-red-400 to-red-600 text-white px-6 py-3 rounded-full font-semibold hover:from-red-500 hover:to-red-700 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                >
                  <i className="fas fa-sign-out-alt mr-2"></i>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="text-gray-700 hover:text-transparent hover:bg-gradient-to-r hover:from-pink-500 hover:to-purple-600 hover:bg-clip-text font-semibold transition-all duration-300 transform hover:scale-105"
                >
                  <i className="fas fa-sign-in-alt mr-2"></i>
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="glow-button relative overflow-hidden group"
                >
                  <span className="relative z-10">
                    <i className="fas fa-heart mr-2"></i>
                    Join Now
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button className="md:hidden text-gray-700 hover:text-pink-500 transition-colors">
            <i className="fas fa-bars text-xl"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
