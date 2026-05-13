"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { profileSchema, securitySchema, ProfileFormValues, SecurityFormValues, ProfileNodePayload } from "../_types";
import { updateProfileIdentity, updateProfileSecurity } from "../_services/profile-service";

export function useProfile(initialData: ProfileNodePayload) {
  const [isUpdatingIdentity, setIsUpdatingIdentity] = useState(false);
  const [isUpdatingSecurity, setIsUpdatingSecurity] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);

  const identityForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialData.name,
      email: initialData.email,
    },
  });

  const securityForm = useForm<SecurityFormValues>({
    resolver: zodResolver(securitySchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onIdentitySubmit = async (data: ProfileFormValues) => {
    setIsUpdatingIdentity(true);
    try {
      const res = await updateProfileIdentity(data);
      if (res.success) {
        toast.success("Identity Re-calibrated", {
          description: "Operational node identification data modified successfully.",
        });
      }
    } catch (err: any) {
      toast.error("Calibration Failure", { description: err.message });
    } finally {
      setIsUpdatingIdentity(false);
    }
  };

  const onSecuritySubmit = async (data: SecurityFormValues) => {
    setIsUpdatingSecurity(true);
    try {
      const res = await updateProfileSecurity(data);
      if (res.success) {
        toast.success("Security Passphrase Rotated", {
          description: "Cryptographic credentials updated. Keep this key confidential.",
        });
        securityForm.reset();
      }
    } catch (err: any) {
      toast.error("Rotation Failure", { description: err.message });
    } finally {
      setIsUpdatingSecurity(false);
    }
  };

  return {
    identityForm,
    securityForm,
    isUpdatingIdentity,
    isUpdatingSecurity,
    isVerificationModalOpen,
    setIsVerificationModalOpen,
    handleIdentitySubmit: identityForm.handleSubmit(onIdentitySubmit),
    handleSecuritySubmit: securityForm.handleSubmit(onSecuritySubmit),
  };
}
