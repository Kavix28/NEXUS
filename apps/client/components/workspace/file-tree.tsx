'use client';

import React, { useState } from 'react';
import { useWorkspaceStore } from '@/lib/store/workspace-store';
import { FileNode } from '@nexus/types/workspace';
import {
    File,
    FileJson,
    FileCode,
    FileText,
    Plus,
    Trash2,
    ChevronRight,
    FolderOpen,
    Edit2,
    Zap,
    Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { getSocket } from '@/lib/socket';
import { WorkspaceServiceMsg } from '@nexus/types/message';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";


/**
 * Nexus File Tree (Phase 3)
 * 
 * Complete IDE-grade file explorer with full CRUD operations.
 */
export function FileTree() {
    const { files, activeFileId, setActiveFile, addFile, renameFile, deleteFile, setEntryPoint } = useWorkspaceStore();
    const [renameDialogOpen, setRenameDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
    const [newFileName, setNewFileName] = useState('');

    const getFileIcon = (fileName: string) => {
        const ext = fileName.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'json': return <FileJson className="size-4 text-yellow-500" />;
            case 'js':
            case 'ts':
            case 'tsx':
            case 'jsx': return <FileCode className="size-4 text-blue-400" />;
            case 'html': return <FileCode className="size-4 text-orange-500" />;
            case 'css': return <FileCode className="size-4 text-blue-500" />;
            case 'py': return <FileCode className="size-4 text-green-500" />;
            case 'java': return <FileCode className="size-4 text-red-500" />;
            case 'cpp':
            case 'cc':
            case 'cxx': return <FileCode className="size-4 text-purple-500" />;
            case 'cs': return <FileCode className="size-4 text-indigo-500" />;
            case 'md': return <FileText className="size-4 text-muted-foreground" />;
            default: return <File className="size-4 text-muted-foreground" />;
        }
    };

    const getLanguageBadge = (language: string) => {
        const badges: Record<string, { color: string; label: string }> = {
            'html': { color: 'bg-orange-500/10 text-orange-500', label: 'HTML' },
            'javascript': { color: 'bg-yellow-500/10 text-yellow-500', label: 'JS' },
            'typescript': { color: 'bg-blue-500/10 text-blue-500', label: 'TS' },
            'python': { color: 'bg-green-500/10 text-green-500', label: 'PY' },
            'java': { color: 'bg-red-500/10 text-red-500', label: 'JAVA' },
            'cpp': { color: 'bg-purple-500/10 text-purple-500', label: 'C++' },
            'csharp': { color: 'bg-indigo-500/10 text-indigo-500', label: 'C#' },
            'css': { color: 'bg-blue-500/10 text-blue-500', label: 'CSS' },
        };

        const badge = badges[language] || { color: 'bg-muted text-muted-foreground', label: 'TXT' };
        return (
            <span className={cn("text-[9px] font-bold px-1 py-0.5 rounded", badge.color)}>
                {badge.label}
            </span>
        );
    };

    const handleCreateFile = () => {
        const name = prompt('Enter file name (e.g., script.js):');
        if (!name) return;

        const ext = name.split('.').pop() || 'txt';
        const langMap: Record<string, string> = {
            'js': 'javascript',
            'py': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'cs': 'csharp',
            'html': 'html',
            'css': 'css',
            'ts': 'typescript',
        };

        const socket = getSocket();
        socket.emit(WorkspaceServiceMsg.CREATE_FILE, {
            name,
            language: langMap[ext] || 'plaintext',
            path: '/',
            content: '',
        });
    };

    const handleRenameFile = (file: FileNode) => {
        setSelectedFile(file);
        setNewFileName(file.name);
        setRenameDialogOpen(true);
    };

    const confirmRename = () => {
        if (!selectedFile || !newFileName) return;

        renameFile(selectedFile.fileId, newFileName);

        const socket = getSocket();
        socket.emit(WorkspaceServiceMsg.RENAME_FILE, {
            fileId: selectedFile.fileId,
            newName: newFileName,
        });

        setRenameDialogOpen(false);
        setSelectedFile(null);
        setNewFileName('');
    };

    const handleDeleteFile = (file: FileNode) => {
        setSelectedFile(file);
        setDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (!selectedFile) return;

        if (files.length <= 1) {
            alert('Cannot delete the last file in workspace');
            setDeleteDialogOpen(false);
            return;
        }

        deleteFile(selectedFile.fileId);

        const socket = getSocket();
        socket.emit(WorkspaceServiceMsg.DELETE_FILE, {
            fileId: selectedFile.fileId,
        });

        setDeleteDialogOpen(false);
        setSelectedFile(null);
    };

    const handleSetEntryPoint = (file: FileNode) => {
        setEntryPoint(file.fileId, file.language);

        const socket = getSocket();
        socket.emit(WorkspaceServiceMsg.SET_ENTRY_POINT, {
            fileId: file.fileId,
            language: file.language,
        });
    };

    const handleFileClick = (file: FileNode) => {
        setActiveFile(file.fileId);

        const socket = getSocket();
        socket.emit(WorkspaceServiceMsg.SELECT_FILE, file.fileId);
    };

    return (
        <div className="flex flex-col h-full select-none">
            {/* Workspace Header */}
            <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/20">
                <div className="flex items-center gap-2">
                    <FolderOpen className="size-4 text-primary" />
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Explorer</span>
                </div>
                <div className="flex items-center gap-1">
                    <span className="text-[10px] text-muted-foreground mr-1">{files.length} files</span>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-6 hover:bg-primary/10 hover:text-primary transition-colors"
                        onClick={handleCreateFile}
                        title="New File"
                    >
                        <Plus className="size-4" />
                    </Button>
                </div>
            </div>

            {/* Project Structure */}
            <div className="flex-1 overflow-y-auto py-2">
                <div className="flex flex-col gap-0.5 px-2">
                    <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-muted-foreground opacity-70">
                        <ChevronRight className="size-3 rotate-90" />
                        <span>NEXUS PROJECT</span>
                    </div>

                    <div className="flex flex-col gap-px mt-1">
                        {files.map((file) => (
                            <div
                                key={file.fileId}
                                onClick={() => handleFileClick(file)}
                                className={cn(
                                    "group flex items-center justify-between px-3 py-2 rounded-md cursor-pointer text-sm transition-all relative overflow-hidden",
                                    activeFileId === file.fileId
                                        ? "bg-primary/10 text-primary font-medium shadow-[inset_2px_0_0_0_currentColor]"
                                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                                )}
                            >
                                <div className="flex items-center gap-2 relative z-10 flex-1 min-w-0">
                                    {getFileIcon(file.name)}
                                    <span className="truncate max-w-[100px] tracking-tight">{file.name}</span>
                                    {file.isEntry && (
                                        <Zap className="size-3 text-yellow-500 flex-shrink-0" title="Entry Point" />
                                    )}
                                    <div className="ml-auto flex-shrink-0">
                                        {getLanguageBadge(file.language)}
                                    </div>
                                </div>

                                {/* File Action Controls (Visible on Hover) */}
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity relative z-10">
                                    {!file.isEntry && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-6 hover:bg-green-500/20 hover:text-green-500"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSetEntryPoint(file);
                                            }}
                                            title="Set as Entry Point"
                                        >
                                            <Zap className="size-3" />
                                        </Button>
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-6 hover:bg-blue-500/20 hover:text-blue-500"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRenameFile(file);
                                        }}
                                        title="Rename"
                                    >
                                        <Edit2 className="size-3" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-6 hover:bg-destructive/20 hover:text-destructive"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteFile(file);
                                        }}
                                        title="Delete"
                                    >
                                        <Trash2 className="size-3" />
                                    </Button>
                                </div>

                                {/* Active Indicator Pulse */}
                                {activeFileId === file.fileId && (
                                    <div className="absolute left-0 top-0 h-full w-full bg-primary/5 animate-pulse" />
                                )}
                            </div>
                        ))}

                        {files.length === 0 && (
                            <div className="flex flex-col items-center justify-center p-8 text-center gap-2 opacity-50">
                                <File className="size-8 stroke-[1px]" />
                                <span className="text-xs italic">No files in project</span>
                                <span className="text-[10px] text-muted-foreground">Click + to create a file</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Rename Dialog */}
            <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Rename File</DialogTitle>
                        <DialogDescription>
                            Enter a new name for <strong>{selectedFile?.name}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="filename" className="text-right">
                                Name
                            </Label>
                            <Input
                                id="filename"
                                value={newFileName}
                                onChange={(e) => setNewFileName(e.target.value)}
                                className="col-span-3"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') confirmRename();
                                }}
                                autoFocus
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRenameDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={confirmRename}>
                            <Check className="size-4 mr-2" />
                            Rename
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete File?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete <strong className="text-foreground">{selectedFile?.name}</strong>?
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
