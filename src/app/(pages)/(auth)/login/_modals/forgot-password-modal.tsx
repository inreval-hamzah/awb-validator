"use client";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForgotPassword } from "../_hooks/use-forgot-password";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
}

export function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const { form, onSubmit, isSending } = useForgotPassword(() => onClose(false));
  const email = form.watch("email");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[420px] bg-card border border-border">
        <form onSubmit={onSubmit}>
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
                disabled={isSending}
                placeholder="operator@inreval.com"
                {...form.register("email")}
                className="bg-background border-border text-foreground focus-visible:ring-primary"
              />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              )}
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
