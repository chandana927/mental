/* ========================================
   MINDFULSPACE AI - ADVANCED AUTHENTICATION
   ======================================== */

const AuthSystem = {
    // User roles and permissions
    roles: {
        user: ['view_own_data', 'create_entries', 'join_community'],
        premium: ['view_own_data', 'create_entries', 'join_community', 'ai_insights', 'export_data'],
        therapist: ['view_assigned', 'respond_community', 'schedule_sessions'],
        admin: ['*']
    },
    
    // Current session
    session: null,
    
    // Initialize auth system
    init: function() {
        this.checkSession();
        this.setupSessionMonitoring();
        this.setupSecurityHeaders();
    },
    
    // Check existing session
    checkSession: function() {
        const sessionData = localStorage.getItem('mindfulspace_session');
        if (sessionData) {
            try {
                const session = JSON.parse(sessionData);
                if (this.isSessionValid(session)) {
                    this.session = session;
                    this.refreshSession();
                } else {
                    this.logout('Session expired');
                }
            } catch (e) {
                console.error('Invalid session data');
                this.logout('Invalid session');
            }
        }
    },
    
    // Validate session
    isSessionValid: function(session) {
        if (!session || !session.expires) return false;
        return new Date(session.expires) > new Date();
    },
    
    // Setup session monitoring
    setupSessionMonitoring: function() {
        setInterval(() => {
            if (this.session && !this.isSessionValid(this.session)) {
                this.logout('Session expired');
                NotificationSystem.show('Your session has expired. Please login again.', 'info');
            }
        }, 60000); // Check every minute
    },
    
    // Setup security headers
    setupSecurityHeaders: function() {
        // Add CSRF token to all forms
        document.querySelectorAll('form').forEach(form => {
            const token = this.generateCSRFToken();
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = '_csrf';
            input.value = token;
            form.appendChild(input);
        });
    },
    
    // Generate CSRF token
    generateCSRFToken: function() {
        return 'csrf_' + Math.random().toString(36).substr(2) + Date.now().toString(36);
    },
    
    // Login with email/password
    login: async function(email, password, remember = false) {
        try {
            // Validate input
            if (!this.validateEmail(email)) {
                throw new Error('Invalid email format');
            }
            if (!this.validatePassword(password)) {
                throw new Error('Password must be at least 8 characters');
            }
            
            // Show loading
            NotificationSystem.show('Logging in...', 'info');
            
            // Simulate API call
            const response = await this.mockAPI('/auth/login', {
                email, password, remember
            });
            
            if (response.success) {
                this.createSession(response.user, remember);
                NotificationSystem.show('Login successful!', 'success');
                
                // Track login
                Analytics.trackEvent('auth', 'login', email);
                
                // Award achievement if first login today
                this.checkDailyLogin();
                
                return true;
            } else {
                throw new Error(response.error || 'Login failed');
            }
        } catch (error) {
            NotificationSystem.show(error.message, 'error');
            return false;
        }
    },
    
    // Register new user
    register: async function(userData) {
        try {
            // Validate all fields
            if (!this.validateName(userData.name)) {
                throw new Error('Name must be at least 2 characters');
            }
            if (!this.validateEmail(userData.email)) {
                throw new Error('Invalid email format');
            }
            if (!this.validatePassword(userData.password)) {
                throw new Error('Password must be at least 8 characters with uppercase, lowercase, and number');
            }
            if (userData.password !== userData.confirmPassword) {
                throw new Error('Passwords do not match');
            }
            
            // Check if user exists (simulated)
            const existing = await this.checkUserExists(userData.email);
            if (existing) {
                throw new Error('User already exists');
            }
            
            // Show loading
            NotificationSystem.show('Creating account...', 'info');
            
            // Hash password (simulated)
            const hashedPassword = await this.hashPassword(userData.password);
            
            // Create user object
            const user = {
                id: 'user_' + Date.now(),
                name: userData.name,
                email: userData.email,
                role: 'user',
                createdAt: new Date().toISOString(),
                verified: false,
                preferences: {
                    theme: 'light',
                    notifications: true,
                    privacy: 'public'
                },
                stats: {
                    entries: 0,
                    streak: 0,
                    lastActive: new Date().toISOString()
                }
            };
            
            // Simulate API call
            const response = await this.mockAPI('/auth/register', { user, password: hashedPassword });
            
            if (response.success) {
                // Send verification email (simulated)
                this.sendVerificationEmail(user.email);
                
                // Create session
                this.createSession(user, userData.remember || false);
                
                NotificationSystem.show('Account created! Please verify your email.', 'success');
                
                // Track registration
                Analytics.trackEvent('auth', 'register', user.email);
                
                // Award welcome achievement
                AchievementSystem.awardAchievement('welcome');
                
                return true;
            } else {
                throw new Error(response.error || 'Registration failed');
            }
        } catch (error) {
            NotificationSystem.show(error.message, 'error');
            return false;
        }
    },
    
    // Social login (OAuth)
    socialLogin: async function(provider) {
        try {
            NotificationSystem.show(`Connecting to ${provider}...`, 'info');
            
            // Simulate OAuth flow
            const response = await this.mockAPI(`/auth/${provider}`, {});
            
            if (response.success) {
                this.createSession(response.user, true);
                NotificationSystem.show(`Logged in with ${provider}!`, 'success');
                
                // Check if new user
                if (response.isNewUser) {
                    AchievementSystem.awardAchievement('welcome');
                }
                
                return true;
            }
        } catch (error) {
            NotificationSystem.show(`Login with ${provider} failed`, 'error');
            return false;
        }
    },
    
    // Biometric authentication
    biometricLogin: async function() {
        if (!BiometricAuth.isSupported()) {
            NotificationSystem.show('Biometric auth not supported', 'error');
            return false;
        }
        
        try {
            NotificationSystem.show('Scanning...', 'info');
            
            const authenticated = await BiometricAuth.authenticate();
            
            if (authenticated) {
                // Get user associated with biometric
                const userId = localStorage.getItem('biometric_user');
                if (userId) {
                    const user = await this.getUserById(userId);
                    this.createSession(user, true);
                    NotificationSystem.show('Biometric login successful!', 'success');
                    return true;
                }
            }
        } catch (error) {
            NotificationSystem.show('Biometric login failed', 'error');
            return false;
        }
    },
    
    // Two-factor authentication
    setup2FA: async function() {
        try {
            // Generate secret
            const secret = this.generate2FASecret();
            
            // Show QR code (simulated)
            const qrUrl = `https://chart.googleapis.com/chart?chs=200x200&cht=qr&chl=otpauth://totp/MindfulSpace:${this.session.user.email}?secret=${secret}&issuer=MindfulSpace`;
            
            // Create modal for 2FA setup
            this.show2FAModal(qrUrl, secret);
            
            return true;
        } catch (error) {
            NotificationSystem.show('Failed to setup 2FA', 'error');
            return false;
        }
    },
    
    // Verify 2FA code
    verify2FA: async function(code) {
        // Simulate verification
        return code.length === 6 && !isNaN(code);
    },
    
    // Create user session
    createSession: function(user, remember = false) {
        const expires = remember 
            ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
            : new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        
        this.session = {
            user: user,
            token: this.generateToken(),
            expires: expires.toISOString(),
            createdAt: new Date().toISOString()
        };
        
        localStorage.setItem('mindfulspace_session', JSON.stringify(this.session));
        AppState.user = user;
        AppState.isLoggedIn = true;
        AppState.updateUI();
        
        // Update last active
        this.updateLastActive();
    },
    
    // Refresh session
    refreshSession: function() {
        if (this.session) {
            const expires = new Date(this.session.expires);
            const now = new Date();
            
            // Refresh if less than 1 hour remaining
            if (expires - now < 60 * 60 * 1000) {
                this.session.expires = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
                localStorage.setItem('mindfulspace_session', JSON.stringify(this.session));
            }
        }
    },
    
    // Logout
    logout: async function(reason = 'User logout') {
        try {
            // Call logout API (simulated)
            if (this.session) {
                await this.mockAPI('/auth/logout', { 
                    token: this.session.token,
                    reason 
                });
            }
        } catch (error) {
            console.error('Logout API error:', error);
        } finally {
            // Clear session
            this.session = null;
            localStorage.removeItem('mindfulspace_session');
            
            // Update app state
            AppState.user = null;
            AppState.isLoggedIn = false;
            AppState.updateUI();
            
            NotificationSystem.show('Logged out successfully', 'info');
            
            // Redirect if on protected page
            const protectedPages = ['/pages/mood-tracker.html', '/pages/journal.html', '/pages/community.html'];
            if (protectedPages.some(page => window.location.pathname.endsWith(page))) {
                setTimeout(() => {
                    window.location.href = '/index.html';
                }, 1000);
            }
        }
    },
    
    // Password reset
    requestPasswordReset: async function(email) {
        if (!this.validateEmail(email)) {
            NotificationSystem.show('Invalid email format', 'error');
            return false;
        }
        
        try {
            await this.mockAPI('/auth/reset-password', { email });
            NotificationSystem.show('Password reset link sent to your email', 'success');
            return true;
        } catch (error) {
            NotificationSystem.show('Failed to send reset link', 'error');
            return false;
        }
    },
    
    // Reset password with token
    resetPassword: async function(token, newPassword) {
        if (!this.validatePassword(newPassword)) {
            NotificationSystem.show('Invalid password format', 'error');
            return false;
        }
        
        try {
            await this.mockAPI('/auth/confirm-reset', { token, newPassword });
            NotificationSystem.show('Password reset successfully', 'success');
            return true;
        } catch (error) {
            NotificationSystem.show('Failed to reset password', 'error');
            return false;
        }
    },
    
    // Change password
    changePassword: async function(oldPassword, newPassword) {
        if (!this.session) {
            NotificationSystem.show('Not logged in', 'error');
            return false;
        }
        
        if (!this.validatePassword(newPassword)) {
            NotificationSystem.show('Invalid new password format', 'error');
            return false;
        }
        
        try {
            await this.mockAPI('/auth/change-password', {
                userId: this.session.user.id,
                oldPassword,
                newPassword
            });
            
            NotificationSystem.show('Password changed successfully', 'success');
            return true;
        } catch (error) {
            NotificationSystem.show('Failed to change password', 'error');
            return false;
        }
    },
    
    // Email verification
    sendVerificationEmail: function(email) {
        console.log(`Verification email sent to ${email}`);
        // Simulate email sending
    },
    
    verifyEmail: async function(token) {
        try {
            await this.mockAPI('/auth/verify-email', { token });
            
            if (this.session) {
                this.session.user.verified = true;
                localStorage.setItem('mindfulspace_session', JSON.stringify(this.session));
            }
            
            NotificationSystem.show('Email verified successfully!', 'success');
            AchievementSystem.awardAchievement('verified');
            
            return true;
        } catch (error) {
            NotificationSystem.show('Email verification failed', 'error');
            return false;
        }
    },
    
    // Check daily login for streak
    checkDailyLogin: function() {
        if (!this.session) return;
        
        const lastLogin = localStorage.getItem('last_login');
        const today = new Date().toDateString();
        
        if (lastLogin !== today) {
            // Update streak
            let streak = parseInt(localStorage.getItem('login_streak') || '0');
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastLogin === yesterday.toDateString()) {
                streak++;
            } else {
                streak = 1;
            }
            
            localStorage.setItem('login_streak', streak.toString());
            localStorage.setItem('last_login', today);
            
            // Award streak achievements
            if (streak === 7) {
                AchievementSystem.awardAchievement('week_streak');
            } else if (streak === 30) {
                AchievementSystem.awardAchievement('month_streak');
            }
        }
    },
    
    // Update last active timestamp
    updateLastActive: function() {
        if (this.session) {
            this.session.user.stats.lastActive = new Date().toISOString();
            localStorage.setItem('mindfulspace_session', JSON.stringify(this.session));
        }
    },
    
    // Check if user exists
    checkUserExists: async function(email) {
        // Simulate API call
        return new Promise(resolve => {
            setTimeout(() => {
                // Check if email exists in localStorage (simulated)
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                resolve(users.some(u => u.email === email));
            }, 500);
        });
    },
    
    // Get user by ID
    getUserById: async function(userId) {
        // Simulate API call
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        return users.find(u => u.id === userId);
    },
    
    // Generate random token
    generateToken: function() {
        return 'token_' + Math.random().toString(36).substr(2) + Date.now().toString(36);
    },
    
    // Generate 2FA secret
    generate2FASecret: function() {
        return Math.random().toString(36).substr(2, 16).toUpperCase();
    },
    
    // Hash password (simulated)
    hashPassword: async function(password) {
        // In real app, use bcrypt or similar
        return btoa(password + '_salt');
    },
    
    // Validate email
    validateEmail: function(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },
    
    // Validate password strength
    validatePassword: function(password) {
        // At least 8 chars, 1 uppercase, 1 lowercase, 1 number
        const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
        return re.test(password);
    },
    
    // Validate name
    validateName: function(name) {
        return name && name.length >= 2;
    },
    
    // Check permissions
    hasPermission: function(permission) {
        if (!this.session) return false;
        
        const role = this.session.user.role;
        const permissions = this.roles[role];
        
        if (!permissions) return false;
        if (permissions.includes('*')) return true;
        
        return permissions.includes(permission);
    },
    
    // Show 2FA setup modal
    show2FAModal: function(qrUrl, secret) {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = '2faModal';
        modal.innerHTML = `
            <div class="modal-content glass-effect">
                <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
                <h2>Set Up Two-Factor Authentication</h2>
                
                <div style="text-align: center; margin: 2rem 0;">
                    <img src="${qrUrl}" alt="2FA QR Code" style="width: 200px; height: 200px;">
                </div>
                
                <p style="margin-bottom: 1rem;">Scan this QR code with Google Authenticator or enter this code manually:</p>
                
                <div class="code-box" style="
                    background: var(--glass-bg);
                    padding: 1rem;
                    border-radius: var(--radius-md);
                    font-family: monospace;
                    font-size: 1.2rem;
                    text-align: center;
                    margin: 1rem 0;
                ">
                    ${secret}
                </div>
                
                <div class="form-group">
                    <label for="verifyCode">Enter verification code</label>
                    <input type="text" id="verifyCode" placeholder="000000" maxlength="6">
                </div>
                
                <button class="btn btn-primary btn-full" onclick="AuthSystem.verify2FASetup()">
                    Verify and Enable
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
    },
    
    // Verify 2FA setup
    verify2FASetup: async function() {
        const code = document.getElementById('verifyCode').value;
        const verified = await this.verify2FA(code);
        
        if (verified) {
            NotificationSystem.show('2FA enabled successfully!', 'success');
            document.getElementById('2faModal').remove();
            
            // Save 2FA status
            if (this.session) {
                this.session.user.twoFactorEnabled = true;
                localStorage.setItem('mindfulspace_session', JSON.stringify(this.session));
            }
        } else {
            NotificationSystem.show('Invalid verification code', 'error');
        }
    },
    
    // Mock API for simulation
    mockAPI: function(endpoint, data) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate success for demo
                if (endpoint.includes('login') || endpoint.includes('register')) {
                    resolve({
                        success: true,
                        user: {
                            id: 'user_' + Date.now(),
                            name: data.name || data.email.split('@')[0],
                            email: data.email || 'user@example.com',
                            role: 'user'
                        }
                    });
                } else {
                    resolve({ success: true });
                }
            }, 1000);
        });
    }
};

// Initialize auth system
AuthSystem.init();

// Export for global use
window.AuthSystem = AuthSystem;