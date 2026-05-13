"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
}

export function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSending(true);
    try {
      // Simulasi panggilan endpoint API/v1/auth/forgot-password
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      toast.success("Reset Link Dispatched", {
        description: `Instructions have been transmitted to ${email}.`,
      });
      setEmail("");
      onClose(false);
    } catch {
      toast.error("Transmission Error", {
        description: "Failed to connect to gateway services.",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[420px] bg-card border border-border">
        <form onSubmit={handleResetSubmit}>
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
              Recover Operator Account
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Provide your corporate email address. The gateway node will generate a temporary recovery token hash.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-5">
            <div className="space-y-2">
              <Label htmlFor="reset-email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Corporate Email Address
              </Label>
              <Input
                id="reset-email"
                type="email"
                required
                disabled={isSending}
                placeholder="operator@inreval.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-background border-border text-foreground focus-visible:ring-primary"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="secondary"
              disabled={isSending}
              onClick={() => onClose(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSending || !email} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {isSending ? "Dispatching..." : "Send Token"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
