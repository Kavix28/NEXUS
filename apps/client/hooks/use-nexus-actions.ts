'use client';

import { useWorkspaceStore } from '@/lib/store/workspace-store';
import { useCallback } from 'react';

/**
 * Custom hook for handling Nexus workspace actions.
 * Centralizes panel toggles and IDE-specific layout commands.
 */
export function useNexusActions() {
    const store = useWorkspaceStore();

    const toggleNotepad = useCallback(() => {
        // Current Nexus layout has notepad as a centered panel or left panel.
        // For now, we use the store to manage visibility of reserved areas.
        // This hook will be expanded as we add specialized sidebar features.
    }, []);

    return {
        ...store
    };
}
