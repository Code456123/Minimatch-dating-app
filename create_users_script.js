// User Creation Script for MiniMatch
// Run this script to create custom users for testing

const users = [
  {
    name: "Rahul Sharma",
    email: "rahul.sharma@gmail.com",
    password: "mypassword123",
    age: 25,
    bio: "Software engineer jo travel karna pasand karta hai",
    interests: ["coding", "travel", "photography"],
    location: "Mumbai"
  },
  {
    name: "Priya Singh",
    email: "priya.singh@gmail.com", 
    password: "priya123",
    age: 23,
    bio: "Artist aur music lover, coffee ke bina kaam nahi chalta",
    interests: ["music", "art", "coffee"],
    location: "Delhi"
  },
  {
    name: "Arjun Patel",
    email: "arjun.patel@gmail.com",
    password: "arjun456", 
    age: 27,
    bio: "Fitness enthusiast aur foodie, weekend mein cricket khelta hun",
    interests: ["fitness", "cricket", "food"],
    location: "Bangalore"
  }
];

// Instructions to create users:
console.log("=== MiniMatch User Creation Guide ===");
console.log("");
console.log("✅ HAA BILKUL! Aap koi bhi Gmail aur password use kar sakte hain!");
console.log("");
console.log("📝 Requirements:");
console.log("   - Koi bhi valid email format (gmail.com, yahoo.com, etc.)");
console.log("   - Password minimum 6 characters ka hona chahiye");
console.log("   - Har user ka email unique hona chahiye");
console.log("   - Age 18+ recommended hai");
console.log("   - Age (18+ recommended)");
console.log("   - Interesting bio");
console.log("   - Array of interests");
console.log("   - Location");
console.log("");
console.log("3. To create the users, use the API endpoint:");
console.log("   POST http://localhost:5000/api/auth/register");
console.log("");
console.log("4. Or use the browser registration form at:");
console.log("   http://localhost:3000/register");
console.log("");
console.log("5. Test the matching by:");
console.log("   - Login as User 1 → Dashboard → Like User 2");
console.log("   - Login as User 2 → Dashboard → Like User 1");
console.log("   - Enjoy automatic chat opening! 🎉");

// Example API calls (copy to terminal or use in Postman)
console.log("");
console.log("=== API Examples ===");
users.forEach((user, index) => {
  console.log(`User ${index + 1} Registration:`);
  console.log(`curl -Method POST -Headers @{'Content-Type'='application/json'} -Body '${JSON.stringify(user)}' "http://localhost:5000/api/auth/register"`);
  console.log("");
});

module.exports = users;
