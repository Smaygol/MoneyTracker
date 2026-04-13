// Tailwind Dark Mode Config
tailwind.config = { 
    darkMode: 'class' 
};

function vibeTracker() {
    return {
        balance: 0,
        dailyLimit: 1000,
        dailySpent: 0,
        dailySaved: 0,
        amount: null,
        label: '',
        darkMode: localStorage.getItem('dark') === 'true',
        transactions: JSON.parse(localStorage.getItem('tx')) || [],
        chart: null,

        init() {
            this.calculateStats();
            // Wait for DOM to be ready for the chart
            this.$nextTick(() => {
                this.updateChart();
            });
        },

        calculateStats() {
            const today = new Date().toLocaleDateString();
            this.balance = this.transactions.reduce((acc, t) => t.type === 'income' ? acc + t.amount : acc - t.amount, 0);
            
            const todaysTransactions = this.transactions.filter(t => t.date === today);
            this.dailySpent = todaysTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
            const incomeToday = todaysTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
            this.dailySaved = incomeToday - this.dailySpent;
        },

        addEntry(type) {
            if (!this.amount || !this.label) return alert("Fill out the vibe!");
            
            this.transactions.unshift({
                id: Date.now(),
                type: type,
                amount: parseFloat(this.amount),
                label: this.label,
                date: new Date().toLocaleDateString()
            });

            this.amount = null;
            this.label = '';
            this.saveData();
        },

        saveData() {
            localStorage.setItem('tx', JSON.stringify(this.transactions));
            this.calculateStats();
            this.updateChart();
        },

        clearData() {
            if(confirm('Wipe all data?')) {
                this.transactions = [];
                this.saveData();
            }
        },

        updateChart() {
            const canvas = document.getElementById('myChart');
            if (!canvas) return;

            const ctx = canvas.getContext('2d');
            const income = this.transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
            const expense = this.transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

            if (this.chart) this.chart.destroy();
            
            this.chart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Wallet', 'Spent'],
                    datasets: [{
                        data: [income || 1, expense || 0], // Fallback to 1 to show empty chart
                        backgroundColor: ['#10b981', '#f43f5e'],
                        borderWidth: 0
                    }]
                },
                options: { 
                    plugins: { 
                        legend: { display: false } 
                    },
                    cutout: '70%'
                }
            });
        }
    }
}