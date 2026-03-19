/* ========================================
   MINDFULSPACE AI - CORE JAVASCRIPT
   ======================================== */

// ==================== GLOBAL STATE MANAGEMENT ====================
const AppState = {
    user: null,
    isLoggedIn: false,
    theme: 'light',
    notifications: [],
    currentPage: window.location.pathname,
    offlineMode: !navigator.onLine,
    loading: true,
    
    // Initialize app state
    init: function() {
        this.loadUser();
        this.checkOfflineStatus();
        this.initEventListeners();
        this.updateUI();
        this.startPeriodicSync();
    },
    
    // Load user from localStorage
    loadUser: function() {
        const savedUser = localStorage.getItem('mindfulspace_user');
        if (savedUser) {
            try {
                this.user = JSON.parse(savedUser);
                this.isLoggedIn = true;
            } catch (e) {
                console.error('Failed to parse user data');
            }
        }
    },
    
    // Save user to localStorage
    saveUser: function() {
        if (this.user) {
            localStorage.setItem('mindfulspace_user', JSON.stringify(this.user));
        }
    },
    
    // Check offline status
    checkOfflineStatus: function() {
        this.offlineMode = !navigator.onLine;
        window.addEventListener('online', () => {
            this.offlineMode = false;
            this.showNotification('You\'re back online! Syncing data...', 'success');
            this.syncOfflineData();
        });
        window.addEventListener('offline', () => {
            this.offlineMode = true;
            this.showNotification('You\'re offline. Changes will be saved locally.', 'warning');
        });
    },
    
    // Initialize event listeners
    initEventListeners: function() {
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                this.refreshData();
            }
        });
    },
    
    // Update UI based on state
    updateUI: function() {
        this.updateAuthUI();
        this.updateTheme();
        this.updateNotificationBadge();
    },
    
    // Update authentication UI
    updateAuthUI: function() {
        const authButtons = document.getElementById('authButtons');
        const userMenu = document.getElementById('userMenu');
        
        if (authButtons && userMenu) {
            if (this.isLoggedIn && this.user) {
                authButtons.style.display = 'none';
                userMenu.style.display = 'block';
                
                const avatar = document.getElementById('userAvatar');
                if (avatar) {
                    avatar.src = this.user.avatar || 'assets/images/default-avatar.png';
                }
            } else {
                authButtons.style.display = 'flex';
                userMenu.style.display = 'none';
            }
        }
    },
    
    // Start periodic background sync
    startPeriodicSync: function() {
        setInterval(() => {
            if (!this.offlineMode) {
                this.syncOfflineData();
            }
        }, 300000); // Sync every 5 minutes
    },
    
    // Sync offline data
    syncOfflineData: function() {
        const offlineData = JSON.parse(localStorage.getItem('offline_queue')) || [];
        if (offlineData.length > 0) {
            console.log('Syncing offline data:', offlineData.length, 'items');
            // Process offline queue
            offlineData.forEach(async (item) => {
                try {
                    await this.processOfflineItem(item);
                } catch (e) {
                    console.error('Failed to sync item:', item);
                }
            });
            localStorage.removeItem('offline_queue');
        }
    },
    
    // Process individual offline item
    processOfflineItem: async function(item) {
        // Implementation depends on item type
        console.log('Processing:', item);
    },
    
    // Refresh data
    refreshData: function() {
        console.log('Refreshing data...');
        this.loadUser();
        this.updateUI();
    }
};

// ==================== LOADING SCREEN ====================
const LoadingScreen = {
    show: function() {
        const loader = document.getElementById('loading-screen');
        if (loader) {
            loader.style.display = 'flex';
            setTimeout(() => {
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.style.display = 'none';
                }, 500);
            }, 1500);
        }
    },
    
    hide: function() {
        const loader = document.getElementById('loading-screen');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 500);
        }
    }
};

// ==================== NOTIFICATION SYSTEM ====================
const NotificationSystem = {
    queue: [],
    showing: false,
    
    show: function(message, type = 'info', duration = 3000) {
        this.queue.push({ message, type, duration });
        if (!this.showing) {
            this.processQueue();
        }
    },
    
    processQueue: function() {
        if (this.queue.length === 0) {
            this.showing = false;
            return;
        }
        
        this.showing = true;
        const { message, type, duration } = this.queue.shift();
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type} animate__animated animate__fadeInRight`;
        notification.innerHTML = `
            <i class="fas ${this.getIcon(type)}"></i>
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('animate__fadeOutRight');
            setTimeout(() => {
                notification.remove();
                this.processQueue();
            }, 300);
        }, duration);
    },
    
    getIcon: function(type) {
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        return icons[type] || icons.info;
    }
};

