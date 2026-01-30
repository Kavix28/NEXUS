/**
 * Load Testing Scripts for Nexus
 * 
 * Phase 6B: Empirical validation of system behavior under load
 * 
 * Usage:
 *   npm run load-test:baseline
 *   npm run load-test:stress
 *   npm run load-test:chaos
 */

import { io, Socket } from 'socket.io-client';
import { performance } from 'perf_hooks';

// Configuration
const CONFIG = {
    SERVER_URL: process.env.LOAD_TEST_URL || 'http://localhost:3001',
    CONCURRENT_ROOMS: parseInt(process.env.CONCURRENT_ROOMS || '50'),
    USERS_PER_ROOM: parseInt(process.env.USERS_PER_ROOM || '3'),
    TEST_DURATION_MS: parseInt(process.env.TEST_DURATION_MS || '60000'), // 1 minute
    MESSAGE_RATE_PER_USER: parseInt(process.env.MESSAGE_RATE || '10'), // per second
};

// Metrics collection
class MetricsCollector {
    metrics: {
        latencies: number[];
        errors: number;
        messagesReceived: number;
        messagesSent: number;
        reconnects: number;
        startTime: number;
    };

    constructor() {
        this.metrics = {
            latencies: [],
            errors: 0,
            messagesReceived: 0,
            messagesSent: 0,
            reconnects: 0,
            startTime: Date.now(),
        };
    }

    recordLatency(latencyMs: number) {
        this.metrics.latencies.push(latencyMs);
    }

    recordError() {
        this.metrics.errors++;
    }

    recordMessage(sent: boolean) {
        if (sent) {
            this.metrics.messagesSent++;
        } else {
            this.metrics.messagesReceived++;
        }
    }

    recordReconnect() {
        this.metrics.reconnects++;
    }

    getStats() {
        const latencies = this.metrics.latencies.sort((a, b) => a - b);
        const p50 = latencies[Math.floor(latencies.length * 0.5)] || 0;
        const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;
        const p99 = latencies[Math.floor(latencies.length * 0.99)] || 0;
        const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length || 0;

        const duration = (Date.now() - this.metrics.startTime) / 1000;
        const throughput = this.metrics.messagesReceived / duration;

        return {
            latency: {
                p50: p50.toFixed(2),
                p95: p95.toFixed(2),
                p99: p99.toFixed(2),
                avg: avg.toFixed(2),
            },
            messages: {
                sent: this.metrics.messagesSent,
                received: this.metrics.messagesReceived,
                loss: this.metrics.messagesSent - this.metrics.messagesReceived,
                lossPercent: (
                    ((this.metrics.messagesSent - this.metrics.messagesReceived) /
                        this.metrics.messagesSent) *
                    100
                ).toFixed(2),
            },
            throughput: throughput.toFixed(2) + ' msg/sec',
            errors: this.metrics.errors,
            reconnects: this.metrics.reconnects,
            duration: duration.toFixed(2) + 's',
        };
    }
}

// Simulated user
class SimulatedUser {
    socket: Socket;
    userId: string;
    roomId: string;
    metrics: MetricsCollector;
    active: boolean = true;

    constructor(roomId: string, userId: string, metrics: MetricsCollector) {
        this.roomId = roomId;
        this.userId = userId;
        this.metrics = metrics;
    }

    async connect() {
        return new Promise<void>((resolve, reject) => {
            this.socket = io(CONFIG.SERVER_URL, {
                query: { roomId: this.roomId, userId: this.userId },
            });

            this.socket.on('connect', () => {
                console.log(`✓ User ${this.userId} connected to room ${this.roomId}`);
                resolve();
            });

            this.socket.on('connect_error', (err) => {
                console.error(`✗ Connection error for ${this.userId}:`, err.message);
                this.metrics.recordError();
                reject(err);
            });

            this.socket.on('reconnect', () => {
                this.metrics.recordReconnect();
            });

            // Listen for code updates
            this.socket.on('code-updated', (data: any) => {
                if (data.sentAt) {
                    const latency = Date.now() - data.sentAt;
                    this.metrics.recordLatency(latency);
                }
                this.metrics.recordMessage(false);
            });
        });
    }

    async sendCodeUpdate() {
        if (!this.active) return;

        const update = {
            fileId: 'test-file',
            content: `Updated by ${this.userId} at ${Date.now()}`,
            sentAt: Date.now(),
        };

        this.socket.emit('update-code', update);
        this.metrics.recordMessage(true);
    }

    async sendCursorUpdate() {
        if (!this.active) return;

        const cursor = {
            line: Math.floor(Math.random() * 100),
            column: Math.floor(Math.random() * 80),
        };

        this.socket.emit('cursor-update', cursor);
        this.metrics.recordMessage(true);
    }

