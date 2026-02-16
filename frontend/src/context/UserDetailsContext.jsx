'use client';

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getUserDetails, saveUserDetails as persistUserDetails, DEFAULT_DETAILS } from '../services/userDetailsStorage';

const UserDetailsContext = createContext(null);
const USER_DETAILS_UPDATE_EVENT = 'userDetailsUpdated';

export function UserDetailsProvider({ children }) {
  const [userDetails, setUserDetails] = useState(DEFAULT_DETAILS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setUserDetails(getUserDetails());
    setIsHydrated(true);

    const handleStorageChange = (e) => {
      if (e.key === 'healthchat_user_details' || e.type === USER_DETAILS_UPDATE_EVENT) {
        setUserDetails(getUserDetails());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(USER_DETAILS_UPDATE_EVENT, handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(USER_DETAILS_UPDATE_EVENT, handleStorageChange);
    };
  }, []);

  const saveUserDetails = useCallback((newDetails) => {
    persistUserDetails(newDetails);
    setUserDetails({ ...DEFAULT_DETAILS, ...newDetails, updatedAt: new Date().toISOString() });
    window.dispatchEvent(new CustomEvent(USER_DETAILS_UPDATE_EVENT));
  }, []);

  const emergencyDetails = useMemo(() => ({
    hospital: {
      name: userDetails.preferredHospital || '',
      phone: userDetails.preferredHospitalPhone || '',
    },
    doctor: {
      name: userDetails.preferredDoctor || '',
      phone: userDetails.preferredDoctorPhone || '',
    },
    emergencyContact: {
      name: userDetails.emergencyContactName || '',
      phone: userDetails.emergencyContactPhone || '',
    },
    location: userDetails.location || '',
    bloodGroup: userDetails.bloodGroup || '',
    allergies: userDetails.allergies || '',
  }), [userDetails]);

  const hasEmergencyContacts = useMemo(() => !!(
    userDetails.preferredHospitalPhone ||
    userDetails.preferredDoctorPhone ||
    userDetails.emergencyContactPhone
  ), [userDetails]);

  const value = useMemo(() => ({
    userDetails,
    emergencyDetails,
    hasEmergencyContacts,
    isHydrated,
    saveUserDetails,
  }), [userDetails, emergencyDetails, hasEmergencyContacts, isHydrated, saveUserDetails]);

  return (
    <UserDetailsContext.Provider value={value}>
      {children}
    </UserDetailsContext.Provider>
  );
}

export function useUserDetails() {
  const context = useContext(UserDetailsContext);
  if (!context) {
    throw new Error('useUserDetails must be used within a UserDetailsProvider');
  }
  return context;
}