// ==================== THEME MANAGEMENT ====================
const ThemeManager = {
    themes: ['light', 'dark', 'ocean', 'forest', 'sunset'],
    currentTheme: 'light',
    
    init: function() {
        this.currentTheme = localStorage.getItem('mindfulspace_theme') || 'light';
        this.applyTheme(this.currentTheme);
        this.createThemePreview();
    },
    
    applyTheme: function(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('mindfulspace_theme', theme);
        this.currentTheme = theme;
        
        // Update theme button icon
        const themeBtn = document.getElementById('themeBtn');
        if (themeBtn) {
            const icons = {
                light: 'fa-sun',
                dark: 'fa-moon',
                ocean: 'fa-water',
                forest: 'fa-tree',
                sunset: 'fa-sunset'
            };
            themeBtn.innerHTML = `<i class="fas ${icons[theme] || 'fa-palette'}"></i>`;
        }
        
        // Dispatch theme change event
        window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
    },
    
    cycleTheme: function() {
        const currentIndex = this.themes.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % this.themes.length;
        this.applyTheme(this.themes[nextIndex]);
        
        NotificationSystem.show(`Theme changed to ${this.themes[nextIndex]}`, 'info', 2000);
    },
    
    createThemePreview: function() {
        const preview = document.getElementById('themePreview');
        if (preview) {
            preview.innerHTML = this.themes.map(theme => `
                <div class="theme-option ${theme}" onclick="ThemeManager.applyTheme('${theme}')"></div>
            `).join('');
        }
    }
};

// ==================== TYPEWRITER EFFECT ====================
const Typewriter = {
    element: null,
    phrases: [
        'Track your mood',
        'Write your thoughts',
        'Find peace',
        'Connect with others',
        'Grow stronger'
    ],
    currentPhrase: 0,
    currentChar: 0,
    isDeleting: false,
    speed: 100,
    
    init: function() {
        this.element = document.getElementById('typewriter');
        if (this.element) {
            this.type();
        }
    },
    
    type: function() {
        const fullText = this.phrases[this.currentPhrase];
        
        if (this.isDeleting) {
            this.currentChar--;
        } else {
            this.currentChar++;
        }
        
        this.element.textContent = fullText.substring(0, this.currentChar);
        
        if (!this.isDeleting && this.currentChar === fullText.length) {
            this.isDeleting = true;
            setTimeout(() => this.type(), 2000);
            return;
        }
        
        if (this.isDeleting && this.currentChar === 0) {
            this.isDeleting = false;
            this.currentPhrase = (this.currentPhrase + 1) % this.phrases.length;
        }
        
        setTimeout(() => this.type(), this.isDeleting ? 50 : this.speed);
    }
};

// ==================== COUNTER ANIMATION ====================
const CounterAnimation = {
    init: function() {
        const counters = document.querySelectorAll('.counter');
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            this.animate(counter, target);
        });
    },
    
    animate: function(element, target) {
        let current = 0;
        const increment = target / 100;
        const timer = setInterval(() => {
            current += increment;
            element.textContent = Math.floor(current);
            
            if (current >= target) {
                element.textContent = target;
                clearInterval(timer);
            }
        }, 20);
    }
};

// ==================== PARTICLES BACKGROUND ====================
const ParticlesBackground = {
    init: function() {
        if (typeof particlesJS !== 'undefined' && document.getElementById('particles-js')) {
            particlesJS('particles-js', {
                particles: {
                    number: { value: 80, density: { enable: true, value_area: 800 } },
                    color: { value: '#6c5ce7' },
                    shape: { type: 'circle' },
                    opacity: { value: 0.5, random: true },
                    size: { value: 3, random: true },
                    line_linked: { enable: true, distance: 150, color: '#a29bfe', opacity: 0.4, width: 1 },
                    move: { enable: true, speed: 2, direction: 'none', random: true, straight: false }
                },
                interactivity: {
                    detect_on: 'canvas',
                    events: {
                        onhover: { enable: true, mode: 'grab' },
                        onclick: { enable: true, mode: 'push' }
                    }
                }
            });
        }
    }
};

