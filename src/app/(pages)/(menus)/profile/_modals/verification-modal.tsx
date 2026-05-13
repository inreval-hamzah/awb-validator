"use client";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";

interface VerificationModalProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  onConfirm: () => void;
  isLoading: boolean;
}

export function VerificationModal({ isOpen, onClose, onConfirm, isLoading }: VerificationModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] bg-card border border-border">
        <DialogHeader className="space-y-3">
          <div className="mx-auto bg-destructive/10 text-destructive p-3 rounded-full w-fit">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <DialogTitle className="text-center text-lg font-bold tracking-tight text-foreground">
            Confirm Credential Mutation
          </DialogTitle>
          <DialogDescription className="text-center text-xs text-muted-foreground leading-relaxed">
            You are about to modify system access tokens. This action will force real-time token re-verification across the PostgreSQL server cluster.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="grid grid-cols-2 gap-2 mt-4 sm:gap-0">
          <Button variant="outline" disabled={isLoading} onClick={() => onClose(false)} className="w-full text-xs h-9">
            Abort
          </Button>
          <Button disabled={isLoading} onClick={onConfirm} className="w-full text-xs h-9 bg-destructive text-destructive-foreground hover:bg-destructive/90 font-semibold">
            {isLoading ? "Synchronizing..." : "Authorize Mutation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
