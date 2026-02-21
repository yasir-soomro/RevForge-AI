class RevForgeAPI {
    constructor() {
        this.telemetrySubscribers = [];
        this.telemetryInterval = null;
        this.baseTelemetry = null;
    }

    async getUser() {
        const res = await fetch('mock_api/user.json');
        return res.json();
    }

    async getStats() {
        const res = await fetch('mock_api/stats.json');
        return res.json();
    }

    async getActivity() {
        const res = await fetch('mock_api/activity.json');
        return res.json();
    }

    async getTelemetry() {
        if (!this.baseTelemetry) {
            const res = await fetch('mock_api/telemetry.json');
            this.baseTelemetry = await res.json();
        }
        return this.generateLiveTelemetryFrame(this.baseTelemetry);
    }

    generateLiveTelemetryFrame(base) {
        // Generate slight fluctuations based on the base metrics
        return {
            hp: base.hpBase + Math.floor((Math.random() - .5) * 15),
            tq: base.tqBase + Math.floor((Math.random() - .5) * 20),
            ef: Math.min(99, base.efBase + Math.floor(Math.random() * 3)),
            rpm: base.rpmBase + Math.floor((Math.random() - .5) * 200),
            afr: base.afr,
            boost: base.boost,
            timing: base.timing,
            iat: base.iat,
            knock: base.knock,
            tps: base.tps
        };
    }

    subscribeToLiveTelemetry(callback) {
        this.telemetrySubscribers.push(callback);
        if (!this.telemetryInterval) {
            this.startTelemetryStream();
        }

        // Send immediate initial frame if base is already loaded
        if (this.baseTelemetry) {
            callback(this.generateLiveTelemetryFrame(this.baseTelemetry));
        }

        return () => {
            this.telemetrySubscribers = this.telemetrySubscribers.filter(sub => sub !== callback);
            if (this.telemetrySubscribers.length === 0) {
                clearInterval(this.telemetryInterval);
                this.telemetryInterval = null;
            }
        };
    }

    async startTelemetryStream() {
        if (!this.baseTelemetry) {
            const res = await fetch('mock_api/telemetry.json');
            this.baseTelemetry = await res.json();
        }

        this.telemetryInterval = setInterval(() => {
            const frame = this.generateLiveTelemetryFrame(this.baseTelemetry);
            this.telemetrySubscribers.forEach(cb => cb(frame));
        }, 1500);
    }
}

// Export single instance
window.api = new RevForgeAPI();
