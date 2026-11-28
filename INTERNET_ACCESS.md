# 🌐 Kahi Bhi, Kisi Bhi Device Se Quiz Access Karo

## Method 1: ngrok (SABSE AASAN - Free, Permanent Link Nahi)

### Step 1: ngrok Download Karo
👉 https://ngrok.com/download pe jaao → **Windows** wala download karo

### Step 2: Account Banao (Free)
👉 https://dashboard.ngrok.com/signup pe free account banao → **Authtoken** copy karo

### Step 3: Setup Karo
Command Prompt mein:
```
ngrok config add-authtoken AAPKA_TOKEN_YAHAN
```

### Step 4: START_ONLINE.bat Chalao
- `ngrok.exe` ko quiz-app folder mein rakh do
- `START_ONLINE.bat` double-click karo
- Ek link milegi jaise: `https://abc123.ngrok-free.app`
- **Yeh link poori duniya se open hogi!** 🌍

---

## Method 2: Render.com (FREE Permanent Hosting)

### Step 1: GitHub pe Upload Karo
1. https://github.com pe account banao
2. New Repository banao → `quiz-app` naam do
3. quiz-app folder ke files upload karo

### Step 2: Render pe Deploy Karo
1. https://render.com pe free account banao
2. "New Web Service" → GitHub repo select karo
3. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Deploy karo → Free link milegi jaise: `https://quiz-app-xyz.onrender.com`

**Yeh permanent link hai!** Kisi ko bhi bhej sako.

---

## Method 3: Same WiFi (Local Network)

Sirf same WiFi wale access kar sakte hain:
```
http://192.168.1.19:3000
```
