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
│   │   │   ├── BrowserReminderManager.jsx # Local browser notifications
│   │   │   └── UsageGuideCard.jsx  # Usage instructions + reminder schedule
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx     # Public landing page before sign in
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
│   ├── .env                        # PORT, MONGO_URI, JWT_SECRET, SENDGRID_API_KEY, SENDGRID_FROM_EMAIL
│   ├── server.js                   # Express app + reminder scheduler startup
│   └── package.json
│
└── README.md
```

## Main flow

1. Visitors arrive at the public landing page and choose to sign in or create an account.
2. After signing in or registering with skin allergies, the scan page displays saved allergies before the camera starts.
3. The camera analyzes the face and presents a possible skin condition.
4. The user must confirm the condition before a prescription is generated.
5. The backend filters remedies against the user's saved allergies and returns usage instructions.
6. Browser reminders can notify the user at saved times while HerbaScan is open. Optional server email reminders require SendGrid setup below.

## Browser reminders

Browser reminders do not require an email provider or API key. On the prescription page, enable browser notifications and allow them in the browser prompt. The site must remain open, notifications must be allowed, and saved times use the device's local clock.

## Optional SendGrid email setup

1. Create a SendGrid API key with Mail Send permission and authenticate the sender email address or domain in SendGrid.
2. Add the following values to `backend/.env`:

   ```env
   SENDGRID_API_KEY=your_sendgrid_api_key
   SENDGRID_FROM_EMAIL=verified-sender@your-domain.com
   ```

3. Restart the backend. Reminder emails are sent through the SendGrid API to each reminder owner's registered account email.

Keep the API key private and do not commit it. The previous Gmail `EMAIL_USER` and `EMAIL_PASS` settings are no longer used.
