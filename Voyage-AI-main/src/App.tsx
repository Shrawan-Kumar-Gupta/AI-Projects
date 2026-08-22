import React, { useState } from 'react';
import { Header } from './components/Header';
import { TripWizard } from './components/TripWizard';
import { ItineraryView } from './components/ItineraryView';
import { SmartMapView } from './components/SmartMapView';
import { BudgetPlanner } from './components/BudgetPlanner';
import { WeatherWidget } from './components/WeatherWidget';
import { AiRecommendations } from './components/AiRecommendations';
import { PackingAssistant } from './components/PackingAssistant';
import { JournalMemories } from './components/JournalMemories';
import { EmergencyHub } from './components/EmergencyHub';
import { ProfileSettings } from './components/ProfileSettings';
import { AdminDashboard } from './components/AdminDashboard';
import { ShareExportModal } from './components/ShareExportModal';

import { INITIAL_TRIP_PLAN, DEFAULT_USER_PROFILE } from './data/mockData';
import { optimizeItineraryRoute } from './utils/tspOptimizer';
import { TripPlan, UserProfile, Expense, JournalEntry, TripItem } from './types';
import { Zap, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [currentTrip, setCurrentTrip] = useState<TripPlan>(INITIAL_TRIP_PLAN);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [activeTab, setActiveTab] = useState<string>('itinerary');
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [selectedMapLoc, setSelectedMapLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [optNotification, setOptNotification] = useState<string | null>(null);

  // Toggle item completed status
  const handleItemToggle = (dayNum: number, itemId: string) => {
    const updatedDays = currentTrip.days.map((day) => {
      if (day.dayNumber === dayNum) {
        const updatedItems = day.items.map((item) =>
          item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        return { ...day, items: updatedItems };
      }
      return day;
    });
    setCurrentTrip({ ...currentTrip, days: updatedDays });
  };

  // Optimize Route using TSP algorithm
  const handleOptimizeRoute = () => {
    let totalSavedDist = 0;
    let totalSavedTime = 0;

    const newDays = currentTrip.days.map((day) => {
      const { optimizedItems, savedDistanceKm, savedTimeMin } = optimizeItineraryRoute(day.items);
      totalSavedDist += savedDistanceKm;
      totalSavedTime += savedTimeMin;
      return { ...day, items: optimizedItems };
    });

    setCurrentTrip({
      ...currentTrip,
      days: newDays,
      routeOptimized: true,
    });

    setOptNotification(
      `TSP Route Optimization Applied! Saved ~${totalSavedDist.toFixed(1)} km & ~${totalSavedTime} minutes of travel!`
    );
    setTimeout(() => setOptNotification(null), 5000);
  };

  // Open specific location on Leaflet Map
  const handleOpenMapLocation = (lat: number, lng: number) => {
    setSelectedMapLoc({ lat, lng });
    setActiveTab('map');
  };

  // Handle Add Expense
  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    const exp: Expense = { ...newExp, id: 'exp-' + Date.now() };
    const updatedExpenses = [exp, ...currentTrip.expenses];
    setCurrentTrip({ ...currentTrip, expenses: updatedExpenses });
  };

  // Delete Expense
  const handleDeleteExpense = (id: string) => {
    const updatedExpenses = currentTrip.expenses.filter((e) => e.id !== id);
    setCurrentTrip({ ...currentTrip, expenses: updatedExpenses });
  };

  // Toggle Packing Item
  const handleTogglePackingItem = (catIdx: number, itemId: string) => {
    const newList = [...currentTrip.packingList];
    newList[catIdx].items = newList[catIdx].items.map((it) =>
      it.id === itemId ? { ...it, checked: !it.checked } : it
    );
    setCurrentTrip({ ...currentTrip, packingList: newList });
  };

  // Add Custom Packing Item
  const handleAddPackingItem = (catIdx: number, itemName: string) => {
    const newList = [...currentTrip.packingList];
    newList[catIdx].items.push({
      id: 'pack-' + Date.now(),
      name: itemName,
      checked: false,
      essential: false,
    });
    setCurrentTrip({ ...currentTrip, packingList: newList });
  };

  // Add Journal Entry
  const handleAddJournalEntry = (newEntry: Omit<JournalEntry, 'id'>) => {
    const entry: JournalEntry = { ...newEntry, id: 'j-' + Date.now() };
    setCurrentTrip({ ...currentTrip, journal: [entry, ...currentTrip.journal] });
  };

  // Delete Journal Entry
  const handleDeleteJournalEntry = (id: string) => {
    setCurrentTrip({
      ...currentTrip,
      journal: currentTrip.journal.filter((j) => j.id !== id),
    });
  };

  // Add Recommended Place to Itinerary Schedule
  const handleAddPlaceToItinerary = (place: any) => {
    const newItem: TripItem = {
      id: 'item-' + Date.now(),
      time: '04:00 PM',
      endTime: '05:30 PM',
      title: place.title,
      category: 'attraction',
      lat: place.lat,
      lng: place.lng,
      locationName: place.title,
      description: place.description,
      spend: 15,
      travelTimeMin: 15,
      distanceKm: 2.5,
      fare: 200,
      crowdLevel: 'Medium',
      photoSpot: 'Panoramic Viewpoint',
      bestTimeForPhoto: place.bestTime || 'Afternoon',
      nearbyFoods: ['Local Snacks', 'Tea'],
      recommendedStay: '1 Hour 30 Mins',
      transportType: 'Taxi',
      rating: place.rating || 4.8,
      openingHours: '09:00 AM - 06:00 PM',
      entryFee: 'Standard Entry',
      safetyRating: 5,
      image: place.image,
      completed: false,
    };

    const firstDay = currentTrip.days[0];
    const updatedDay = { ...firstDay, items: [...firstDay.items, newItem] };
    const updatedDays = [updatedDay, ...currentTrip.days.slice(1)];

    setCurrentTrip({ ...currentTrip, days: updatedDays });
  };

  // Handle Newly Generated Trip Plan
  const handleTripGenerated = (newPlanPartial: Partial<TripPlan>) => {
    if (newPlanPartial.days && newPlanPartial.days.length > 0) {
      setCurrentTrip({
        ...INITIAL_TRIP_PLAN,
        ...newPlanPartial,
        id: 'trip-' + Date.now(),
      } as TripPlan);
    } else {
      // Customize destination of existing trip
      setCurrentTrip({
        ...currentTrip,
        title: `Unforgettable ${newPlanPartial.destination || 'Travel'} Adventure`,
        destination: newPlanPartial.destination || currentTrip.destination,
        startDate: newPlanPartial.startDate || currentTrip.startDate,
        endDate: newPlanPartial.endDate || currentTrip.endDate,
        totalBudget: newPlanPartial.totalBudget || currentTrip.totalBudget,
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-white pb-12">
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentTrip={currentTrip}
        userProfile={userProfile}
        onNewTripClick={() => setIsWizardOpen(true)}
        onShareClick={() => setIsShareModalOpen(true)}
      />

      {/* Route Optimization Toast Notification */}
      {optNotification && (
        <div className="max-w-7xl mx-auto px-4 mt-4 w-full animate-fade-in">
          <div className="p-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-lg">
            <Zap className="w-4 h-4 text-slate-950 fill-current" />
            <span>{optNotification}</span>
          </div>
        </div>
      )}

      {/* Main View Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex-1 w-full">
        {activeTab === 'itinerary' && (
          <ItineraryView
            tripPlan={currentTrip}
            onItemToggle={handleItemToggle}
            onOptimizeRoute={handleOptimizeRoute}
            onOpenMapLocation={handleOpenMapLocation}
          />
        )}

        {activeTab === 'map' && (
          <SmartMapView
            tripPlan={currentTrip}
            onOptimizeRoute={handleOptimizeRoute}
            selectedLocation={selectedMapLoc}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetPlanner
            tripPlan={currentTrip}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeTab === 'weather' && (
          <WeatherWidget
            destination={currentTrip.destination}
            weather={currentTrip.days[0]?.weather || INITIAL_TRIP_PLAN.days[0].weather}
          />
        )}

        {activeTab === 'recommendations' && (
          <AiRecommendations
            tripPlan={currentTrip}
            onAddPlaceToItinerary={handleAddPlaceToItinerary}
          />
        )}

        {activeTab === 'packing' && (
          <PackingAssistant
            tripPlan={currentTrip}
            onToggleItem={handleTogglePackingItem}
            onAddItem={handleAddPackingItem}
          />
        )}

        {activeTab === 'journal' && (
          <JournalMemories
            entries={currentTrip.journal}
            onAddEntry={handleAddJournalEntry}
            onDeleteEntry={handleDeleteJournalEntry}
          />
        )}

        {activeTab === 'emergency' && (
          <EmergencyHub tripPlan={currentTrip} userProfile={userProfile} />
        )}

        {activeTab === 'profile' && (
          <ProfileSettings
            userProfile={userProfile}
            onSaveProfile={(p) => setUserProfile(p)}
          />
        )}

        {activeTab === 'admin' && <AdminDashboard />}
      </main>

      {/* Modals */}
      <TripWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onTripGenerated={handleTripGenerated}
      />

      <ShareExportModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        tripPlan={currentTrip}
      />
    </div>
  );
}
