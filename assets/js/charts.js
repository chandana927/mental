/* ========================================
   MINDFULSPACE AI - ADVANCED CHARTS & ANALYTICS
   ======================================== */

const ChartSystem = {
    charts: {},
    colors: {
        primary: '#6c5ce7',
        secondary: '#00cec9',
        success: '#00b894',
        warning: '#fdcb6e',
        danger: '#d63031',
        purple: '#a29bfe',
        pink: '#fd79a8',
        gradients: [
            ['#6c5ce7', '#a29bfe'],
            ['#00cec9', '#81ecec'],
            ['#fd79a8', '#fdcb6e'],
            ['#00b894', '#55efc4'],
            ['#0984e3', '#74b9ff']
        ]
    },
    
    // Initialize all charts
    init: function() {
        this.createMoodTimeline();
        this.createMoodDistribution();
        this.createWeeklyPattern();
        this.createActivityHeatmap();
        this.createCorrelationMatrix();
        this.createPredictionChart();
        this.createStreakChart();
        this.createWordCloud();
    },
    
    // Mood timeline chart
    createMoodTimeline: function() {
        const ctx = document.getElementById('moodTimeline');
        if (!ctx) return;
        
        const data = this.getMoodData();
        
        this.charts.timeline = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Mood Level',
                    data: data.values,
                    borderColor: this.colors.primary,
                    backgroundColor: this.createGradient(ctx, 'primary'),
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: this.colors.primary,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const moodLabels = ['Anxious', 'Sad', 'Okay', 'Happy', 'Amazing'];
                                return `Mood: ${moodLabels[context.raw - 1] || context.raw}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 5,
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    },
    
    // Mood distribution pie chart
    createMoodDistribution: function() {
        const ctx = document.getElementById('moodDistribution');
        if (!ctx) return;
        
        const distribution = this.getMoodDistribution();
        
        this.charts.distribution = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Amazing', 'Happy', 'Okay', 'Sad', 'Anxious'],
                datasets: [{
                    data: distribution,
                    backgroundColor: [
                        this.colors.success,
                        this.colors.primary,
                        this.colors.secondary,
                        this.colors.warning,
                        this.colors.danger
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { usePointStyle: true }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const total = distribution.reduce((a, b) => a + b, 0);
                                const percentage = ((context.raw / total) * 100).toFixed(1);
                                return `${context.label}: ${context.raw} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    },
    
    // Weekly pattern radar chart
    createWeeklyPattern: function() {
        const ctx = document.getElementById('weeklyPattern');
        if (!ctx) return;
        
        const weeklyData = this.getWeeklyAverages();
        
        this.charts.weekly = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Average Mood',
                    data: weeklyData,
                    backgroundColor: 'rgba(108, 92, 231, 0.2)',
                    borderColor: this.colors.primary,
                    pointBackgroundColor: this.colors.primary,
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: this.colors.primary
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 5,
                        ticks: { stepSize: 1 }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    },
    
    // Activity heatmap (calendar view)
    createActivityHeatmap: function() {
        const container = document.getElementById('activityHeatmap');
        if (!container) return;
        
        const activities = this.getActivityData();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        let html = '<div class="heatmap-container">';
        
        months.forEach(month => {
            html += `
                <div class="heatmap-month">
                    <div class="heatmap-month-label">${month}</div>
                    <div class="heatmap-grid">
            `;
            
            // Generate 30-31 days per month
            for (let i = 1; i <= 30; i++) {
                const value = Math.random(); // Simulate activity level
                const intensity = Math.floor(value * 5);
                html += `
                    <div class="heatmap-cell intensity-${intensity}" 
                         title="${month} ${i}: ${Math.floor(value * 100)}% activity">
                    </div>
                `;
            }
            
            html += '</div></div>';
        });
        
        html += '</div>';
        
        // Add styles if not present
        if (!document.getElementById('heatmap-styles')) {
            const styles = document.createElement('style');
            styles.id = 'heatmap-styles';
            styles.textContent = `
                .heatmap-container {
                    padding: 1rem;
                }
                .heatmap-month {
                    margin-bottom: 1.5rem;
                }
                .heatmap-month-label {
                    font-size: 0.9rem;
                    color: var(--dark-2);
                    margin-bottom: 0.5rem;
                }
                .heatmap-grid {
                    display: grid;
                    grid-template-columns: repeat(7, 1fr);
                    gap: 4px;
                }
                .heatmap-cell {
                    width: 100%;
                    aspect-ratio: 1;
                    border-radius: 4px;
                    transition: transform 0.2s;
                    cursor: pointer;
                }
                .heatmap-cell:hover {
                    transform: scale(1.2);
                }
                .intensity-0 { background: #f0f0f0; }
                .intensity-1 { background: #c7e9c0; }
                .intensity-2 { background: #a1d99b; }
                .intensity-3 { background: #74c476; }
                .intensity-4 { background: #31a354; }
                .intensity-5 { background: #006d2c; }
                
                [data-theme="dark"] .intensity-0 { background: #2d2d2d; }
                [data-theme="dark"] .intensity-1 { background: #1e3a2e; }
                [data-theme="dark"] .intensity-2 { background: #2d6a4f; }
            `;
            document.head.appendChild(styles);
        }
        
        container.innerHTML = html;
    },
    
    // Correlation matrix between activities and mood
    createCorrelationMatrix: function() {
        const ctx = document.getElementById('correlationMatrix');
        if (!ctx) return;
        
        const correlations = this.getCorrelations();
        
        this.charts.correlation = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Exercise', 'Meditation', 'Social', 'Nature', 'Creative', 'Rest'],
                datasets: [{
                    label: 'Correlation with Mood',
                    data: correlations,
                    backgroundColor: correlations.map(value => 
                        value > 0 ? this.colors.success : this.colors.danger
                    ),
                    borderRadius: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const value = context.raw;
                                const strength = Math.abs(value) * 100;
                                return `${context.label}: ${strength.toFixed(1)}% ${value > 0 ? 'positive' : 'negative'} correlation`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        min: -1,
                        max: 1,
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    }
                }
            }
        });
    },
    
    // AI prediction chart
    createPredictionChart: function() {
        const ctx = document.getElementById('predictionChart');
        if (!ctx) return;
        
        const predictions = this.getPredictions();
        
        this.charts.prediction = new Chart(ctx, {
            type: 'line',
            data: {
                labels: predictions.labels,
                datasets: [
                    {
                        label: 'Historical',
                        data: predictions.historical,
                        borderColor: this.colors.primary,
                        backgroundColor: 'transparent',
                        tension: 0.4
                    },
                    {
                        label: 'Predicted',
                        data: predictions.predicted,
                        borderColor: this.colors.secondary,
                        borderDash: [5, 5],
                        backgroundColor: 'transparent',
                        tension: 0.4
                    },
                    {
                        label: 'Confidence Interval',
                        data: predictions.upperBound,
                        borderColor: 'transparent',
                        backgroundColor: 'rgba(108, 92, 231, 0.1)',
                        fill: '+1'
                    },
                    {
                        label: 'Confidence Interval',
                        data: predictions.lowerBound,
                        borderColor: 'transparent',
                        backgroundColor: 'rgba(108, 92, 231, 0.1)',
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: { mode: 'index', intersect: false }
                }
            }
        });
    },
    
    // Streak chart
    createStreakChart: function() {
        const ctx = document.getElementById('streakChart');
        if (!ctx) return;
        
        const streakData = this.getStreakData();
        
        this.charts.streak = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: streakData.labels,
                datasets: [{
                    label: 'Streak Length',
                    data: streakData.values,
                    backgroundColor: this.createGradient(ctx, 'streak'),
                    borderRadius: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                }
            }
        });
    },
    
    // Word cloud for journal entries
    createWordCloud: function() {
        const container = document.getElementById('wordCloud');
        if (!container) return;
        
        const words = this.getWordFrequency();
        const maxSize = 40;
        const minSize = 12;
        const maxCount = Math.max(...words.map(w => w.count));
        
        let html = '<div class="word-cloud">';
        
        words.forEach(word => {
            const size = minSize + (word.count / maxCount) * (maxSize - minSize);
            const rotation = Math.random() * 30 - 15;
            const color = this.colors.gradients[Math.floor(Math.random() * this.colors.gradients.length)];
            
            html += `
                <span class="word-cloud-item" 
                      style="font-size: ${size}px; 
                             transform: rotate(${rotation}deg);
                             background: linear-gradient(135deg, ${color[0]}, ${color[1]});
                             -webkit-background-clip: text;
                             -webkit-text-fill-color: transparent;">
                    ${word.text}
                </span>
            `;
        });
        
        html += '</div>';
        
        // Add styles
        if (!document.getElementById('wordcloud-styles')) {
            const styles = document.createElement('style');
            styles.id = 'wordcloud-styles';
            styles.textContent = `
                .word-cloud {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.5rem 1rem;
                    padding: 2rem;
                    min-height: 300px;
                    align-items: center;
                    justify-content: center;
                }
                .word-cloud-item {
                    display: inline-block;
                    cursor: pointer;
                    transition: transform 0.3s;
                }
                .word-cloud-item:hover {
                    transform: scale(1.1) !important;
                }
            `;
            document.head.appendChild(styles);
        }
        
        container.innerHTML = html;
    },
    
    // Create gradient
    createGradient: function(ctx, type) {
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        
        switch(type) {
            case 'primary':
                gradient.addColorStop(0, this.colors.primary);
                gradient.addColorStop(1, this.colors.secondary);
                break;
            case 'streak':
                gradient.addColorStop(0, this.colors.success);
                gradient.addColorStop(1, this.colors.primary);
                break;
            default:
                gradient.addColorStop(0, this.colors.primary);
                gradient.addColorStop(1, 'rgba(108, 92, 231, 0.1)');
        }
        
        return gradient;
    },
    
    // Get mood data from localStorage
    getMoodData: function() {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_moodEntries')) || [];
        const last30 = entries.slice(0, 30).reverse();
        
        return {
            labels: last30.map(e => new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
            values: last30.map(e => e.value || 3)
        };
    },
    
    // Get mood distribution
    getMoodDistribution: function() {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_moodEntries')) || [];
        const distribution = [0, 0, 0, 0, 0];
        
        entries.forEach(entry => {
            if (entry.value >= 1 && entry.value <= 5) {
                distribution[entry.value - 1]++;
            }
        });
        
        return distribution;
    },
    
    // Get weekly averages
    getWeeklyAverages: function() {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_moodEntries')) || [];
        const weekly = [0, 0, 0, 0, 0, 0, 0];
        const counts = [0, 0, 0, 0, 0, 0, 0];
        
        entries.forEach(entry => {
            const day = new Date(entry.date).getDay();
            weekly[day] += entry.value || 3;
            counts[day]++;
        });
        
        return weekly.map((sum, i) => counts[i] ? sum / counts[i] : 0);
    },
    
    // Get correlations between activities and mood
    getCorrelations: function() {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_moodEntries')) || [];
        const activities = ['exercise', 'meditate', 'social', 'nature', 'creative', 'rest'];
        
        return activities.map(activity => {
            const withActivity = entries.filter(e => e.activities?.includes(activity));
            const withoutActivity = entries.filter(e => !e.activities?.includes(activity));
            
            if (withActivity.length === 0 || withoutActivity.length === 0) return 0;
            
            const avgWith = withActivity.reduce((sum, e) => sum + (e.value || 3), 0) / withActivity.length;
            const avgWithout = withoutActivity.reduce((sum, e) => sum + (e.value || 3), 0) / withoutActivity.length;
            
            return (avgWith - avgWithout) / 5; // Normalize to -1 to 1
        });
    },
    
    // Get predictions
    getPredictions: function() {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_moodEntries')) || [];
        const historical = entries.slice(0, 14).reverse().map(e => e.value || 3);
        
        // Simple linear regression for demo
        const predictions = [];
        const upperBound = [];
        const lowerBound = [];
        
        for (let i = 0; i < 7; i++) {
            const pred = 3 + Math.sin(i) * 0.5; // Simulated prediction
            predictions.push(pred);
            upperBound.push(pred + 0.5);
            lowerBound.push(pred - 0.5);
        }
        
        return {
            labels: ['-14', '-13', '-12', '-11', '-10', '-9', '-8', '-7', '-6', '-5', '-4', '-3', '-2', '-1', 'Today', '+1', '+2', '+3', '+4', '+5', '+6'],
            historical: [...historical, null, null, null, null, null, null, null],
            predicted: [...new Array(historical.length).fill(null), 3, ...predictions],
            upperBound: [...new Array(historical.length).fill(null), 3.5, ...upperBound],
            lowerBound: [...new Array(historical.length).fill(null), 2.5, ...lowerBound]
        };
    },
    
    // Get streak data
    getStreakData: function() {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_moodEntries')) || [];
        const streaks = [];
        let currentStreak = 0;
        let lastDate = null;
        
        entries.sort((a, b) => new Date(a.date) - new Date(b.date)).forEach(entry => {
            const date = new Date(entry.date);
            
            if (lastDate) {
                const diffDays = Math.floor((date - lastDate) / (1000 * 60 * 60 * 24));
                if (diffDays === 1) {
                    currentStreak++;
                } else {
                    streaks.push(currentStreak);
                    currentStreak = 1;
                }
            } else {
                currentStreak = 1;
            }
            
            lastDate = date;
        });
        
        if (currentStreak > 0) streaks.push(currentStreak);
        
        return {
            labels: streaks.map((_, i) => `Streak ${i + 1}`),
            values: streaks.slice(-10)
        };
    },
    
    // Get word frequency from journal entries
    getWordFrequency: function() {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_journalEntries')) || [];
        const words = {};
        const stopWords = ['the', 'and', 'to', 'of', 'a', 'in', 'is', 'it', 'you', 'that', 'was', 'for', 'on', 'are', 'with', 'as', 'i', 'my', 'at', 'be', 'this', 'have', 'from', 'or', 'had', 'by', 'not', 'but', 'what', 'all', 'were', 'we', 'when', 'your', 'can', 'said', 'there', 'use', 'an', 'each', 'which', 'do', 'how', 'their', 'if', 'will', 'up', 'other', 'about', 'out', 'many', 'then', 'them', 'these', 'so', 'some', 'her', 'would', 'make', 'like', 'him', 'into', 'time', 'has', 'look', 'two', 'more', 'write', 'go', 'see', 'number', 'no', 'way', 'could', 'people', 'than', 'first', 'been', 'call', 'who', 'its', 'now', 'find', 'long', 'down', 'day', 'did', 'get', 'come', 'made', 'may', 'part'];
        
        entries.forEach(entry => {
            const content = (entry.title + ' ' + entry.content).toLowerCase();
            const wordArray = content.match(/[a-z]+/g) || [];
            
            wordArray.forEach(word => {
                if (word.length > 2 && !stopWords.includes(word)) {
                    words[word] = (words[word] || 0) + 1;
                }
            });
        });
        
        return Object.entries(words)
            .map(([text, count]) => ({ text, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 50);
    },
    
    // Get activity data for heatmap
    getActivityData: function() {
        const entries = JSON.parse(localStorage.getItem('mindfulspace_moodEntries')) || [];
        const activities = {};
        
        entries.forEach(entry => {
            const date = entry.date.split('T')[0];
            activities[date] = (activities[date] || 0) + 1;
        });
        
        return activities;
    },
    
    // Update all charts with new data
    updateAllCharts: function() {
        Object.values(this.charts).forEach(chart => {
            if (chart && chart.update) {
                chart.update();
            }
        });
    }
};

// Initialize charts when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    ChartSystem.init();
});

// Export for global use
window.ChartSystem = ChartSystem;