// ==================== LIVE COMMUNITY FEED ====================
const CommunityFeed = {
    messages: [
        { author: 'Anonymous', message: 'Feeling anxious today, but this community helps 🤗', time: '2m ago' },
        { author: 'MindfulSoul', message: 'Just finished my 7-day streak! 🎉', time: '5m ago' },
        { author: 'PeaceSeeker', message: 'Anyone else having trouble sleeping?', time: '8m ago' },
        { author: 'HopefulHeart', message: 'Today I\'m grateful for my support system 💚', time: '12m ago' },
        { author: 'CalmMind', message: 'Breathing exercises really work! Try the 4-7-8 method', time: '15m ago' }
    ],
    
    init: function() {
        this.startFeed();
        this.simulateNewMessages();
    },
    
    startFeed: function() {
        const feed = document.getElementById('liveFeed');
        if (!feed) return;
        
        setInterval(() => {
            this.addMessage();
        }, 30000);
    },
    
    addMessage: function() {
        const feed = document.getElementById('liveFeed');
        if (!feed) return;
        
        const newMessage = {
            author: `User${Math.floor(Math.random() * 1000)}`,
            message: this.getRandomMessage(),
            time: 'just now'
        };
        
        const messageEl = document.createElement('div');
        messageEl.className = 'message-item animate__animated animate__fadeIn';
        messageEl.innerHTML = `
            <div class="message-header">
                <span class="message-author">${newMessage.author}</span>
                <span class="message-time">${newMessage.time}</span>
            </div>
            <div class="message-content">${newMessage.message}</div>
        `;
        
        feed.insertBefore(messageEl, feed.firstChild);
        
        if (feed.children.length > 10) {
            feed.removeChild(feed.lastChild);
        }
    },
    
    getRandomMessage: function() {
        const messages = [
            'Feeling better today! 🌟',
            'This community is amazing! 💚',
            'Anyone want to chat? 🤗',
            'Just meditated for 10 minutes 🧘',
            'Sending positive vibes to everyone ✨',
            'How\'s everyone doing today?',
            'Remember: you are not alone 💪',
            'Taking it one day at a time',
            'Grateful for this space 🙏',
            'Small steps lead to big changes'
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    },
    
    simulateNewMessages: function() {
        setInterval(() => {
            this.addMessage();
        }, 15000);
    }
};

// ==================== CHART INITIALIZATION ====================
const ChartManager = {
    charts: {},
    
    init: function() {
        this.createPredictionChart();
    },
    
    createPredictionChart: function() {
        const ctx = document.getElementById('predictionChart');
        if (!ctx) return;
        
        this.charts.prediction = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Next Week'],
                datasets: [{
                    label: 'Actual Mood',
                    data: [3, 4, 3, 5, 4, 5, 4, null],
                    borderColor: '#6c5ce7',
                    backgroundColor: 'rgba(108, 92, 231, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'AI Prediction',
                    data: [null, null, null, null, null, null, 4, 5],
                    borderColor: '#00cec9',
                    borderDash: [5, 5],
                    backgroundColor: 'transparent',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { mode: 'index', intersect: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 5,
                        grid: { color: 'rgba(0,0,0,0.1)' }
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    },
    
    updateChart: function(chartId, newData) {
        if (this.charts[chartId]) {
            this.charts[chartId].data.datasets[0].data = newData;
            this.charts[chartId].update();
        }
    }
};

// ==================== LOCAL STORAGE MANAGER ====================
const StorageManager = {
    prefix: 'mindfulspace_',
    
    set: function(key, value) {
        try {
            const serialized = JSON.stringify(value);
            localStorage.setItem(this.prefix + key, serialized);
            return true;
        } catch (e) {
            console.error('Storage error:', e);
            return false;
        }
    },
    
    get: function(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(this.prefix + key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error('Storage error:', e);
            return defaultValue;
        }
    },
    
    remove: function(key) {
        localStorage.removeItem(this.prefix + key);
    },
    
    clear: function() {
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith(this.prefix)) {
                localStorage.removeItem(key);
            }
        });
    },
    
    getSize: function() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key) && key.startsWith(this.prefix)) {
                total += localStorage[key].length * 2;
            }
        }
        return (total / 1024).toFixed(2) + ' KB';
    }
};

