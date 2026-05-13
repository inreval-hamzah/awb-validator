// src/app/(pages)/(menus)/profile/_hooks/use-profile.ts
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  profileSchema,
  securitySchema,
  ProfileFormValues,
  SecurityFormValues,
  ProfileNodePayload,
} from "../_types";
import {
  getProfile,
  updateProfileIdentity,
  updateProfileSecurity,
} from "../_services/profile-service";

export function useProfile(initialData?: ProfileNodePayload) {
  const [isLoading, setIsLoading] = useState(!initialData); // jika tidak ada initialData, loading true
  const [isUpdatingIdentity, setIsUpdatingIdentity] = useState(false);
  const [isUpdatingSecurity, setIsUpdatingSecurity] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [profileData, setProfileData] = useState<ProfileNodePayload | null>(initialData || null);

  // Fetch data dari API jika tidak ada initialData atau force refresh
  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const data = await getProfile();
      setProfileData(data);
      return data;
    } catch (error: any) {
      toast.error("Failed to load profile", { description: error.message });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Auto fetch jika tidak ada initialData
  useEffect(() => {
    if (!initialData) {
      fetchProfile();
    }
  }, [initialData]);

  // Identity form
  const identityForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profileData?.name || "",
      email: profileData?.email || "",
    },
  });

  // Security form
  const securityForm = useForm<SecurityFormValues>({
    resolver: zodResolver(securitySchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Sinkronisasi form identity ketika profileData berubah
  useEffect(() => {
    if (profileData) {
      identityForm.reset({
        name: profileData.name,
        email: profileData.email,
      });
    }
  }, [profileData, identityForm]);

  const refetchProfile = async () => {
    const freshData = await fetchProfile();
    toast.info("Profile refreshed", { description: "Latest data loaded." });
    return freshData;
  };

  const onIdentitySubmit = async (data: ProfileFormValues) => {
    setIsUpdatingIdentity(true);
    try {
      const updated = await updateProfileIdentity(data);
      setProfileData(updated);
      toast.success("Identity Re-calibrated", {
        description: "Operational node identification data modified successfully.",
      });
    } catch (error: any) {
      toast.error("Calibration Failure", { description: error.message });
    } finally {
      setIsUpdatingIdentity(false);
    }
  };

  const onSecuritySubmit = async (data: SecurityFormValues) => {
    setIsUpdatingSecurity(true);
    try {
      const result = await updateProfileSecurity(data);
      toast.success("Security Passphrase Rotated", {
        description: result.message || "Cryptographic credentials updated. Keep this key confidential.",
      });
      securityForm.reset();
    } catch (error: any) {
      toast.error("Rotation Failure", { description: error.message });
    } finally {
      setIsUpdatingSecurity(false);
    }
  };

  return {
    // Data & state
    profileData: profileData as ProfileNodePayload, // sudah pasti ada setelah fetch atau initialData
    isLoading,
    isUpdatingIdentity,
    isUpdatingSecurity,
    isVerificationModalOpen,
    setIsVerificationModalOpen,
    // Forms
    identityForm,
    securityForm,
    // Handlers
    handleIdentitySubmit: identityForm.handleSubmit(onIdentitySubmit),
    handleSecuritySubmit: securityForm.handleSubmit(onSecuritySubmit),
    // Utilities
    refetchProfile,
  };
}