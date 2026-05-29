import { createContext, useContext, ReactNode } from "react";
import { useGetSettings } from "@workspace/api-client-react";

interface SettingsContextType {
  orgName: string;
  registrationNumber: string | null | undefined;
  address: string | null | undefined;
  contactNumber: string | null | undefined;
  email: string | null | undefined;
  logoBase64: string | null | undefined;
  aiModel: string;
  username: string;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextType>({
  orgName: "جمعية ارتكاز",
  registrationNumber: null,
  address: null,
  contactNumber: null,
  email: null,
  logoBase64: null,
  aiModel: "gemini-2.5-flash",
  username: "admin",
  isLoading: false,
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = useGetSettings();

  const value: SettingsContextType = {
    orgName: data?.orgName ?? "جمعية ارتكاز",
    registrationNumber: data?.registrationNumber,
    address: data?.address,
    contactNumber: data?.contactNumber,
    email: data?.email,
    logoBase64: data?.logoBase64,
    aiModel: data?.aiModel ?? "gemini-2.5-flash",
    username: data?.username ?? "admin",
    isLoading,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
