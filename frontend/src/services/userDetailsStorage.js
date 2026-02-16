import { isClient } from "../config";

const STORAGE_KEY = "healthchat_user_details";

export const DEFAULT_DETAILS = {
  preferredHospital: "",
  preferredHospitalPhone: "",
  preferredDoctor: "",
  preferredDoctorPhone: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  location: "",
  bloodGroup: "",
  allergies: "",
  updatedAt: null,
};

export function getUserDetails() {
  if (!isClient()) return { ...DEFAULT_DETAILS };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved
      ? { ...DEFAULT_DETAILS, ...JSON.parse(saved) }
      : { ...DEFAULT_DETAILS };
  } catch {
    return { ...DEFAULT_DETAILS };
  }
}

export function saveUserDetails(details) {
  if (!isClient()) return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...details,
        updatedAt: new Date().toISOString(),
      }),
    );
  } catch {}
}
