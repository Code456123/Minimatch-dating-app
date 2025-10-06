# 💕 MiniMatch - Dating App

A modern, full-stack dating application built with React.js and Node.js, featuring real-time messaging, profile matching, and beautiful UI design.

## ✨ Features

### 🔐 Authentication
- User registration and login
- JWT-based authentication
- Profile photo upload and management

### 💕 Matching System
- Browse user profiles
- Like/pass functionality
- Mutual match detection
- Automatic chat creation on matches

### 💬 Real-time Chat
- Socket.IO powered messaging
- Real-time message delivery
- Chat history persistence
- Profile photos in chat headers

### 🎨 Beautiful UI
- Glassmorphism design
- Romantic pink gradient themes
- Responsive design
- Smooth animations and transitions

### 👤 Profile Management
- Photo upload and management
- Profile editing
- Personalized avatar fallbacks

## 🚀 Tech Stack

### Frontend
- **React.js** - UI framework
- **React Router** - Navigation
- **Socket.IO Client** - Real-time communication
- **TailwindCSS** - Styling
- **Poppins Font** - Typography

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.IO** - Real-time communication
- **MongoDB** - Database
- **MongoDB Memory Server** - Development database
- **JWT** - Authentication
- **Multer** - File upload handling

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/your-username/minimatch.git
cd minimatch
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 4. Environment Setup
Create `.env` file in the backend directory:
```env
PORT=5000
JWT_SECRET=your_jwt_secret_here
MONGODB_URI=mongodb://localhost:27017/minimatch
```

## 🏃‍♂️ Running the Application

### 1. Start Backend Server
```bash
cd backend
node index.js
```
Backend will run on `http://localhost:5000`

### 2. Start Frontend Server
```bash
cd frontend
npm start
```
Frontend will run on `http://localhost:3000`

## 📁 Project Structure

```
minimatch/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── uploads/
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/
│   │   │   ├── common/
│   │   │   ├── matches/
│   │   │   └── profile/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── README.md
├── .gitignore
└── README.md
```

## 🌟 Key Features Explained

### Matching Algorithm
- Users can like or pass on other profiles
- When two users like each other, a mutual match is created
- Automatic chat room creation for matched users

### Real-time Messaging
- Instant message delivery using Socket.IO
- Online/offline status tracking
- Message history persistence

### Profile System
- Photo upload with multiple format support
- Personalized gradient avatars as fallbacks
- Profile editing and management

## 🎨 Design Features

- **Glassmorphism Effects**: Modern transparent glass-like design
- **Romantic Theme**: Pink gradient color scheme
- **Responsive Design**: Works on all device sizes
- **Smooth Animations**: Beautiful transitions and hover effects

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/upload-photo` - Upload profile photo

### Matches
- `GET /api/matches` - Get potential matches
- `POST /api/matches/like/:userId` - Like a user
- `POST /api/matches/pass/:userId` - Pass on a user

### Chats
- `GET /api/chats` - Get user's chats
- `GET /api/chats/:chatId` - Get specific chat
- `POST /api/chats/:chatId/message` - Send message

## 🛠️ Development

### Adding New Features
1. Backend: Add routes in `/backend/src/routes/`
2. Frontend: Add components in `/frontend/src/components/`
3. Update API services in `/frontend/src/services/`

### Database Schema
- **Users**: Profile information, photos, preferences
- **Matches**: Like/pass tracking, mutual matches
- **Chats**: Chat rooms for matched users
- **Messages**: Individual messages in chats

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or your preferred database
2. Update environment variables
3. Deploy to Heroku, Vercel, or your preferred platform

### Frontend Deployment
1. Build the frontend: `npm run build`
2. Deploy build folder to Netlify, Vercel, or your preferred platform

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/AmazingFeature`
3. Commit your changes: `git commit -m 'Add some AmazingFeature'`
4. Push to the branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Socket.IO for real-time communication
- TailwindCSS for beautiful styling
- React.js community for excellent documentation
- MongoDB for flexible data storage

## 📞 Support

For support, email your-email@example.com or create an issue in this repository.

---

Made with ❤️ for connecting hearts
