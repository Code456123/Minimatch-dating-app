# 🚀 MiniMatch - Your Custom User Guide

## 📝 How to Create Your Own Users

### Option 1: Browser Registration (Recommended)
1. Open http://localhost:3000/register
2. Fill in the registration form
3. Create multiple accounts with different emails
4. Add photos, interests, and bio information

### Option 2: API Registration (Advanced)
Use the PowerShell commands below to quickly create users:

```powershell
# User 1
$headers = @{'Content-Type' = 'application/json'}
$user1 = '{"name":"Your Name","email":"you@test.com","password":"yourpass123","age":25,"bio":"Your bio here","interests":["hobby1","hobby2"]}'
curl -Method POST -Headers $headers -Body $user1 "http://localhost:5000/api/auth/register"

# User 2  
$user2 = '{"name":"Friend Name","email":"friend@test.com","password":"password123","age":26,"bio":"Friend bio","interests":["music","travel"]}'
curl -Method POST -Headers $headers -Body $user2 "http://localhost:5000/api/auth/register"
```

## 🎯 Test Matching Flow

### Step 1: First User Likes
1. Login as User 1
2. Go to Dashboard 
3. Click ❤️ Like on User 2's profile
4. Logout

### Step 2: Create the Match
1. Login as User 2
2. Go to Dashboard
3. Click ❤️ Like on User 1's profile  
4. **✨ MAGIC:** Match notification appears
5. **🚀 AUTO-REDIRECT:** Takes you to chat after 2 seconds
6. **💬 START CHATTING:** No "select a match" message!

## 🎨 Customization Ideas

### Profile Information
- **Name:** Use real or creative names
- **Bio:** Write something interesting and engaging
- **Interests:** Add hobbies, activities, preferences
- **Age:** Keep realistic (18+)
- **Location:** Add your city or area

### Testing Scenarios
- Create 3-4 users for multiple matching options
- Test different combinations of likes/passes
- Try the emoji picker and real-time messaging
- Test on mobile browser for responsive design

## 🔧 Troubleshooting

### If servers aren't running:
```powershell
# Start backend
cd "C:\Projects\MiniMatch\MiniMatch\backend"
node index.js

# Start frontend (in new terminal)
cd "C:\Projects\MiniMatch\MiniMatch\frontend" 
npm start
```

### If you need to reset data:
- Stop backend server (Ctrl+C)
- Restart it (data will clear - using in-memory database)
- Re-create your users

## 🎉 Features to Test

### Matching System
- ✅ Like/Pass functionality
- ✅ Mutual match detection  
- ✅ Match notifications
- ✅ Automatic chat creation

### Chat System  
- ✅ Real-time messaging
- ✅ Emoji picker
- ✅ Typing indicators
- ✅ Message timestamps
- ✅ Mobile responsive design

### Navigation
- ✅ Automatic chat opening after match
- ✅ URL-based chat selection
- ✅ Chat list management
- ✅ Back button functionality

## 🌟 Have Fun!

The automatic chat opening feature means no more "select a match" frustration. When two people like each other, they're immediately taken to an active chat where they can start connecting! 

Create your users and enjoy testing the smooth matching experience! 🚀💕
