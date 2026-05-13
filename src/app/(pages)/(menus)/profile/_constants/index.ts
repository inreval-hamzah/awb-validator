export const PROFILE_TEXTS = {
  title: "Operator Security Node",
  subtitle: "Manage your personnel credentials, terminal station preferences, and cryptographic passphrases.",
  profileSectionTitle: "Identity Information",
  profileSectionDesc: "Update your operational call-sign and corporate network email access point.",
  securitySectionTitle: "Security Passphrase",
  securitySectionDesc: "Rotate your cryptographic keys regularly to prevent malicious physical node intrusion.",
  stationTitle: "Assigned Telemetry Station",
} as const;

export const ROLE_BADGES = {
  SUPER_ADMIN: { label: "Root Super Admin", className: "bg-destructive/10 text-destructive border-destructive/20" },
  ADMIN: { label: "Station Administrator", className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  DISPATCHER: { label: "Field Dispatcher", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
} as const;
