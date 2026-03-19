/* ========================================
   MINDFULSPACE AI - MACHINE LEARNING INTEGRATION
   ======================================== */

const AISystem = {
    model: null,
    isReady: false,
    sentimentModel: null,
    
    // Initialize AI system
    init: async function() {
        try {
            await this.loadModels();
            this.setupListeners();
            console.log('AI System initialized');
        } catch (error) {
            console.error('AI initialization failed:', error);
        }
    },
    
    // Load ML models
    loadModels: async function() {
        try {
            // Load sentiment analysis model (simulated)
            this.sentimentModel = {
                predict: (text) => {
                    // Simple rule-based sentiment for demo
                    const positive = ['happy', 'good', 'great', 'excellent', 'amazing', 'love', 'wonderful'];
                    const negative = ['sad', 'bad', 'awful', 'terrible', 'hate', 'depressed', 'anxious'];
                    
                    const words = text.toLowerCase().split(/\s+/);
                    let score = 0;
                    
                    words.forEach(word => {
                        if (positive.includes(word)) score++;
                        if (negative.includes(word)) score--;
                    });
                    
                    return {
                        score: score / words.length,
                        sentiment: score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral',
                        confidence: 0.7 + Math.random() * 0.3
                    };
                }
            };
            
            this.isReady = true;
            
        } catch (error) {
            console.error('Model loading failed:', error);
            this.isReady = false;
        }
    },
    
    // Setup event listeners for AI features
    setupListeners: function() {
        // Listen for journal entries
        document.addEventListener('journalSaved', (e) => {
            this.analyzeJournalEntry(e.detail);
        });
        
        // Listen for mood entries
        document.addEventListener('moodSaved', (e) => {
            this.generateInsights(e.detail);
        });
    },
    
    // Analyze journal entry sentiment
    analyzeJournalEntry: async function(entry) {
        if (!this.isReady) return;
        
        try {
            const sentiment = this.sentimentModel.predict(entry.content);
            
            // Store sentiment analysis
            const analysis = {
                entryId: entry.id,
                timestamp: new Date().toISOString(),
                ...sentiment
            };
            
            localStorage.setItem(sentiment_${entry.id}, JSON.stringify(analysis));
            
            // Trigger insights
            this.generateJournalInsights(entry, sentiment);
            
        } catch (error) {
            console.error('Sentiment analysis failed:', error);
        }
    },
    
    // Generate personalized insights
    generateInsights: function(moodEntry) {
        const insights = [];
        
        // Pattern-based insights
        const recentMoods = this.getRecentMoods();
        
        if (recentMoods.length >= 7) {
            const trend = this.calculateTrend(recentMoods);
            
            if (trend > 0.5) {
                insights.push({
                    type: 'positive',
                    message: 'Your mood is improving! Keep up the good habits! 🌟',
                    icon: 'fa-chart-line'
                });
            } else if (trend < -0.5) {
                insights.push({
                    type: 'warning',
                    message: 'I notice your mood has been declining. Would you like to try some coping strategies? 🤗',
                    icon: 'fa-heart'
                });
            }
        }
        
        // Time-based insights
        const hour = new Date().getHours();
        if (hour >= 22 || hour <= 5) {
            insights.push({
                type: 'info',
                message: 'Late night tracking. Remember that good sleep is crucial for mental health. 😴',
                icon: 'fa-moon'
            });
        }
        
        // Activity correlations
        if (moodEntry.activities && moodEntry.activities.length > 0) {
            const correlations = this.findCorrelations(moodEntry.activities);
            if (correlations.length > 0) {
                insights.push({
                    type: 'insight',
                    message: Activities that improve your mood: ${correlations.join(', ')},
                    icon: 'fa-lightbulb'
                });
            }
        }
        
        // Store insights
        this.saveInsights(insights);
        
        // Show notification if there are important insights
        if (insights.length > 0 && insights[0].type === 'warning') {
            NotificationSystem.show(insights[0].message, 'info', 10000);
        }
        
        return insights;
    },
    
    // Generate journal-specific insights
    generateJournalInsights: function(entry, sentiment) {
        const insights = [];
        
        // Sentiment-based insights
        if (sentiment.sentiment === 'negative' && sentiment.score < -0.5) {
            insights.push({
                type: 'support',
                message: 'I notice you\'re expressing difficult emotions. Remember that it\'s okay to feel this way. Would you like to try a grounding exercise?',
                icon: 'fa-hand-holding-heart',
                action: 'grounding'
            });
        }
        
        // Topic extraction (simulated)
        const topics = this.extractTopics(entry.content);
        if (topics.includes('anxiety')) {
            insights.push({
                type: 'resource',
                message: 'You mentioned anxiety. Here are some breathing exercises that might help.',
                icon: 'fa-lungs',
                action: 'breathing'
            });
        }
        
        if (topics.includes('sleep')) {
            insights.push({
                type: 'tip',
                message: 'Sleep concerns? Try our sleep meditation guide.',
                icon: 'fa-moon',
                action: 'sleep'
            });
        }
        
        // Gratitude prompts
        if (sentiment.sentiment === 'negative') {
            insights.push({
                type: 'prompt',
                message: 'What\'s one small thing you\'re grateful for today?',
                icon: 'fa-heart',
                action: 'gratitude'
            });
        }
        
        // Display insights in journal page
        this.displayJournalInsights(insights);
    },
    
    // Predict future mood
    predictMood: function(days = 7) {
        const recentMoods = this.getRecentMoods(30);
        
        if (recentMoods.length < 7) {
            return null;
        }
        
        // Simple moving average for prediction
        const predictions = [];
        let lastValue = recentMoods[recentMoods.length - 1];
        
        for (let i = 0; i < days; i++) {
            // Add some randomness and trend
            const trend = this.calculateTrend(recentMoods.slice(-14));
            const random = (Math.random() - 0.5) * 0.5;
            const nextValue = lastValue + trend * 0.1 + random;
            
            predictions.push(Math.max(1, Math.min(5, nextValue)));
            lastValue = predictions[predictions.length - 1];
        }
        
        return {
            predictions,
            confidence: 0.7 + Math.random() * 0.2,
            factors: this.getMoodFactors()
        };
    },
    
    // Calculate trend
    calculateTrend: function(moods) {
        if (moods.length < 2) return 0;
        
        const x = Array.from({ length: moods.length }, (_, i) => i);
        const y = moods;
        
        // Linear regression slope
        const n = moods.length;
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((a, _, i) => a + x[i] * y[i], 0);
        const sumX2 = x.reduce((a, b) => a + b * b, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        
        return slope;
    },
    
    // Find correlations between activities and mood
    findCorrelations: function(activities) {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_moodEntries')) || [];
        const correlations = [];
        
        activities.forEach(activity => {
            const withActivity = entries.filter(e => e.activities?.includes(activity));
            const withoutActivity = entries.filter(e => !e.activities?.includes(activity));
            
            if (withActivity.length >= 3 && withoutActivity.length >= 3) {
                const avgWith = withActivity.reduce((sum, e) => sum + e.value, 0) / withActivity.length;
                const avgWithout = withoutActivity.reduce((sum, e) => sum + e.value, 0) / withoutActivity.length;
                
                if (avgWith - avgWithout > 0.5) {
                    correlations.push(activity);
                }
            }
        });
        
        return correlations;
    },
    
    // Extract topics from text (simulated)
    extractTopics: function(text) {
        const topics = [];
        const keywords = {
            anxiety: ['anxious', 'anxiety', 'worry', 'panic', 'stress'],
            depression: ['sad', 'depressed', 'hopeless', 'empty'],
            sleep: ['sleep', 'tired', 'insomnia', 'rest'],
            relationships: ['friend', 'family', 'partner', 'relationship'],
            work: ['work', 'job', 'career', 'office'],
            health: ['health', 'exercise', 'diet', 'weight']
        };
        
        const words = text.toLowerCase();
        
        Object.entries(keywords).forEach(([topic, keywords]) => {
            if (keywords.some(keyword => words.includes(keyword))) {
                topics.push(topic);
            }
        });
        
        return topics;
    },
    
    // Get recent moods
    getRecentMoods: function(count = 7) {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_moodEntries')) || [];
        return entries
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, count)
            .map(e => e.value || 3);
    },
    
    // Get mood factors
    getMoodFactors: function() {
        return {
            sleep: Math.random() * 100,
            exercise: Math.random() * 100,
            social: Math.random() * 100,
            stress: Math.random() * 100
        };
    },
    
    // Save insights to localStorage
    saveInsights: function(insights) {
        const existing = JSON.parse(localStorage.getItem('mindfulspace_insights')) || [];
        const newInsights = insights.map(insight => ({
            ...insight,
            id: Date.now() + Math.random(),
            timestamp: new Date().toISOString(),
            read: false
        }));
        
        localStorage.setItem('mindfulspace_insights', JSON.stringify([...newInsights, ...existing].slice(0, 20)));
    },
    
    // Display journal insights
    displayJournalInsights: function(insights) {
        const container = document.getElementById('aiInsights');
        if (!container) return;
        
        if (insights.length === 0) {
            container.style.display = 'none';
            return;
        }
        
        container.style.display = 'block';
        container.innerHTML = `
            <div class="ai-insights-header">
                <i class="fas fa-robot"></i>
                <h3>AI Insights</h3>
            </div>
            <div class="ai-insights-list">
                ${insights.map(insight => `
                    <div class="ai-insight-item insight-${insight.type}" onclick="AISystem.handleInsightAction('${insight.action}')">
                        <i class="fas ${insight.icon}"></i>
                        <div>
                            <p>${insight.message}</p>
                            ${insight.action ? '<small>Click for more</small>' : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },
    
    // Handle insight actions
    handleInsightAction: function(action) {
        switch(action) {
            case 'grounding':
                if (typeof openGrounding === 'function') openGrounding();
                break;
            case 'breathing':
                if (typeof openBreathingExercise === 'function') openBreathingExercise();
                break;
            case 'sleep':
                window.location.href = 'resources.html#sleep';
                break;
            case 'gratitude':
                if (typeof openGratitude === 'function') openGratitude();
                break;
        }
    },
    
    // Get personalized recommendations
    getRecommendations: function() {
        const recentMoods = this.getRecentMoods();
        const avgMood = recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length;
        
        const recommendations = [];
        
        if (avgMood < 3) {
            recommendations.push({
                title: 'Guided Meditation',
                description: 'Try this 5-minute meditation for anxiety relief',
                icon: 'fa-brain',
                link: 'resources.html#meditation'
            });
        }
        
        if (recentMoods[recentMoods.length - 1] < recentMoods[0]) {
            recommendations.push({
                title: 'Mood Boosting Activities',
                description: 'Activities that helped others improve their mood',
                icon: 'fa-smile',
                link: 'resources.html#activities'
            });
        }
        
        // Activity-based recommendations
        const activities = JSON.parse(localStorage.getItem('mindfulspace_activities')) || [];
        if (activities.length > 0) {
            const leastDone = this.findLeastDoneActivity(activities);
            recommendations.push({
                title: 'Try Something New',
                description: You haven't tried ${leastDone} recently. Give it a go!,
                icon: 'fa-star',
                link: 'resources.html#activities'
            });
        }
        
        return recommendations;
    },
    
    // Find least done activity
    findLeastDoneActivity: function(activities) {
        const counts = {};
        activities.forEach(a => counts[a] = (counts[a] || 0) + 1);
        
        return Object.entries(counts)
            .sort((a, b) => a[1] - b[1])
            .map(([activity]) => activity)[0] || 'meditation';
    },
    
    // Crisis detection
    detectCrisis: function(text) {
        const crisisKeywords = [
            'suicide', 'kill myself', 'end my life', 'want to die',
            'hurt myself', 'self-harm', 'cut myself', 'no reason to live'
        ];
        
        const text_lower = text.toLowerCase();
        
        for (const keyword of crisisKeywords) {
            if (text_lower.includes(keyword)) {
                return {
                    detected: true,
                    keyword: keyword,
                    severity: 'high'
                };
            }
        }
        
        return { detected: false };
    }
};

// Initialize AI system
AISystem.init();

// Export for global use
window.AISystem = AISystem;