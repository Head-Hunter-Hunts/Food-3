import { useState, useEffect } from 'react';
import { HealthData, HarvestedItem, TimelineEvent, DietPlan, FoodReview } from './types';
import { auth, db, onAuthStateChanged, onSnapshot, doc, setDoc, collection, query, orderBy, addDoc } from './firebase';
import { predictCravings, generateDietPlan, getClinicalNudge } from './services/geminiService';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function useAura() {
  const [user, setUser] = useState<any>(null);
  const [healthData, setHealthData] = useState<HealthData>({
    glucose: 95,
    hydration: 75,
    mood: 'calm',
    proteinGoal: 60,
    stressLevel: 20,
    hrv: 65,
    sleepHours: 7.5,
    activityMinutes: 30,
    conditions: ['Hypertension'],
    dietType: 'Veg',
  });

  const [harvestedItems, setHarvestedItems] = useState<HarvestedItem[]>([]);
  const [isZenModeTriggered, setIsZenModeTriggered] = useState(false);
  const [cravingPrediction, setCravingPrediction] = useState<string>("");
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [clinicalNudge, setClinicalNudge] = useState<string>("");
  const [reviews, setReviews] = useState<FoodReview[]>([]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Sync Health Data
  useEffect(() => {
    if (!user) return;

    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userDocRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.healthData) {
          // Ensure conditions and dietType are present
          setHealthData({
            ...healthData,
            ...data.healthData,
            conditions: data.healthData.conditions || [],
            dietType: data.healthData.dietType || 'Veg'
          });
        }
        if (data.cravingPrediction) {
          setCravingPrediction(data.cravingPrediction);
        }
      } else {
        setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          healthData: healthData,
          cravingPrediction: ""
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`));
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}`));

    return () => unsubscribe();
  }, [user]);

  // Sync Harvested Items
  useEffect(() => {
    if (!user) return;

    const harvestsRef = collection(db, 'users', user.uid, 'harvests');
    const q = query(harvestsRef, orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HarvestedItem));
      setHarvestedItems(items);
    }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/harvests`));

    return () => unsubscribe();
  }, [user]);

  // Sync Reviews
  useEffect(() => {
    if (!user) return; // Only sync reviews if authenticated to avoid permission denied

    const reviewsRef = collection(db, 'reviews');
    const q = query(reviewsRef, orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FoodReview));
      setReviews(items);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'reviews'));

    return () => unsubscribe();
  }, [user]);

  // Trigger AI Craving Prediction
  useEffect(() => {
    if (!user) return;

    const fetchPrediction = async () => {
      try {
        const prediction = await predictCravings(healthData);
        setCravingPrediction(prediction);
        await setDoc(doc(db, 'users', user.uid), { cravingPrediction: prediction }, { merge: true });
      } catch (error) {
        console.error("Failed to fetch craving prediction", error);
      }
    };

    const interval = setInterval(fetchPrediction, 600000);
    fetchPrediction(); 

    return () => clearInterval(interval);
  }, [user]);

  // Sync Clinical Data
  useEffect(() => {
    if (!user || !healthData) return;

    const fetchClinicalData = async () => {
      try {
        const [plan, nudge] = await Promise.all([
          generateDietPlan(healthData),
          getClinicalNudge(healthData)
        ]);
        if (plan) setDietPlan(plan);
        if (nudge) setClinicalNudge(nudge);
      } catch (error) {
        console.error("Failed to fetch clinical data", error);
      }
    };

    // Only fetch if conditions or mood changed significantly
    fetchClinicalData();
  }, [user, (healthData.conditions || []).join(','), healthData.mood]);

  const [timeline, setTimeline] = useState<TimelineEvent[]>([
    {
      time: '14:00',
      prediction: 'Stress spike predicted due to "Quarterly Review" meeting.',
      avatarState: { stressLevel: 80, mood: 'stressed' }
    },
    {
      time: '14:30',
      prediction: 'Cortisol stabilization suggested: Magnesium-rich snack.',
      avatarState: { stressLevel: 40, mood: 'calm' }
    },
    {
      time: '18:00',
      prediction: 'Energy dip expected. Pre-workout hydration recommended.',
      avatarState: { hydration: 40, mood: 'tired' }
    }
  ]);

  // Simulate real-time updates
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      const newStress = Math.max(0, Math.min(100, healthData.stressLevel + (Math.random() - 0.4) * 10));
      if (newStress > 85 && !isZenModeTriggered) {
        setIsZenModeTriggered(true);
      }

      const updatedHealth = {
        ...healthData,
        hrv: healthData.hrv + (Math.random() - 0.5) * 5,
        hydration: Math.max(0, Math.min(100, healthData.hydration - 0.1)),
        stressLevel: newStress,
      };

      setDoc(doc(db, 'users', user.uid), { healthData: updatedHealth }, { merge: true })
        .catch(err => handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`));
    }, 10000);
    return () => clearInterval(interval);
  }, [user, healthData, isZenModeTriggered]);

  const addReview = async (review: Omit<FoodReview, 'id' | 'userId' | 'timestamp'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'reviews'), {
        ...review,
        userId: user.uid,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'reviews');
    }
  };

  return { healthData, harvestedItems, timeline, setHealthData, isZenModeTriggered, setIsZenModeTriggered, user, cravingPrediction, dietPlan, clinicalNudge, reviews, addReview };
}
