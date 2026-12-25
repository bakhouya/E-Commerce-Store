

export interface SettingsContact {
  email?: string | null;
  phone?: string | null;
}

export interface SettingsSocialLinks {
  facebook?: string | null;
  whatsapp?: string | null;
  youtube?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
}

export interface SettingsCurrency {
  code?: string;
  symbol?: string;
}

export interface SettingsShipping {
  cost?: number;
  free?: boolean;
  min?: number;
}

export interface SettingsMaintenance {
  enabled?: boolean;
  message?: string | null;
}
export interface SettingsBranding {
  logo?: string | null;
  favicon?: string | null;
  banner?: string | null;
}
export interface Settings {
  title: string;
  description?: string | null;
  tags?: string[];
  branding?: {
    logo?: string | null;
    favicon?: string | null;
    banner?: string | null;
  };
  contact?: SettingsContact;
  socialLinks?: SettingsSocialLinks;
  currency?: SettingsCurrency;
  shipping?: SettingsShipping;
  maintenance?: SettingsMaintenance;
  updatedAt?: string;
}