// ==================== OFFLINE QUEUE ====================
const OfflineQueue = {
    queue: [],
    
    init: function() {
        this.loadQueue();
        window.addEventListener('online', () => this.processQueue());
    },
    
    loadQueue: function() {
        const saved = localStorage.getItem('offline_queue');
        this.queue = saved ? JSON.parse(saved) : [];
    },
    
    add: function(action, data) {
        this.queue.push({
            id: Date.now(),
            action: action,
            data: data,
            timestamp: new Date().toISOString()
        });
        this.saveQueue();
        
        if (navigator.onLine) {
            this.processQueue();
        } else {
            NotificationSystem.show('Saved offline. Will sync when online.', 'info');
        }
    },
    
    saveQueue: function() {
        localStorage.setItem('offline_queue', JSON.stringify(this.queue));
    },
    
    processQueue: async function() {
        if (this.queue.length === 0 || !navigator.onLine) return;
        
        NotificationSystem.show(`Syncing ${this.queue.length} items...`, 'info');
        
        while (this.queue.length > 0) {
            const item = this.queue[0];
            try {
                await this.processItem(item);
                this.queue.shift();
                this.saveQueue();
            } catch (e) {
                console.error('Failed to process item:', item);
                break;
            }
        }
        
        if (this.queue.length === 0) {
            NotificationSystem.show('All items synced!', 'success');
        }
    },
    
    processItem: async function(item) {
        // Simulate API call
        return new Promise(resolve => {
            setTimeout(() => {
                console.log('Processed:', item);
                resolve();
            }, 500);
        });
    }
};

// ==================== ACHIEVEMENT SYSTEM ====================
const AchievementSystem = {
    achievements: [
        { id: 'first_mood', name: 'First Mood', icon: 'fa-smile', xp: 10 },
        { id: 'first_journal', name: 'First Journal', icon: 'fa-pen', xp: 10 },
        { id: 'week_streak', name: 'Week Streak', icon: 'fa-fire', xp: 50 },
        { id: 'mood_master', name: 'Mood Master', icon: 'fa-crown', xp: 100 },
        { id: 'journal_expert', name: 'Journal Expert', icon: 'fa-star', xp: 100 },
        { id: 'community_hero', name: 'Community Hero', icon: 'fa-heart', xp: 50 }
    ],
    
    userAchievements: [],
    xp: 0,
    level: 1,
    
    init: function() {
        this.loadProgress();
        this.updateUI();
    },
    
    loadProgress: function() {
        const saved = StorageManager.get('achievements');
        if (saved) {
            this.userAchievements = saved.achievements || [];
            this.xp = saved.xp || 0;
            this.level = saved.level || 1;
        }
    },
    
    saveProgress: function() {
        StorageManager.set('achievements', {
            achievements: this.userAchievements,
            xp: this.xp,
            level: this.level
        });
    },
    
    awardAchievement: function(achievementId) {
        if (!this.userAchievements.includes(achievementId)) {
            const achievement = this.achievements.find(a => a.id === achievementId);
            if (achievement) {
                this.userAchievements.push(achievementId);
                this.addXP(achievement.xp);
                
                NotificationSystem.show(`Achievement Unlocked: ${achievement.name}! +${achievement.xp} XP`, 'success');
                this.updateUI();
                
                // Show achievement popup
                this.showAchievementPopup(achievement);
            }
        }
    },
    
    addXP: function(amount) {
        this.xp += amount;
        this.updateLevel();
        this.saveProgress();
    },
    
    updateLevel: function() {
        const newLevel = Math.floor(this.xp / 100) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            NotificationSystem.show(`Level Up! You're now level ${this.level}! 🎉`, 'success');
        }
    },
    
    updateUI: function() {
        // Update streak counter
        const streakEl = document.getElementById('streakCounter');
        if (streakEl) {
            streakEl.textContent = this.getStreak() + ' days';
        }
        
        // Update XP progress
        const xpProgress = document.querySelector('.level-progress');
        if (xpProgress) {
            const nextLevelXP = this.level * 100;
            const currentLevelXP = (this.level - 1) * 100;
            const progress = ((this.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;
            xpProgress.querySelector('.progress').style.width = progress + '%';
            xpProgress.querySelector('span:last-child').textContent = `${this.xp}/${nextLevelXP} XP`;
        }
    },
    
    getStreak: function() {
        // Calculate streak from mood entries
        const moodEntries = StorageManager.get('moodEntries', []);
        if (moodEntries.length === 0) return 0;
        
        let streak = 1;
        const sorted = moodEntries.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        for (let i = 1; i < sorted.length; i++) {
            const prevDate = new Date(sorted[i-1].date);
            const currDate = new Date(sorted[i].date);
            const diffDays = Math.floor((prevDate - currDate) / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    },
    
    showAchievementPopup: function(achievement) {
        const popup = document.createElement('div');
        popup.className = 'achievement-popup animate__animated animate__bounceIn';
        popup.innerHTML = `
            <i class="fas ${achievement.icon}"></i>
            <div>
                <h4>Achievement Unlocked!</h4>
                <p>${achievement.name}</p>
                <small>+${achievement.xp} XP</small>
            </div>
        `;
        
        document.body.appendChild(popup);
        
        setTimeout(() => {
            popup.classList.add('animate__fadeOut');
            setTimeout(() => popup.remove(), 500);
        }, 3000);
    }
};

// ==================== BIOMETRIC AUTH ====================
const BiometricAuth = {
    isSupported: function() {
        return window.PublicKeyCredential && 
               window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable &&
               window.PublicKeyCredential.isConditionalMediationAvailable;
    },
    
    authenticate: async function() {
        if (!this.isSupported()) {
            NotificationSystem.show('Biometric authentication not supported on this device', 'error');
            return false;
        }
        
        try {
            // Simulate biometric auth
            const result = await new Promise(resolve => {
                setTimeout(() => {
                    if (confirm('Use biometric authentication? (Simulated)')) {
                        resolve(true);
                    } else {
                        resolve(false);
                    }
                }, 1000);
            });
            
            if (result) {
                NotificationSystem.show('Biometric authentication successful!', 'success');
                return true;
            } else {
                NotificationSystem.show('Biometric authentication failed', 'error');
                return false;
            }
        } catch (e) {
            console.error('Biometric error:', e);
            return false;
        }
    }
};

// ==================== SPEECH RECOGNITION ====================
const SpeechRecognition = {
    recognition: null,
    isListening: false,
    
    init: function() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';
            
            this.setupListeners();
        }
    },
    
    setupListeners: function() {
        if (!this.recognition) return;
        
        this.recognition.onstart = () => {
            this.isListening = true;
            NotificationSystem.show('Listening...', 'info');
        };
        
        this.recognition.onend = () => {
            this.isListening = false;
        };
        
        this.recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(result => result[0].transcript)
                .join('');
            
            this.handleTranscript(transcript);
        };
        
        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.isListening = false;
        };
    },
    
    start: function() {
        if (this.recognition && !this.isListening) {
            this.recognition.start();
        }
    },
    
    stop: function() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    },
    
    handleTranscript: function(transcript) {
        // Update journal input or mood note
        const journalInput = document.getElementById('voiceJournal');
        if (journalInput) {
            journalInput.value = transcript;
        }
    }
};

