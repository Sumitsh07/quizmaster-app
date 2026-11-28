# ⚡ QuizMaster - TestBook Style Quiz App

## 🚀 App Kaise Chalayein

### Step 1: Server Start Karo
`START.bat` file pe double-click karo **ya** terminal mein yeh command chalao:
```
node server.js
```

### Step 2: Browser mein open karo
```
http://localhost:3000
```

---

## 📱 App Kaise Use Karo

### Admin (Quiz Creator) ke liye:

1. **Homepage** pe jaao → "Naya Quiz Banao" fill karo
2. **Quiz ID** aur **Admin Code** save karo (ye zaroori hai!)
3. **Admin Panel** mein:
   - 📸 Screenshot upload karo (question image show hogi)
   - Text manually type karo
   - Options A, B, C, D daalo
   - Correct answer select karo (optional)
   - **"Question Add Karo"** button dabao
4. Jab sab questions ready ho jayein → **"▶ Quiz Start"** dabao
5. **Link share karo** students ke saath

### Students ke liye:

1. Admin ka diya hua link open karo
2. Apna naam daalo
3. Admin ke quiz start karne ka wait karo
4. Questions solve karo, options select karo
5. **"Submit Quiz"** button dabao
6. **Final Summary** dekho - har question ka answer show hoga

---

## 🌐 Multiple Users (5-6 log)

Agar **same network** (same WiFi) pe hain:
- Admin apna IP find kare: `ipconfig` command chalao
- IPv4 Address note karo (e.g., `192.168.1.5`)
- Students ye URL open karein: `http://192.168.1.5:3000`

Agar **internet pe deploy** karna hai, Render/Railway/etc. pe deploy karo.

---

## ✨ Features

| Feature | Detail |
|---------|--------|
| 📸 Screenshot Upload | Question image directly upload karo |
| ✍️ Manual Entry | Keyboard se type karo |
| 🔗 Shareable Link | Ek link se 5-6 log attempt kar sakte hain |
| ⏱️ Timer | Optional time limit set karo |
| 📊 Live Palette | TestBook jaisa question palette |
| 📋 Summary | Har question ka detailed review |
| ✅ Correct Answers | Admin correct answer mark kar sakta hai |
| 🖨️ Print | Summary print ya PDF save karo |

---

## 📁 File Structure

```
quiz-app/
├── server.js          ← Main backend
├── START.bat          ← Server start karne ke liye
├── package.json
├── data/
│   └── quizzes.json   ← Quiz data saved yahan
└── public/
    ├── index.html     ← Homepage (quiz create/join)
    ├── admin.html     ← Admin panel
    ├── quiz.html      ← Student quiz page
    ├── css/style.css  ← Styling
    └── uploads/       ← Uploaded screenshots
```
