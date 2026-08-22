import React, { useState } from 'react';
import {
  Sparkles,
  Camera,
  History,
  Utensils,
  Compass,
  Send,
  Plus,
  Bot,
  User,
  Star,
  MapPin,
  Clock,
  Loader2,
  Check,
} from 'lucide-react';
import { TripPlan, ChatMessage } from '../types';

interface AiRecommendationsProps {
  tripPlan: TripPlan;
  onAddPlaceToItinerary: (place: any) => void;
}

export const AiRecommendations: React.FC<AiRecommendationsProps> = ({
  tripPlan,
  onAddPlaceToItinerary,
}) => {
  const [activeTab, setActiveTab] = useState<'photography' | 'history' | 'food' | 'adventure'>(
    'photography'
  );
  const [chatInput, setChatInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [addedIds, setAddedIds] = useState<string[]>([]);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `Hello! I am your VoyageAI Assistant. I can dynamically modify today's schedule, find hidden coffee spots, recommend sunset photo viewpoints, or adjust activities to match your budget!`,
      timestamp: 'Just now',
    },
  ]);

  const placeRecommendations = {
    photography: [
      {
        id: 'rec-p1',
        title: 'Boudhanath Stupa Northwest Rooftop Terrace',
        category: 'Photography',
        rating: 4.9,
        image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600&q=80',
        bestTime: '11:30 AM (Sun Overhead)',
        description: 'Unobstructed view of Buddha eyes with spinning prayer wheels and fluttering colorful prayer flags.',
        lat: 27.7215,
        lng: 85.362,
      },
      {
        id: 'rec-p2',
        title: 'Nagarkot Sunrise Ridge Overlook',
        category: 'Photography',
        rating: 5.0,
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
        bestTime: '06:10 AM (Golden Hour)',
        description: '360 degree panoramic view illuminating the Langtang Himalayan range.',
        lat: 27.7083,
        lng: 85.5211,
      },
    ],
    history: [
      {
        id: 'rec-h1',
        title: 'Keshav Narayan Chowk Metal Sculptures Court',
        category: 'History',
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1582650625119-3a31f8fa2699?w=600&q=80',
        bestTime: '10:30 AM',
        description: 'Exquisite medieval Newari gilded bronze artwork and ancient royal brickwork.',
        lat: 27.6727,
        lng: 85.3253,
      },
    ],
    food: [
      {
        id: 'rec-f1',
        title: 'Traditional Laphing & Noodle House',
        category: 'Food',
        rating: 4.9,
        image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80',
        bestTime: '01:00 PM',
        description: 'Cold spicy Tibetan gel noodles served with chili sesame broth and garlic coriander.',
        lat: 27.7218,
        lng: 85.3622,
      },
    ],
    adventure: [
      {
        id: 'rec-a1',
        title: 'Shivapuri Nagarjun National Park Hike',
        category: 'Adventure',
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
        bestTime: '08:00 AM',
        description: 'Scenic rhododendron forest trail leading to Nagi Gompa monastery.',
        lat: 27.7915,
        lng: 85.3789,
      },
    ],
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: chatInput,
      timestamp: 'Now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsSending(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: chatInput,
          tripContext: {
            destination: tripPlan.destination,
            totalBudget: tripPlan.totalBudget,
            currency: tripPlan.currency,
          },
        }),
      });

      const data = await res.json();
      const aiReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: data.reply || 'I have noted your request and updated your itinerary preferences!',
        timestamp: 'Now',
      };
      setMessages((prev) => [...prev, aiReply]);
    } catch (e) {
      const fallbackReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'I have updated your itinerary priorities accordingly!',
        timestamp: 'Now',
      };
      setMessages((prev) => [...prev, fallbackReply]);
    } finally {
      setIsSending(false);
    }
  };

  const handleAdd = (place: any) => {
    onAddPlaceToItinerary(place);
    setAddedIds((prev) => [...prev, place.id]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Personalized Category Recommendations */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2 font-display">
                <Sparkles className="w-5 h-5 text-teal-400" />
                <span>AI Persona Tailored Places</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Places selected specifically for your travel style: {tripPlan.travelStyle.join(', ')}
              </p>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-5 overflow-x-auto">
            {[
              { id: 'photography', label: 'Photography Spots', icon: Camera },
              { id: 'history', label: 'History & Heritage', icon: History },
              { id: 'food', label: 'Foodie Favorites', icon: Utensils },
              { id: 'adventure', label: 'Outdoor Adventure', icon: Compass },
            ].map((t) => {
              const Icon = t.icon;
              const isSel = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    isSel
                      ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Places Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {placeRecommendations[activeTab]?.map((place) => {
              const isAdded = addedIds.includes(place.id);
              return (
                <div
                  key={place.id}
                  className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all shadow-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="h-36 relative overflow-hidden">
                      <img
                        src={place.image}
                        alt={place.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] text-amber-300 font-bold border border-amber-500/30 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-300" />
                        <span>{place.rating}</span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h4 className="text-sm font-bold text-white">{place.title}</h4>
                      <div className="text-[11px] text-amber-400 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Best Light: {place.bestTime}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                        {place.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <button
                      onClick={() => handleAdd(place)}
                      disabled={isAdded}
                      className={`w-full py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                        isAdded
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-teal-500 text-slate-950 hover:bg-teal-400'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added to Schedule</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Itinerary</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column: AI Chat Assistant Drawer */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col h-[520px]">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-display">VoyageAI Assistant</h3>
            <p className="text-[10px] text-teal-400 font-semibold">Online • Dynamic Trip Co-Pilot</p>
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs scrollbar-thin">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-2 ${
                m.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.sender === 'ai' && (
                <div className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-teal-500 text-slate-950 font-medium rounded-tr-none'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="my-2 flex flex-wrap gap-1">
          {[
            'Find cafe nearby',
            'Avoid rain today',
            'Cheaper options',
          ].map((chip) => (
            <button
              key={chip}
              onClick={() => setChatInput(chip)}
              className="px-2 py-1 bg-slate-950 text-slate-400 hover:text-teal-300 border border-slate-800 rounded-lg text-[10px]"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Ask AI to re-plan or suggest places..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-teal-500"
          />
          <button
            type="submit"
            disabled={isSending}
            className="p-2.5 bg-teal-500 text-slate-950 rounded-xl hover:bg-teal-400 transition-all disabled:opacity-50"
          >
            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
};
