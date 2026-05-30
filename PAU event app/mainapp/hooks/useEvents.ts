
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/contexts/AuthContext';
import { mockEvents } from '@/data/mockData';
import { Event, Registration } from '@/types';

export function useEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load mock events
  useEffect(() => {
    // console.log('useEvents: Loading mock events');
    setEvents(mockEvents);
    setLoading(false);
    setError(null);
  }, []);

  // Initialize registrations from AsyncStorage
  useEffect(() => {
    if (!user?.id) {
      console.log('useEvents: No user ID, so itll skip registrations load');
      return;
    }

    const loadRegistrations = async () => {
      console.log('useEvents: Loading registrations for user', user.id);
      
      try {
        const savedRegistrations = await AsyncStorage.getItem(`registrations_${user.id}`);
        if (savedRegistrations) {
          const regsData = JSON.parse(savedRegistrations);
          setRegistrations(regsData);
          //console.log('useEvents: Loaded', regsData.length, 'registrations from AsyncStorage');
        }
      } catch (err) {
        console.error('useEvents: Error loading registrations from AsyncStorage', err);
      }
    };

    loadRegistrations();
  }, [user?.id]);

  const registerForEvent = async (eventId: string, userId: string) => {
    //console.log('useEvents: Registering user', userId, 'for event', eventId);
    
    if (!user?.id) {
      console.error('useEvents: No user logged in');
      setError('You must be logged in to register');
      return false;
    }

    try {
      // Check if already registered
      const existingRegs = registrations.filter(
        r => r.eventId === eventId && r.userId === userId
      );
      
      if (existingRegs.length > 0) {
        console.log('useEvents: User already registered for this event');
        setError('You are already registered for this event');
        return false;
      }

      const event = events.find(e => e.id === eventId);
      if (!event || event.remainingSeats <= 0) {
        console.error('useEvents: Event not found or no seats available');
        setError('No seats available for this event');
        return false;
      }

      // Create registration locally
      const newReg: Registration = {
        id: `reg-${eventId}-${userId}-${Date.now()}`,
        userId,
        eventId,
        registeredAt: new Date().toISOString(),
        qrCode: `QR-${eventId}-${userId}-${Date.now()}`,
        attended: false,
      };

      // Update registrations
      const updatedRegs = [...registrations, newReg];
      setRegistrations(updatedRegs);
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(`registrations_${user.id}`, JSON.stringify(updatedRegs));

      // Update event's remaining seats
      const updatedEvents = events.map(e => 
        e.id === eventId ? { ...e, remainingSeats: e.remainingSeats - 1 } : e
      );
      setEvents(updatedEvents);

      console.log('useEvents: Registration successful, ID:', newReg.id);
      setError(null);
      return true;
    } catch (err: any) {
      console.error('useEvents: Failed to register', err);
      setError('Failed to register for event');
      return false;
    }
  };

  const cancelRegistration = async (registrationId: string) => {
    console.log('useEvents: Cancelling registration', registrationId);
    
    try {
      const registration = registrations.find(r => r.id === registrationId);
      if (!registration) {
        console.error('useEvents: Registration not found');
        setError('Registration not found');
        return false;
      }

      // Update registrations
      const updatedRegs = registrations.filter(r => r.id !== registrationId);
      setRegistrations(updatedRegs);
      
      // Save to AsyncStorage
      if (user?.id) {
        await AsyncStorage.setItem(`registrations_${user.id}`, JSON.stringify(updatedRegs));
      }

      // Update event's remaining seats
      const updatedEvents = events.map(e => 
        e.id === registration.eventId ? { ...e, remainingSeats: e.remainingSeats + 1 } : e
      );
      setEvents(updatedEvents);

      console.log('useEvents: Registration cancelled successfully');
      setError(null);
      return true;
    } catch (err: any) {
      console.error('useEvents: Failed to cancel registration', err);
      setError('Failed to cancel registration');
      return false;
    }
  };

  const getRegisteredEvents = (userId: string) => {
    const userRegistrations = registrations.filter(r => r.userId === userId);
    console.log('useEvents: Getting registered events for user', userId, '- found', userRegistrations.length);
    return events.filter(e => 
      userRegistrations.some(r => r.eventId === e.id)
    );
  };

  const isRegistered = (eventId: string, userId: string) => {
    const registered = registrations.some(r => r.eventId === eventId && r.userId === userId);
    console.log('useEvents: Checking if user', userId, 'is registered for event', eventId, ':', registered);
    return registered;
  };

  const getRegistration = (eventId: string, userId: string) => {
    const registration = registrations.find(r => r.eventId === eventId && r.userId === userId);
    console.log('useEvents: Getting registration for event', eventId, 'and user', userId, ':', registration ? 'found' : 'not found');
    return registration;
  };

  return {
    events,
    registrations,
    loading,
    error,
    registerForEvent,
    cancelRegistration,
    getRegisteredEvents,
    isRegistered,
    getRegistration,
  };
}
