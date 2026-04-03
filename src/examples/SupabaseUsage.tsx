import React, { useState, useEffect } from 'react';
// For React Native/Expo: import { View, Text, Button, TextInput, ScrollView } from 'react-native';
import * as authService from '../services/auth';
import * as profileService from '../services/profile';
import * as cycleService from '../services/cycle';
import * as symptomService from '../services/symptoms';
import * as recommendationService from '../services/recommendations';
import * as subscriptionService from '../services/subscription';
import { useAuth } from '../context/AuthContext';

/**
 * EXAMPLE USAGE IN SCREENS
 * This file demonstrates how to use the services in a React context.
 * For React Native, replace <div> with <View>, <p> with <Text>, etc.
 */

export const AuthScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const handleSignUp = async () => {
    const { data, error } = await authService.signUp(email, password, fullName);
    if (error) {
      console.error('Signup Error:', error);
    } else {
      console.log('Signup Success:', data);
    }
  };

  const handleSignIn = async () => {
    const { data, error } = await authService.signIn(email, password);
    if (error) {
      console.error('SignIn Error:', error);
    } else {
      console.log('SignIn Success:', data);
    }
  };

  return (
    <div>
      <input placeholder="Full Name" onChange={(e) => setFullName(e.target.value)} value={fullName} />
      <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} value={email} />
      <input placeholder="Password" type="password" onChange={(e) => setPassword(e.target.value)} value={password} />
      <button onClick={handleSignUp}>Sign Up</button>
      <button onClick={handleSignIn}>Sign In</button>
    </div>
  );
};

export const ProfileScreen = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.full_name || '');

  const handleUpdate = async () => {
    if (!user) return;
    const { data, error } = await profileService.updateProfile(user.id, { full_name: name });
    if (error) {
      console.error('Update Profile Error:', error);
    } else {
      console.log('Update Profile Success:', data);
      await refreshProfile();
    }
  };

  return (
    <div>
      <h3>Welcome, {profile?.full_name}</h3>
      <input placeholder="Update Name" onChange={(e) => setName(e.target.value)} value={name} />
      <button onClick={handleUpdate}>Update Profile</button>
    </div>
  );
};

export const TrackerScreen = () => {
  const { user } = useAuth();
  const [symptoms, setSymptoms] = useState<string[]>([]);

  const logSymptoms = async () => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await symptomService.saveSymptoms({
      user_id: user.id,
      log_date: today,
      symptoms: symptoms as any,
      notes: 'Feeling okay'
    });
    
    if (error) console.error('Log Symptoms Error:', error);
    else console.log('Log Symptoms Success:', data);
  };

  const fetchTodaySymptoms = async () => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await symptomService.getSymptomsByDate(user.id, today);
    if (data) setSymptoms(data.symptoms);
  };

  useEffect(() => {
    fetchTodaySymptoms();
  }, [user]);

  return (
    <div>
      <p>Today's Symptoms: {symptoms.join(', ')}</p>
      <button onClick={logSymptoms}>Log Symptoms</button>
    </div>
  );
};

export const InsightsScreen = () => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      
      // Check subscription
      const { data: sub } = await subscriptionService.getSubscriptionStatus(user.id);
      setIsPro(sub?.status === 'active');

      // Get recommendations
      const { data: recs } = await recommendationService.getLatestRecommendations(user.id);
      if (recs) setRecommendations(recs);
    };
    
    loadData();
  }, [user]);

  return (
    <div style={{ overflowY: 'auto' }}>
      <h4>{isPro ? 'PRO Plan Active' : 'Free Plan'}</h4>
      {recommendations.map((rec, index) => (
        <div key={index} style={{ marginBottom: 10 }}>
          <p><strong>Insight:</strong> {rec.insight}</p>
          <p><strong>Lifestyle:</strong> {rec.lifestyle?.join(', ')}</p>
        </div>
      ))}
    </div>
  );
};
