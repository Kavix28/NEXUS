/**
 * Nexus Workspace Layout Constants
 * 
 * Defines the deterministic constraints for the IDE layout.
 */

export const PANEL_MIN_WIDTH = 240;
export const LEFT_PANEL_DEFAULT_WIDTH = 260;
export const RIGHT_PANEL_DEFAULT_WIDTH = 320;
export const BOTTOM_PANEL_DEFAULT_HEIGHT = 200;

export const LAYOUT_SPACING = {
    NONE: '0px',
    XS: '4px',
    SM: '8px',
    MD: '16px',
    LG: '24px',
};

export type WorkspacePanel = 'left' | 'right' | 'bottom';
