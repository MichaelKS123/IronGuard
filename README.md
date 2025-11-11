# IronGuard 🛡️

**Real-Time Brute Force Attack Detection & Prevention**

*Developed by Michael Semera*

---

## 🔐 Overview

IronGuard is a sophisticated real-time brute force attack detector that monitors SSH login attempts, automatically identifies malicious patterns, and bans attacking IP addresses. Built with React and designed for system administrators and security professionals, IronGuard provides enterprise-grade protection with an intuitive visual interface.

The application simulates SSH log streaming, uses regex pattern matching to detect failed login attempts, tracks IP addresses across time windows, and automatically bans IPs that exceed configured thresholds. It features live monitoring, comprehensive logging, threat level assessment, and detailed statistics.

---

## ✨ Key Features

### Real-Time Monitoring
- **Live SSH Log Streaming**: Watch authentication attempts as they happen
- **Automatic Detection**: Regex-based pattern matching for failed logins
- **Color-Coded Logs**: Visual distinction between success, failed, ban, and system events
- **Auto-Scrolling**: Always see the latest activity
- **Time-Stamped Entries**: Precise timestamp for every event

### Intelligent Threat Detection
- **Time-Window Tracking**: Monitor failed attempts within configurable time periods
- **Threshold-Based Banning**: Automatic IP ban after X failed attempts
- **Active Threat Monitoring**: Real-time count of IPs under surveillance
- **Geolocation Tracking**: Country identification for attacking IPs
- **Username Pattern Analysis**: Track targeted usernames

### IP Ban Management
- **Automatic Banning**: Instant IP blocking when threshold exceeded
- **Ban Details**: Reason, attempt count, username, country for each ban
- **Manual Unban**: Remove IPs from ban list with one click
- **Persistent Storage**: Banned IPs saved across sessions
- **Export Capability**: Download banned IP list as text file

### Advanced Analytics
- **Threat Level Assessment**: Dynamic threat level (Low/Medium/High/Critical)
- **Top Attackers List**: Most aggressive IPs ranked by attempt count
- **Visual Progress Bars**: See how close IPs are to ban threshold
- **Statistics Dashboard**: Total attempts, blocked IPs, successful blocks
- **Country Distribution**: Geographic origin of attacks

### Logging & Export
- **Comprehensive Logs**: Every event tracked with full details
- **Log Export**: Download logs as JSON for analysis
- **Log Management**: Clear logs with confirmation
- **100 Entry Buffer**: Keep most recent 100 log entries
- **Search-Ready Format**: Structured data for processing

---

## 🛠️ Technology Stack

### Frontend
- **React 18**: Modern component-based architecture
- **React Hooks**: useState, useEffect, useRef for state management
- **Lucide React**: Professional security-themed icons
- **Tailwind CSS**: Utility-first styling with red/orange security theme

### Detection Engine
- **Regex Pattern Matching**: Identify SSH authentication failures
- **Time-Window Algorithm**: Track attempts within sliding windows
- **Threshold Logic**: Configurable ban triggers
- **IP Tracking**: In-memory failed attempt tracking

### Data Management
- **Browser Storage API**: Persistent ban list storage
- **JSON Serialization**: Structured data format
- **Async Operations**: Non-blocking storage operations
- **Real-time Updates**: Instant UI synchronization

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js 16+ and npm installed
- Modern web browser
- 50MB+ available storage for logs

### Quick Start

1. **Create React Application**
```bash
npx create-react-app ironguard
cd ironguard
```

2. **Install Dependencies**
```bash
npm install lucide-react
```

3. **Setup Tailwind CSS**
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Configure `tailwind.config.js`:
```javascript
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

Add to `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

4. **Replace App Component**
- Copy IronGuard code into `src/App.js`

5. **Start Development Server**
```bash
npm start
```

6. **Access Application**
- Open `http://localhost:3000`
- Click "Start Monitoring" to begin

### Production Deployment

For real SSH log monitoring, integrate with:
- **Linux**: Tail `/var/log/auth.log` or `/var/log/secure`
- **syslog**: Connect to syslog daemon
- **fail2ban**: Parse fail2ban logs
- **Backend API**: Send logs to Node.js backend

---

## 💡 User Guide

### Starting Monitoring

1. **Launch Application**
   - Open IronGuard in browser

2. **Click "Start Monitoring"**
   - Green button at top of page
   - Monitoring begins immediately
   - Button changes to red "Stop Monitoring"

3. **Watch Live Logs**
   - SSH login attempts appear in real-time
   - Auto-scrolls to show latest activity
   - Color-coded by event type

4. **Monitor Statistics**
   - View dashboard cards for key metrics
   - Check threat level indicator
   - See active threats count

### Understanding Log Colors

**Green (Success)**
- Successful SSH login
- Legitimate authentication
- No action taken

**Red (Failed)**
- Failed login attempt
- Incorrect password
- Tracked towards ban threshold

**Orange (Ban)**
- IP address banned
- Threshold exceeded
- Access blocked

**Blue (System)**
- System messages
- Monitoring status changes
- Administrative actions

### IP Ban Process

**Automatic Banning**
1. IP attempts SSH login
2. Login fails (wrong password)
3. Attempt logge

## 📞 Contact & Support

Have questions? Want to showcase your IronGuard?

For questions, suggestions, or collaboration opportunities, please reach out!
- 💼 LinkedIn: [Michael Semera](https://www.linkedin.com/in/michael-semera-586737295/)
- 🐙 GitHub: [@MichaelKS123](https://github.com/MichaelKS123)
- 📧 Email: michaelsemera15@gmail.com

---

**Built with ❤️ by Michael Semera**