    async startActivity() {
        // Send updates at configured rate
        const updateInterval = 1000 / CONFIG.MESSAGE_RATE_PER_USER;

        const intervalId = setInterval(async () => {
            if (!this.active) {
                clearInterval(intervalId);
                return;
            }

            // 80% code updates, 20% cursor updates
            if (Math.random() < 0.8) {
                await this.sendCodeUpdate();
            } else {
                await this.sendCursorUpdate();
            }
        }, updateInterval);
    }

    async disconnect() {
        this.active = false;
        if (this.socket) {
            this.socket.disconnect();
        }
    }
}

// Load Tests

/**
 * Test 1: Baseline Performance
 * Establishes performance baseline with normal load
 */
export async function baselineTest() {
    console.log('🧪 Running Baseline Performance Test...\n');
    console.log('Configuration:');
    console.log(`  Rooms: ${CONFIG.CONCURRENT_ROOMS}`);
    console.log(`  Users per room: ${CONFIG.USERS_PER_ROOM}`);
    console.log(`  Total users: ${CONFIG.CONCURRENT_ROOMS * CONFIG.USERS_PER_ROOM}`);
    console.log(`  Message rate: ${CONFIG.MESSAGE_RATE_PER_USER} msg/sec/user`);
    console.log(`  Duration: ${CONFIG.TEST_DURATION_MS / 1000}s\n`);

    const metrics = new MetricsCollector();
    const users: SimulatedUser[] = [];

    // Create users
    console.log('Creating users...');
    for (let roomIdx = 0; roomIdx < CONFIG.CONCURRENT_ROOMS; roomIdx++) {
        const roomId = `test-room-${roomIdx}`;

        for (let userIdx = 0; userIdx < CONFIG.USERS_PER_ROOM; userIdx++) {
            const userId = `user-${roomIdx}-${userIdx}`;
            const user = new SimulatedUser(roomId, userId, metrics);
            users.push(user);
        }
    }

    // Connect all users
    console.log('Connecting users...');
    await Promise.all(users.map((u) => u.connect()));
    console.log(`✓ ${users.length} users connected\n`);

    // Start activity
    console.log('Starting activity...');
    users.forEach((u) => u.startActivity());

    // Run for duration
    await new Promise((resolve) => setTimeout(resolve, CONFIG.TEST_DURATION_MS));

    // Disconnect all
    console.log('\nStopping activity...');
    await Promise.all(users.map((u) => u.disconnect()));

    // Report metrics
    console.log('\n📊 Results:\n');
    const stats = metrics.getStats();
    console.log('Latency:');
    console.log(`  p50: ${stats.latency.p50}ms`);
    console.log(`  p95: ${stats.latency.p95}ms`);
    console.log(`  p99: ${stats.latency.p99}ms`);
    console.log(`  avg: ${stats.latency.avg}ms`);
    console.log('\nMessages:');
    console.log(`  Sent: ${stats.messages.sent}`);
    console.log(`  Received: ${stats.messages.received}`);
    console.log(`  Loss: ${stats.messages.loss} (${stats.messages.lossPercent}%)`);
    console.log('\nPerformance:');
    console.log(`  Throughput: ${stats.throughput}`);
    console.log(`  Errors: ${stats.errors}`);
    console.log(`  Reconnects: ${stats.reconnects}`);
    console.log(`  Duration: ${stats.duration}`);

    // Verdict
    console.log('\n🎯 Verdict:');
    const p95 = parseFloat(stats.latency.p95);
    const lossPercent = parseFloat(stats.messages.lossPercent);

    if (p95 < 200 && lossPercent < 0.01) {
        console.log('✅ PASS - System performs within acceptable limits');
    } else {
        console.log('❌ FAIL - System exceeds acceptable limits');
        if (p95 >= 200) console.log(`  - p95 latency ${p95}ms >= 200ms threshold`);
        if (lossPercent >= 0.01)
            console.log(`  - Message loss ${lossPercent}% >= 0.01% threshold`);
    }
}

/**
 * Test 2: Stress Test
 * Push system to breaking point
 */
export async function stressTest() {
    console.log('🔥 Running Stress Test...\n');

    // Double the load
    const stressConfig = {
        ...CONFIG,
        CONCURRENT_ROOMS: CONFIG.CONCURRENT_ROOMS * 2,
        MESSAGE_RATE_PER_USER: CONFIG.MESSAGE_RATE_PER_USER * 2,
    };

    console.log('Stress Configuration:');
    console.log(`  Rooms: ${stressConfig.CONCURRENT_ROOMS} (2x normal)`);
    console.log(`  Message rate: ${stressConfig.MESSAGE_RATE_PER_USER} msg/sec/user (2x normal)\n`);

    // Use baselineTest logic with stress config
    const originalConfig = { ...CONFIG };
    Object.assign(CONFIG, stressConfig);

    await baselineTest();

    // Restore config
    Object.assign(CONFIG, originalConfig);
}

