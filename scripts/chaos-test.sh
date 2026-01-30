#!/bin/bash

# Chaos Engineering Scripts for Nexus
# Phase 6B: Inject failures and observe system behavior

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "════════════════════════════════════════"
echo "   NEXUS CHAOS ENGINEERING SUITE"
echo "════════════════════════════════════════"
echo ""

# Configuration
NEXUS_SERVER_PID=$(pgrep -f "nexus-server" | head -n 1)
REDIS_SERVICE="redis"
POSTGRES_SERVICE="postgresql"

# Helper functions
log_info() {
    echo -e "${GREEN}✓${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}⚠${NC}  $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

wait_for_input() {
    read -p "Press Enter to continue..."
}

# Test 1: Kill Realtime Server
chaos_kill_server() {
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "CHAOS TEST 1: Kill Realtime Server Mid-Session"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    
    log_info "Setup: Multiple users connected and actively editing"
    # Start background load
    npm run load-test:baseline &
    LOAD_PID=$!
    sleep 5
    
    log_warn "Injecting failure: Killing server process (PID: $NEXUS_SERVER_PID)"
    wait_for_input
    
    if [ -n "$NEXUS_SERVER_PID" ]; then
        kill -9 $NEXUS_SERVER_PID
        log_info "Server killed"
    else
        log_error "Server process not found"
        return 1
    fi
    
    echo ""
    echo "📊 Observe:"
    echo "  1. All users should disconnect"
    echo "  2. Pending saves should flush to database"
    echo "  3. Users should attempt auto-reconnect"
    echo ""
    
    log_info "Restarting server..."
    npm run dev:server &
    NEW_SERVER_PID=$!
    sleep 10
    
    echo ""
    echo "✅ Success Criteria:"
    echo "  - All users reconnected within 5 seconds"
    echo "  - No data loss"
    echo "  - Workspace state consistent"
    echo ""
    
    # Cleanup
    kill $LOAD_PID 2>/dev/null || true
    wait_for_input
}

# Test 2: Redis Outage
chaos_redis_outage() {
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "CHAOS TEST 2: Redis Outage"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    
    log_info "Setup: Multi-instance deployment with Redis adapter"
    
    log_warn "Injecting failure: Stopping Redis"
    wait_for_input
    
    if command -v systemctl &> /dev/null; then
        sudo systemctl stop $REDIS_SERVICE
        log_info "Redis stopped"
    elif command -v brew &> /dev/null; then
        brew services stop redis
        log_info "Redis stopped"
    else
        log_error "Cannot detect service manager"
        return 1
    fi
    
    echo ""
    echo "📊 Observe:"
    echo "  1. Cross-instance pub/sub fails"
    echo "  2. Each instance becomes isolated"
    echo "  3. Users on same instance can still collaborate"
    echo "  4. 'Degraded mode' banner should appear"
    echo ""
    
    log_warn "Waiting 30 seconds in degraded mode..."
    sleep 30
    
    log_info "Recovering: Starting Redis"
    if command -v systemctl &> /dev/null; then
        sudo systemctl start $REDIS_SERVICE
    elif command -v brew &> /dev/null; then
        brew services start redis
    fi
    
    sleep 5
    
    echo ""
    echo "✅ Success Criteria:"
    echo "  - No crashes during outage"
    echo "  - Service degraded gracefully"
    echo "  - Full recovery after Redis returns"
    echo ""
    
    wait_for_input
}

# Test 3: Network Latency Injection
chaos_network_latency() {
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "CHAOS TEST 3: Network Latency Injection"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    
    log_info "Setup: Normal operation"
    
    log_warn "Injecting failure: Adding 500ms latency"
    echo "This test requires root privileges (tc command)"
    wait_for_input
    
    if command -v tc &> /dev/null; then
        sudo tc qdisc add dev lo root netem delay 500ms 100ms
        log_info "Latency injected (500ms ± 100ms)"
    else
        log_error "tc command not available (install iproute2)"
        return 1
    fi
    
    echo ""
    echo "📊 Observe:"
    echo "  1. Socket.IO messages delayed"
    echo "  2. UI feels sluggish but functional"
    echo "  3. Latency visible in metrics"
    echo "  4. No false positive errors"
    echo ""
    
    log_warn "Waiting 30 seconds with latency..."
    sleep 30
    
    log_info "Recovering: Removing latency"
    sudo tc qdisc del dev lo root netem 2>/dev/null || true
    
    echo ""
    echo "✅ Success Criteria:"
    echo "  - System remains functional"
    echo "  - No data corruption"
    echo "  - Graceful degradation of real-time features"
    echo ""
    
    wait_for_input
}

# Test 4: Database Outage
chaos_database_outage() {
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "CHAOS TEST 4: Database Outage"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    
    log_warn "⚠️  WARNING: This will stop the database!"
    log_warn "Make sure you have backups and are not in production!"
    wait_for_input
    
    log_info "Setup: System running with PostgreSQL"
    
    log_warn "Injecting failure: Stopping PostgreSQL"
    wait_for_input
    
    if command -v systemctl &> /dev/null; then
        sudo systemctl stop $POSTGRES_SERVICE
        log_info "PostgreSQL stopped"
    elif command -v brew &> /dev/null; then
        brew services stop postgresql
        log_info "PostgreSQL stopped"
    else
        log_error "Cannot detect service manager"
        return 1
    fi
    
    echo ""
    echo "📊 Observe:"
    echo "  1. All writes fail"
    echo "  2. System enters read-only mode"
    echo "  3. Cached data served"
    echo "  4. Banner: 'Database unavailable - read-only mode'"
    echo ""
    
    log_warn "Waiting 30 seconds in degraded mode..."
    sleep 30
    
    log_info "Recovering: Starting PostgreSQL"
    if command -v systemctl &> /dev/null; then
        sudo systemctl start $POSTGRES_SERVICE
    elif command -v brew &> /dev/null; then
        brew services start postgresql
    fi
    
    sleep 5
    
    echo ""
    echo "✅ Success Criteria:"
    echo "  - No crashes"
    echo "  - Clear user communication"
    echo "  - No workspace corruption"
    echo ""
    
    wait_for_input
}

# Test 5: Memory Pressure
chaos_memory_pressure() {
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "CHAOS TEST 5: Memory Pressure"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    
    log_info "Setup: Allocating large workspaces to consume memory"
    
    log_warn "Creating 1000 large workspaces..."
    node -e "
    const io = require('socket.io-client');
    const sockets = [];
    
    for (let i = 0; i < 1000; i++) {
      const socket = io('http://localhost:3001');
      socket.emit('create-workspace', {
        files: Array(100).fill(0).map((_, j) => ({
          id: \`file-\${j}\`,
          content: 'x'.repeat(10000) // 10KB per file = 1MB per workspace
        }))
      });
      sockets.push(socket);
    }
    
    console.log('Created 1000 workspaces (~1GB total)');
    " &
    
    PRESSURE_PID=$!
    
    echo ""
    echo "📊 Observe:"
    echo "  1. Memory usage climbs"
    echo "  2. GC activity increases"
    echo "  3. System may slow down"
    echo "  4. Should NOT crash (graceful degradation)"
    echo ""
    
    log_warn "Monitoring memory for 60 seconds..."
    for i in {1..12}; do
        MEMORY=$(ps aux | grep nexus-server | awk '{sum+=$6} END {print sum/1024}')
        echo "  Memory usage: ${MEMORY}MB"
        sleep 5
    done
    
    log_info "Cleanup: Stopping memory pressure"
    kill $PRESSURE_PID 2>/dev/null || true
    
    echo ""
    echo "✅ Success Criteria:"
    echo "  - No OOM crashes"
    echo "  - GC keeps memory bounded"
    echo "  - Service degrades gracefully if limits hit"
    echo ""
    
    wait_for_input
}

# Main menu
show_menu() {
    echo ""
    echo "Select chaos test:"
    echo "  1) Kill Realtime Server"
    echo "  2) Redis Outage"
    echo "  3) Network Latency"
    echo "  4) Database Outage"
    echo "  5) Memory Pressure"
    echo "  6) Run All Tests"
    echo "  0) Exit"
    echo ""
    read -p "Choice: " choice
    
    case $choice in
        1) chaos_kill_server ;;
        2) chaos_redis_outage ;;
        3) chaos_network_latency ;;
        4) chaos_database_outage ;;
        5) chaos_memory_pressure ;;
        6)
            chaos_kill_server
            chaos_redis_outage
            chaos_network_latency
            chaos_database_outage
            chaos_memory_pressure
            ;;
        0) exit 0 ;;
        *) log_error "Invalid choice" ;;
    esac
    
    show_menu
}

# Run
show_menu
