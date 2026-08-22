import React, { useState } from 'react';
import {
  Sparkles,
  MapPin,
  Calendar,
  Users,
  Compass,
  Wallet,
  Car,
  Utensils,
  X,
  Check,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { POPULAR_CITIES } from '../data/citiesData';
import { GroupType, TravelStyle, TransportMode, FoodPreference, TripPlan } from '../types';

interface TripWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onTripGenerated: (newPlan: Partial<TripPlan>) => void;
}

export const TripWizard: React.FC<TripWizardProps> = ({ isOpen, onClose, onTripGenerated }) => {
  const [step, setStep] = useState<number>(1);
  const [destination, setDestination] = useState<string>('Kathmandu, Nepal');
  const [startDate, setStartDate] = useState<string>('2026-10-10');
  const [endDate, setEndDate] = useState<string>('2026-10-13');
  const [budget, setBudget] = useState<number>(750);
  const [currency, setCurrency] = useState<string>('USD');
  const [groupType, setGroupType] = useState<GroupType>('Couple');
  const [hasChildren, setHasChildren] = useState<boolean>(false);
  const [hasSeniors, setHasSeniors] = useState<boolean>(false);
  const [hasDisabled, setHasDisabled] = useState<boolean>(false);
  const [hasPet, setHasPet] = useState<boolean>(false);

  const [selectedStyles, setSelectedStyles] = useState<TravelStyle[]>([
    'Photography',
    'Historical',
    'Food Tour',
  ]);
  const [selectedTransports, setSelectedTransports] = useState<TransportMode[]>([
    'Walking',
    'Taxi',
  ]);
  const [foodPref, setFoodPref] = useState<FoodPreference>('Non-Veg');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  if (!isOpen) return null;

  const travelStylesList: TravelStyle[] = [
    'Luxury',
    'Backpacking',
    'Adventure',
    'Photography',
    'Historical',
    'Nature',
    'Spiritual',
    'Romantic',
    'Nightlife',
    'Shopping',
    'Food Tour',
  ];

  const transportsList: TransportMode[] = [
    'Walking',
    'Bicycle',
    'Bus',
    'Metro',
    'Taxi',
    'Rental Bike',
    'Rental Car',
  ];

  const foodPrefsList: FoodPreference[] = [
    'Veg',
    'Non-Veg',
    'Vegan',
    'Halal',
    'Gluten-Free',
    'Any',
  ];

  const toggleStyle = (style: TravelStyle) => {
    if (selectedStyles.includes(style)) {
      setSelectedStyles(selectedStyles.filter((s) => s !== style));
    } else {
      setSelectedStyles([...selectedStyles, style]);
    }
  };

  const toggleTransport = (mode: TransportMode) => {
    if (selectedTransports.includes(mode)) {
      setSelectedTransports(selectedTransports.filter((m) => m !== mode));
    } else {
      setSelectedTransports([...selectedTransports, mode]);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      // Send request to AI server
      const res = await fetch('/api/ai/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination,
          startDate,
          endDate,
          budget,
          currency,
          travelGroup: groupType,
          travelStyle: selectedStyles,
          dietary: foodPref,
          transport: selectedTransports,
        }),
      });

      const data = await res.json();
      if (data.plan) {
        onTripGenerated(data.plan);
      } else {
        // Fallback local generated data
        onTripGenerated({
          destination,
          startDate,
          endDate,
          totalBudget: budget,
          currency,
          travelGroup: groupType,
          travelStyle: selectedStyles,
        });
      }
    } catch (e) {
      console.error('Generation error', e);
      onTripGenerated({
        destination,
        startDate,
        endDate,
        totalBudget: budget,
        currency,
        travelGroup: groupType,
        travelStyle: selectedStyles,
      });
    } finally {
      setIsGenerating(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-display">Create New AI Trip Plan</h2>
              <p className="text-xs text-slate-400">Step {step} of 3 • Customizing VoyageAI Intelligence</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="w-full bg-slate-800 h-1">
          <div
            className="bg-gradient-to-r from-teal-500 to-cyan-400 h-1 transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-teal-400 mb-2">
                  Destination
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Kathmandu, Tokyo, Paris, Zurich..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Popular City Quick Selections */}
              <div>
                <span className="text-xs text-slate-400 mb-2 block">Popular Destinations:</span>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_CITIES.map((city) => (
                    <button
                      key={city.id}
                      onClick={() => setDestination(`${city.name}, ${city.country}`)}
                      className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${
                        destination.includes(city.name)
                          ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                          : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {city.name}, {city.country}
                    </button>
                  ))}
                </div>
              </div>

              {/* Travel Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                  />
                </div>
              </div>

              {/* Budget */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Total Estimated Budget
                  </label>
                  <div className="relative">
                    <Wallet className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="number"
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="JPY">JPY (¥)</option>
                    <option value="NPR">NPR (Rs.)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-teal-400 mb-2">
                  Who are you traveling with?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['Solo', 'Couple', 'Family', 'Friends'] as GroupType[]).map((group) => (
                    <button
                      key={group}
                      onClick={() => setGroupType(group)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        groupType === group
                          ? 'bg-teal-500/20 border-teal-500 text-teal-300 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {group}
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Accommodations */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Special Group Accommodations
                </label>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="flex items-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasChildren}
                      onChange={(e) => setHasChildren(e.target.checked)}
                      className="accent-teal-500"
                    />
                    <span>Children</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasSeniors}
                      onChange={(e) => setHasSeniors(e.target.checked)}
                      className="accent-teal-500"
                    />
                    <span>Senior Citizens</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasDisabled}
                      onChange={(e) => setHasDisabled(e.target.checked)}
                      className="accent-teal-500"
                    />
                    <span>Wheelchair / Accessibility</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasPet}
                      onChange={(e) => setHasPet(e.target.checked)}
                      className="accent-teal-500"
                    />
                    <span>Traveling with Pet</span>
                  </label>
                </div>
              </div>

              {/* Travel Style */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Preferred Travel Style (Select multiple)
                </label>
                <div className="flex flex-wrap gap-2">
                  {travelStylesList.map((style) => {
                    const isSelected = selectedStyles.includes(style);
                    return (
                      <button
                        key={style}
                        onClick={() => toggleStyle(style)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${
                          isSelected
                            ? 'bg-teal-500/20 border-teal-500 text-teal-300 font-semibold'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {style}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 animate-fade-in">
              {/* Transport */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-teal-400 mb-2">
                  Preferred Transportation
                </label>
                <div className="flex flex-wrap gap-2">
                  {transportsList.map((mode) => {
                    const isSelected = selectedTransports.includes(mode);
                    return (
                      <button
                        key={mode}
                        onClick={() => toggleTransport(mode)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${
                          isSelected
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-semibold'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Food Preference */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Dietary & Food Preference
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {foodPrefsList.map((f) => (
                    <button
                      key={f}
                      onClick={() => setFoodPref(f)}
                      className={`p-2.5 text-xs rounded-xl border text-center transition-all ${
                        foodPref === f
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Notice */}
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <span>
                  VoyageAI will calculate hour-by-hour schedules, optimize map routes (TSP), estimate travel fares, crowd levels, and best photography times.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950/50">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 text-xs font-medium bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-5 py-2 text-xs font-bold bg-teal-500 text-slate-950 rounded-xl hover:bg-teal-400 transition-all shadow-md shadow-teal-500/20"
            >
              Next Step
            </button>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold bg-gradient-to-r from-teal-400 to-cyan-400 text-slate-950 rounded-xl hover:brightness-110 transition-all shadow-lg shadow-teal-500/25 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Smart Itinerary...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate AI Itinerary</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
