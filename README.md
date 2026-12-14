# HerbaScan AI

## Project structure

```text
herbascan-ai/
├── frontend/                       # React.js (Vite)
│   ├── public/
│   │   └── models/                 # TF.js / Teachable Machine / face-api models
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── AllergyBanner.jsx   # Face scan se pehle saved allergies show karne ke liye
│   │   │   ├── FaceCamera.jsx      # Webcam + face & illness detection
│   │   │   ├── ConfirmModal.jsx    # User se illness confirm karne ke liye
│   │   │   └── UsageGuideCard.jsx  # Usage instructions + email reminder status
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx        # Sign up ke waqt initial skin allergies input
│   │   │   ├── AllergyProfile.jsx  # Saved allergies edit/update karne ke liye
│   │   │   ├── ScanDashboard.jsx   # Allergies show -> camera -> user confirmation
│   │   │   └── Prescription.jsx    # Allergy-safe remedy + usage guide
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Login state aur user allergies
│   │   ├── services/
│   │   │   └── api.js              # Backend API calls
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── backend/                        # Node.js + Express.js
│   ├── config/
│   │   └── db.js                   # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js       # Register, login, JWT
│   │   ├── userController.js       # Saved allergies fetch/update
│   │   └── prescriptionController.js # Filter remedies + create reminder
│   ├── jobs/
│   │   └── reminderCron.js         # Scheduled email reminders
│   ├── middleware/
│   │   └── authMiddleware.js       # JWT verification
│   ├── models/
│   │   ├── User.js                 # User details and saved allergies
│   │   ├── HerbalRemedy.js         # Remedy, allergens, timing, quantity, duration
│   │   ├── ScanHistory.js          # Confirmed illness and prescribed remedy
│   │   └── Reminder.js             # User, remedy, schedule, course dates, active status
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   └── prescriptionRoutes.js
│   ├── services/
│   │   └── emailService.js         # Email delivery
│   ├── data/
│   │   └── seedRemedies.js         # Initial herbal remedies
│   ├── .env                        # PORT, MONGO_URI, JWT_SECRET, EMAIL_USER, EMAIL_PASS
│   ├── server.js                   # Express app + reminder scheduler startup
│   └── package.json
│
└── README.md
```

## Main flow

1. User registers with skin allergies, or signs in to their existing account.
2. The scan page displays saved allergies before the camera starts.
3. The camera analyzes the face and presents a possible skin condition.
4. The user must confirm the condition before a prescription is generated.
5. The backend filters remedies against the user's saved allergies and returns usage instructions.
6. After the user confirms the prescription and reminder schedule, daily email reminders continue until the course ends.