// ==================== PUSH NOTIFICATIONS ====================
const PushNotifications = {
    isSupported: function() {
        return 'Notification' in window && 'serviceWorker' in navigator;
    },
    
    requestPermission: async function() {
        if (!this.isSupported()) return false;
        
        try {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                NotificationSystem.show('Notifications enabled!', 'success');
                this.scheduleReminders();
                return true;
            }
        } catch (e) {
            console.error('Notification permission error:', e);
        }
        return false;
    },
    
    scheduleReminders: function() {
        // Schedule daily reminder at 9 AM
        const now = new Date();
        const scheduled = new Date(now);
        scheduled.setHours(9, 0, 0, 0);
        
        if (scheduled < now) {
            scheduled.setDate(scheduled.getDate() + 1);
        }
        
        const timeUntilReminder = scheduled - now;
        
        setTimeout(() => {
            this.sendReminder();
            setInterval(() => this.sendReminder(), 24 * 60 * 60 * 1000);
        }, timeUntilReminder);
    },
    
    sendReminder: function() {
        if (Notification.permission === 'granted') {
            new Notification('MindfulSpace Reminder', {
                body: 'How are you feeling today? Take a moment to check in.',
                icon: '/assets/icons/icon-192.png',
                badge: '/assets/icons/badge.png',
                tag: 'daily-reminder'
            });
        }
    }
};

// ==================== DATA EXPORT/IMPORT ====================
const DataManager = {
    exportData: function() {
        const data = {
            user: StorageManager.get('user'),
            moodEntries: StorageManager.get('moodEntries', []),
            journalEntries: StorageManager.get('journalEntries', []),
            achievements: StorageManager.get('achievements'),
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mindfulspace-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        NotificationSystem.show('Data exported successfully!', 'success');
    },
    
    importData: function(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.user) StorageManager.set('user', data.user);
                if (data.moodEntries) StorageManager.set('moodEntries', data.moodEntries);
                if (data.journalEntries) StorageManager.set('journalEntries', data.journalEntries);
                if (data.achievements) StorageManager.set('achievements', data.achievements);
                
                NotificationSystem.show('Data imported successfully!', 'success');
                setTimeout(() => location.reload(), 1500);
            } catch (e) {
                NotificationSystem.show('Invalid backup file', 'error');
            }
        };
        reader.readAsText(file);
    },
    
    clearAllData: function() {
        if (confirm('Are you sure you want to delete ALL your data? This cannot be undone!')) {
            StorageManager.clear();
            localStorage.clear();
            NotificationSystem.show('All data cleared', 'info');
            setTimeout(() => location.reload(), 1500);
        }
    }
};

