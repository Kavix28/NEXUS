/**
 * SQLite Repository Factory
 * 
 * Creates and manages database connection and repositories.
 * 
 * Features:
 * - Singleton database connection
 * - Automatic schema initialization
 * - Migration support
 * - Health checks
 * - Graceful shutdown
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import type { RepositoryFactory } from '@nexus/types/repository';
import { CREATE_TABLES_SQL, MIGRATIONS, SCHEMA_VERSION } from '../schema';
import { SQLiteWorkspaceRepository } from './workspace-repository';
import { SQLiteTeamRepository } from './team-repository';
import { SQLiteAuditRepository } from './audit-repository';

/**
 * SQLite Repository Factory
 */
export class SQLiteRepositoryFactory implements RepositoryFactory {
    private db: Database.Database | null = null;
    private dbPath: string;
    private initialized = false;

    constructor(dbPath?: string) {
        // Default to ./data/nexus.db
        this.dbPath = dbPath || path.join(process.cwd(), 'data', 'nexus.db');
    }

    /**
     * Initialize database connection and schema
     */
    async initialize(): Promise<void> {
        if (this.initialized) {
            return;
        }

        // Ensure data directory exists
        const dataDir = path.dirname(this.dbPath);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }

        console.log(`[Database] Initializing SQLite database at: ${this.dbPath}`);

        // Open database connection
        this.db = new Database(this.dbPath);

        // Enable foreign keys
        this.db.pragma('foreign_keys = ON');

        // Enable WAL mode for better concurrency
        this.db.pragma('journal_mode = WAL');

        // Create tables
        this.db.exec(CREATE_TABLES_SQL);

        // Run migrations
        await this.runMigrations();

        this.initialized = true;

        console.log('[Database] Initialized successfully');
    }

    /**
     * Run schema migrations
     */
    private async runMigrations(): Promise<void> {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        // Get current schema version
        const versionStmt = this.db.prepare(`
      SELECT version FROM schema_version ORDER BY version DESC LIMIT 1
    `);
        const versionRow = versionStmt.get() as any;
        const currentVersion = versionRow?.version || 0;

        console.log(`[Database] Current schema version: ${currentVersion}`);

        // Apply pending migrations
        for (let version = currentVersion + 1; version <= SCHEMA_VERSION; version++) {
            const migration = MIGRATIONS[version];
            if (migration) {
                console.log(`[Database] Applying migration ${version}...`);
                this.db.exec(migration);

                // Update schema version
                const updateStmt = this.db.prepare(`
          INSERT INTO schema_version (version, applied_at) VALUES (?, ?)
        `);
                updateStmt.run(version, Date.now());

                console.log(`[Database] Migration ${version} applied`);
            }
        }
    }

    /**
     * Create workspace repository
     */
    createWorkspaceRepository() {
        if (!this.db) {
            throw new Error('Database not initialized. Call initialize() first.');
        }

        return new SQLiteWorkspaceRepository(this.db);
    }

    /**
     * Create team repository
     */
    createTeamRepository() {
        if (!this.db) {
            throw new Error('Database not initialized. Call initialize() first.');
        }

        return new SQLiteTeamRepository(this.db);
    }

    /**
     * Create audit repository
     */
    createAuditRepository() {
        if (!this.db) {
            throw new Error('Database not initialized. Call initialize() first.');
        }

        return new SQLiteAuditRepository(this.db);
    }

    /**
     * Close database connection
     */
    async close(): Promise<void> {
        if (this.db) {
            console.log('[Database] Closing connection...');
            this.db.close();
            this.db = null;
            this.initialized = false;
            console.log('[Database] Connection closed');
        }
    }

    /**
     * Health check
     */
    async isHealthy(): Promise<boolean> {
        if (!this.db) {
            return false;
        }

        try {
            const stmt = this.db.prepare('SELECT 1');
            stmt.get();
            return true;
        } catch (error) {
            console.error('[Database] Health check failed:', error);
            return false;
        }
    }

    /**
     * Get database instance (for advanced operations)
     */
    getDatabase(): Database.Database {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return this.db;
    }
}

/**
 * Singleton instance
 */
let factoryInstance: SQLiteRepositoryFactory | null = null;

/**
 * Get repository factory instance
 */
export function getRepositoryFactory(dbPath?: string): SQLiteRepositoryFactory {
    if (!factoryInstance) {
        factoryInstance = new SQLiteRepositoryFactory(dbPath);
    }

    return factoryInstance;
}

/**
 * Reset factory (for testing)
 */
export async function resetRepositoryFactory(): Promise<void> {
    if (factoryInstance) {
        await factoryInstance.close();
        factoryInstance = null;
    }
}
