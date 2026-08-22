'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiCalendar } from 'react-icons/fi';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';

interface CalendarEvent {
  id: string;
  symbol: string;
  type: 'earnings' | 'dividend' | 'ipo' | 'split';
  title: string;
  date: Date;
  description?: string;
}

// Mock calendar events
const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: 'e1',
    symbol: 'AAPL',
    type: 'earnings',
    title: 'Apple Q1 Earnings',
    date: new Date(2025, 0, 28),
    description: 'Apple reports Q1 2025 earnings results',
  },
  {
    id: 'e2',
    symbol: 'MSFT',
    type: 'earnings',
    title: 'Microsoft Q1 Earnings',
    date: new Date(2025, 0, 29),
    description: 'Microsoft reports quarterly earnings',
  },
  {
    id: 'e3',
    symbol: 'GOOGL',
    type: 'earnings',
    title: 'Alphabet Q4 Earnings',
    date: new Date(2025, 1, 3),
    description: 'Alphabet reports Q4 2024 earnings',
  },
  {
    id: 'e4',
    symbol: 'AMZN',
    type: 'earnings',
    title: 'Amazon Q4 Earnings',
    date: new Date(2025, 1, 6),
    description: 'Amazon reports Q4 2024 earnings',
  },
  {
    id: 'e5',
    symbol: 'NVDA',
    type: 'earnings',
    title: 'NVIDIA Q4 Earnings',
    date: new Date(2025, 2, 26),
    description: 'NVIDIA reports Q4 2025 earnings',
  },
  {
    id: 'd1',
    symbol: 'MSFT',
    type: 'dividend',
    title: 'Microsoft Dividend Payment',
    date: new Date(2025, 2, 13),
    description: 'Regular dividend payment',
  },
  {
    id: 'd2',
    symbol: 'AAPL',
    type: 'dividend',
    title: 'Apple Dividend Payment',
    date: new Date(2025, 3, 10),
    description: 'Quarterly dividend payment',
  },
  {
    id: 's1',
    symbol: 'TSLA',
    type: 'split',
    title: 'Tesla Stock Split',
    date: new Date(2025, 1, 15),
    description: '3-for-1 stock split',
  },
];

const eventTypeColors = {
  earnings: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
  dividend: 'bg-green-500/20 text-green-400 border-green-500/50',
  ipo: 'bg-purple-500/20 text-purple-400 border-purple-500/50',
  split: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
};

const eventTypeLabels = {
  earnings: 'Earnings',
  dividend: 'Dividend',
  ipo: 'IPO',
  split: 'Split',
};

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const selectedDayEvents = useMemo(() => {
    if (!selectedDate) return [];
    return MOCK_EVENTS.filter(event => isSameDay(event.date, selectedDate));
  }, [selectedDate]);

  const upcomingEvents = useMemo(() => {
    return MOCK_EVENTS.filter(event => event.date >= new Date())
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 5);
  }, []);

  const getDayEvents = (day: Date) => {
    return MOCK_EVENTS.filter(event => isSameDay(event.date, day));
  };

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient mb-2">Market Calendar</h1>
        <p className="text-dark-text-secondary">Track earnings, dividends, IPOs, and major events</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <motion.div
          className="lg:col-span-2 card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Month Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gradient">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-2">
              <motion.button
                onClick={prevMonth}
                className="p-2 rounded-lg hover:bg-dark-surface transition-colors"
                whileHover={{ scale: 1.1 }}
              >
                <FiChevronLeft size={20} />
              </motion.button>
              <motion.button
                onClick={nextMonth}
                className="p-2 rounded-lg hover:bg-dark-surface transition-colors"
                whileHover={{ scale: 1.1 }}
              >
                <FiChevronRight size={20} />
              </motion.button>
            </div>
          </div>

          {/* Weekdays Header */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center py-2 text-dark-text-secondary font-bold text-sm">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-2">
            {days.map(day => {
              const dayEvents = getDayEvents(day);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isCurrentMonth = isSameMonth(day, currentMonth);

              return (
                <motion.button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={`aspect-square p-2 rounded-lg transition-all ${
                    isSelected
                      ? 'bg-brand-primary text-white'
                      : isCurrentMonth
                      ? 'bg-dark-surface hover:bg-dark-surface/80 text-white'
                      : 'bg-dark-surface/30 text-dark-text-secondary'
                  }`}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="flex flex-col items-center justify-center h-full">
                    <span className="text-sm font-bold">{format(day, 'd')}</span>
                    {dayEvents.length > 0 && (
                      <div className="flex gap-0.5 mt-1">
                        {dayEvents.slice(0, 2).map((_, i) => (
                          <div
                            key={i}
                            className="w-1 h-1 bg-brand-secondary rounded-full"
                          />
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-xs text-brand-secondary">+{dayEvents.length - 2}</div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Selected Day Events */}
          {selectedDate && (
            <motion.div
              className="card p-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h3 className="text-lg font-bold mb-4">
                {format(selectedDate, 'EEEE, MMMM d')}
              </h3>
              {selectedDayEvents.length === 0 ? (
                <p className="text-dark-text-secondary text-sm">No events scheduled</p>
              ) : (
                <div className="space-y-3">
                  {selectedDayEvents.map(event => (
                    <motion.div
                      key={event.id}
                      className={`p-3 rounded-lg border ${eventTypeColors[event.type]}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm">{event.symbol}</p>
                          <p className="text-xs opacity-75">{event.title}</p>
                          {event.description && (
                            <p className="text-xs opacity-60 mt-1">{event.description}</p>
                          )}
                        </div>
                        <span className="text-xs font-bold px-2 py-1 bg-black/30 rounded">
                          {eventTypeLabels[event.type]}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Upcoming Events */}
          <motion.div
            className="card p-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <FiCalendar size={20} />
              Upcoming Events
            </h3>
            <div className="space-y-3">
              {upcomingEvents.map((event, index) => (
                <motion.div
                  key={event.id}
                  className={`p-3 rounded-lg border ${eventTypeColors[event.type]}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <p className="font-bold text-sm">{event.symbol}</p>
                  <p className="text-xs opacity-75">{event.title}</p>
                  <p className="text-xs opacity-60 mt-1">{format(event.date, 'MMM d, yyyy')}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