// ==================== ANALYTICS ====================
const Analytics = {
    trackEvent: function(category, action, label = null) {
        const event = {
            category,
            action,
            label,
            timestamp: new Date().toISOString(),
            userId: AppState.user?.id || 'anonymous'
        };
        
        // Store in local analytics
        const events = StorageManager.get('analytics_events', []);
        events.push(event);
        StorageManager.set('analytics_events', events);
        
        // Send to server if online
        if (navigator.onLine) {
            this.sendToServer(event);
        } else {
            OfflineQueue.add('analytics', event);
        }
    },
    
    sendToServer: function(event) {
        // Simulate sending to analytics server
        console.log('Analytics event:', event);
    }
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    LoadingScreen.show();
    AppState.init();
    ThemeManager.init();
    Typewriter.init();
    CounterAnimation.init();
    ParticlesBackground.init();
    CommunityFeed.init();
    ChartManager.init();
    AchievementSystem.init();
    OfflineQueue.init();
    SpeechRecognition.init();
    
    // Set current year in footer
    const yearElements = document.querySelectorAll('.current-year');
    const currentYear = new Date().getFullYear();
    yearElements.forEach(el => {
        el.textContent = currentYear;
    });
    
    // Check for PWA install
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/service-worker.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker error:', err));
    }
    
    // Track page view
    Analytics.trackEvent('page_view', window.location.pathname);
    
    // Check for first visit
    if (!localStorage.getItem('mindfulspace_visited')) {
        localStorage.setItem('mindfulspace_visited', 'true');
        setTimeout(() => {
            NotificationSystem.show('Welcome to MindfulSpace AI! 👋', 'info', 5000);
        }, 2000);
    }
    
    // Hide loading screen after everything loads
    setTimeout(() => {
        LoadingScreen.hide();
    }, 2000);
});

// ==================== GLOBAL FUNCTIONS ====================

// Auth functions
function openModal(type) {
    const modal = document.getElementById(type + 'Modal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Focus first input
        setTimeout(() => {
            const input = modal.querySelector('input');
            if (input) input.focus();
        }, 100);
    }
}

function closeModal(type) {
    const modal = document.getElementById(type + 'Modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function switchModal(type) {
    closeModal(type === 'login' ? 'signup' : 'login');
    openModal(type);
}

async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe')?.checked;
    
    // Validate
    if (!email || !password) {
        NotificationSystem.show('Please fill in all fields', 'error');
        return;
    }
    
    if (!email.includes('@') || password.length < 6) {
        NotificationSystem.show('Invalid email or password', 'error');
        return;
    }
    
    // Simulate login
    AppState.user = {
        id: Date.now(),
        email: email,
        name: email.split('@')[0],
        avatar: 'assets/images/default-avatar.png',
        loginTime: new Date().toISOString()
    };
    AppState.isLoggedIn = true;
    AppState.saveUser();
    
    closeModal('login');
    AppState.updateUI();
    
    NotificationSystem.show('Login successful! Welcome back! 👋', 'success');
    Analytics.trackEvent('auth', 'login', email);
    
    // Award achievement
    setTimeout(() => {
        AchievementSystem.awardAchievement('first_mood');
    }, 1000);
}

async function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const agreeTerms = document.getElementById('agreeTerms')?.checked;
    
    // Validate
    if (!name || !email || !password) {
        NotificationSystem.show('Please fill in all fields', 'error');
        return;
    }
    
    if (!agreeTerms) {
        NotificationSystem.show('Please agree to the terms', 'error');
        return;
    }
    
    if (password.length < 6) {
        NotificationSystem.show('Password must be at least 6 characters', 'error');
        return;
    }
    
    // Simulate signup
    AppState.user = {
        id: Date.now(),
        email: email,
        name: name,
        avatar: 'assets/images/default-avatar.png',
        joinDate: new Date().toISOString()
    };
    AppState.isLoggedIn = true;
    AppState.saveUser();
    
    closeModal('signup');
    AppState.updateUI();
    
    NotificationSystem.show('Account created successfully! 🎉', 'success');
    Analytics.trackEvent('auth', 'signup', email);
    
    // Request notification permission
    setTimeout(() => {
        PushNotifications.requestPermission();
    }, 2000);
}