/**
 * Test 3: Reconnect Storm
 * Simulate mass disconnection and reconnection
 */
export async function reconnectStormTest() {
    console.log('🌪️  Running Reconnect Storm Test...\n');

    const metrics = new MetricsCollector();
    const users: SimulatedUser[] = [];
    const roomId = 'reconnect-test-room';

    // Create users
    console.log('Creating 100 users...');
    for (let i = 0; i < 100; i++) {
        const user = new SimulatedUser(roomId, `user-${i}`, metrics);
        users.push(user);
    }

    // Initial connection
    console.log('Initial connection...');
    await Promise.all(users.map((u) => u.connect()));
    console.log('✓ All users connected\n');

    // Disconnect all
    console.log('Disconnecting all users...');
    await Promise.all(users.map((u) => u.disconnect()));
    console.log('✓ All users disconnected\n');

    // Wait 1 second
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Reconnect all simultaneously
    console.log('Reconnecting all users simultaneously...');
    const startTime = performance.now();
    await Promise.all(users.map((u) => u.connect()));
    const reconnectTime = performance.now() - startTime;
    console.log(`✓ All users reconnected in ${reconnectTime.toFixed(2)}ms\n`);

    // Cleanup
    await Promise.all(users.map((u) => u.disconnect()));

    // Verdict
    console.log('🎯 Verdict:');
    if (reconnectTime < 5000) {
        console.log('✅ PASS - Reconnect storm handled in <5s');
    } else {
        console.log(`❌ FAIL - Reconnect took ${reconnectTime.toFixed(2)}ms (>5000ms threshold)`);
    }
}

/**
 * Test 4: Large Workspace Sync
 * Test syncing large workspace with many files
 */
export async function largeWorkspaceSyncTest() {
    console.log('📦 Running Large Workspace Sync Test...\n');

    const socket = io(CONFIG.SERVER_URL);

    await new Promise<void>((resolve) => {
        socket.on('connect', () => {
            console.log('✓ Connected\n');
            resolve();
        });
    });

    // Create large workspace (100 files)
    const workspace = {
        workspaceId: 'large-workspace-test',
        files: [] as any[],
    };

    console.log('Creating 100 files...');
    for (let i = 0; i < 100; i++) {
        workspace.files.push({
            fileId: `file-${i}`,
            name: `File${i}.js`,
            content: 'x'.repeat(10000), // 10KB per file
            language: 'javascript',
        });
    }
    console.log(`✓ Created ${workspace.files.length} files (${workspace.files.length * 10}KB total)\n`);

    // Sync workspace
    console.log('Syncing workspace...');
    const startTime = performance.now();

    await new Promise<void>((resolve, reject) => {
        socket.emit('sync-workspace', workspace, (response: any) => {
            if (response.error) {
                reject(new Error(response.error));
            } else {
                resolve();
            }
        });

        // Timeout after 10s
        setTimeout(() => reject(new Error('Sync timeout')), 10000);
    });

    const syncTime = performance.now() - startTime;
    console.log(`✓ Workspace synced in ${syncTime.toFixed(2)}ms\n`);

    socket.disconnect();

    // Verdict
    console.log('🎯 Verdict:');
    if (syncTime < 2000) {
        console.log('✅ PASS - Large workspace synced in <2s');
    } else {
        console.log(`❌ FAIL - Sync took ${syncTime.toFixed(2)}ms (>2000ms threshold)`);
    }
}

// CLI
const testName = process.argv[2] || 'baseline';

async function main() {
    console.log('════════════════════════════════════════');
    console.log('   NEXUS LOAD TESTING SUITE');
    console.log('════════════════════════════════════════\n');

    try {
        switch (testName) {
            case 'baseline':
                await baselineTest();
                break;
            case 'stress':
                await stressTest();
                break;
            case 'reconnect':
                await reconnectStormTest();
                break;
            case 'large-workspace':
                await largeWorkspaceSyncTest();
                break;
            case 'all':
                await baselineTest();
                console.log('\n\n');
                await reconnectStormTest();
                console.log('\n\n');
                await largeWorkspaceSyncTest();
                break;
            default:
                console.error(`Unknown test: ${testName}`);
                console.log('Available tests: baseline, stress, reconnect, large-workspace, all');
                process.exit(1);
        }

        console.log('\n✅ Load testing complete');
        process.exit(0);
    } catch (err) {
        console.error('\n❌ Load testing failed:', err);
        process.exit(1);
    }
}

main();