function logout() {
    AppState.user = null;
    AppState.isLoggedIn = false;
    localStorage.removeItem('mindfulspace_user');
    AppState.updateUI();
    
    NotificationSystem.show('Logged out successfully', 'info');
    Analytics.trackEvent('auth', 'logout');
}

// Theme functions
function cycleTheme() {
    ThemeManager.cycleTheme();
}

function toggleDarkMode() {
    ThemeManager.applyTheme(ThemeManager.currentTheme === 'dark' ? 'light' : 'dark');
}

// Biometric auth
async function biometricAuth() {
    const success = await BiometricAuth.authenticate();
    if (success) {
        // Auto-fill login form or log in directly
        const email = localStorage.getItem('last_email');
        if (email) {
            document.getElementById('loginEmail').value = email;
            handleLogin(new Event('submit'));
        }
    }
}

// Password visibility toggle
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
    } else {
        input.type = 'password';
    }
}

// Quick actions
function quickMood() {
    if (!AppState.isLoggedIn) {
        openModal('login');
        return;
    }
    window.location.href = 'pages/mood-tracker.html';
}

function quickJournal() {
    if (!AppState.isLoggedIn) {
        openModal('login');
        return;
    }
    window.location.href = 'pages/journal.html';
}

function quickBreathing() {
    openBreathingExercise();
}

function quickChat() {
    if (!AppState.isLoggedIn) {
        openModal('login');
        return;
    }
    window.location.href = 'pages/community.html';
}

// Emergency functions
function openEmergencyModal() {
    const modal = document.getElementById('emergencyModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeEmergencyModal() {
    const modal = document.getElementById('emergencyModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function callNumber(number) {
    window.location.href = `tel:${number}`;
}

function startChat() {
    window.location.href = 'pages/community.html';
}

function findLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                window.open(`https://www.google.com/maps/search/therapist+mental+health/@${latitude},${longitude},15z`);
            },
            (error) => {
                NotificationSystem.show('Please enable location to find nearby help', 'error');
            }
        );
    }
}

// Breathing exercise
function openBreathingExercise() {
    const modal = document.getElementById('breathingModal');
    if (modal) {
        modal.classList.add('active');
    } else {
        createBreathingModal();
    }
}

function createBreathingModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'breathingModal';
    modal.innerHTML = `
        <div class="modal-content glass-effect" style="max-width: 500px; text-align: center;">
            <span class="close" onclick="closeBreathingModal()">&times;</span>
            <h2>Breathing Exercise</h2>
            <div class="breathing-circle" id="breathingCircle">
                Inhale
            </div>
            <p id="breathingInstruction">Breathe in slowly through your nose</p>
            <button class="btn btn-primary" onclick="startBreathing()" id="breathingBtn">Start Exercise</button>
        </div>
    `;
    document.body.appendChild(modal);
    modal.classList.add('active');
}

function closeBreathingModal() {
    const modal = document.getElementById('breathingModal');
    if (modal) {
        modal.classList.remove('active');
        clearInterval(window.breathingInterval);
        resetBreathingExercise();
    }
}

function startBreathing() {
    const circle = document.getElementById('breathingCircle');
    const instruction = document.getElementById('breathingInstruction');
    const btn = document.getElementById('breathingBtn');
    
    if (!circle || !instruction || !btn) return;
    
    btn.textContent = 'Exercise Running';
    btn.disabled = true;
    
    let state = 'inhale';
    
    window.breathingInterval = setInterval(() => {
        if (state === 'inhale') {
            circle.style.transform = 'scale(1.5)';
            circle.textContent = 'Hold';
            instruction.textContent = 'Hold your breath';
            state = 'hold';
        } else if (state === 'hold') {
            circle.style.transform = 'scale(1)';
            circle.textContent = 'Exhale';
            instruction.textContent = 'Breathe out slowly';
            state = 'exhale';
        } else {
            circle.style.transform = 'scale(1)';
            circle.textContent = 'Inhale';
            instruction.textContent = 'Breathe in slowly';
            state = 'inhale';
        }
    }, 4000);
}

function resetBreathingExercise() {
    const circle = document.getElementById('breathingCircle');
    const instruction = document.getElementById('breathingInstruction');
    const btn = document.getElementById('breathingBtn');
    
    if (circle) {
        circle.style.transform = 'scale(1)';
        circle.textContent = 'Inhale';
    }
    if (instruction) {
        instruction.textContent = 'Breathe in slowly through your nose';
    }
    if (btn) {
        btn.textContent = 'Start Exercise';
        btn.disabled = false;
    }
}

// Demo functions
function startAssessment() {
    if (!AppState.isLoggedIn) {
        openModal('signup');
        return;
    }
    window.location.href = 'pages/mood-tracker.html';
}

function watchDemo() {
    // Open demo video modal or page
    alert('Demo video would play here (simulated)');
}

function viewProfile() {
    window.location.href = 'dashboard.html#profile';
}

function viewSettings() {
    window.location.href = 'dashboard.html#settings';
}

function forgotPassword() {
    alert('Password reset link would be sent to your email (simulated)');
}

function showTerms() {
    alert('Terms of Service would be shown here (simulated)');
}

function showPrivacy() {
    alert('Privacy Policy would be shown here (simulated)');
}

function socialLogin(provider) {
    NotificationSystem.show(`Login with ${provider} (simulated)`, 'info');
    // Simulate successful login
    setTimeout(() => {
        handleSignup(new Event('submit'));
    }, 1000);
}

function handleNewsletter(event) {
    event.preventDefault();
    const email = document.getElementById('newsletterEmail').value;
    
    if (email) {
        NotificationSystem.show('Thanks for subscribing! Check your email for confirmation.', 'success');
        document.getElementById('newsletterEmail').value = '';
        
        // Award XP
        AchievementSystem.addXP(10);
        
        Analytics.trackEvent('newsletter', 'subscribe', email);
    }
}

function toggleNotifications() {
    const panel = document.getElementById('notificationsPanel');
    if (panel) {
        panel.classList.toggle('active');
    }
}

function prevTestimonial() {
    // Carousel navigation
    const items = document.querySelectorAll('.carousel-item');
    const active = document.querySelector('.carousel-item.active');
    const currentIndex = Array.from(items).indexOf(active);
    const prevIndex = (currentIndex - 1 + items.length) % items.length;
    
    active.classList.remove('active');
    items[prevIndex].classList.add('active');
}

function nextTestimonial() {
    const items = document.querySelectorAll('.carousel-item');
    const active = document.querySelector('.carousel-item.active');
    const currentIndex = Array.from(items).indexOf(active);
    const nextIndex = (currentIndex + 1) % items.length;
    
    active.classList.remove('active');
    items[nextIndex].classList.add('active');
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K for quick search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        alert('Quick search would open here (simulated)');
    }
    
    // Esc to close modals
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
    
    // ? for help
    if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        alert('Keyboard shortcuts:\n\nCtrl/Cmd + K: Quick search\nEsc: Close modals\n? : Show this help');
    }
});

// Export global functions
window.AppState = AppState;
window.NotificationSystem = NotificationSystem;
window.ThemeManager = ThemeManager;
window.AchievementSystem = AchievementSystem;
window.StorageManager = StorageManager;
window.DataManager = DataManager;
window.Analytics = Analytics;

// Make functions available globally
window.openModal = openModal;
window.closeModal = closeModal;
window.switchModal = switchModal;
window.handleLogin = handleLogin;
window.handleSignup = handleSignup;
window.logout = logout;
window.cycleTheme = cycleTheme;
window.toggleDarkMode = toggleDarkMode;
window.biometricAuth = biometricAuth;
window.togglePassword = togglePassword;
window.quickMood = quickMood;
window.quickJournal = quickJournal;
window.quickBreathing = quickBreathing;
window.quickChat = quickChat;
window.openEmergencyModal = openEmergencyModal;
window.closeEmergencyModal = closeEmergencyModal;
window.callNumber = callNumber;
window.startChat = startChat;
window.findLocation = findLocation;
window.openBreathingExercise = openBreathingExercise;
window.closeBreathingModal = closeBreathingModal;
window.startBreathing = startBreathing;
window.startAssessment = startAssessment;
window.watchDemo = watchDemo;
window.viewProfile = viewProfile;
window.viewSettings = viewSettings;
window.forgotPassword = forgotPassword;
window.showTerms = showTerms;
window.showPrivacy = showPrivacy;
window.socialLogin = socialLogin;
window.handleNewsletter = handleNewsletter;
window.toggleNotifications = toggleNotifications;
window.prevTestimonial = prevTestimonial;
window.nextTestimonial = nextTestimonial;