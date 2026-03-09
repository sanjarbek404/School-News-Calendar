import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addDays,
  parseISO,
} from 'date-fns';
import { uz } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, LogOut, Trash2, Edit3, User as UserIcon, ShieldAlert } from 'lucide-react';
import { User, SchoolEvent, EventType } from '../types';
import { getEvents, saveEvents, setCurrentUser } from '../lib/storage';

interface CalendarProps {
  user: User;
  onLogout: () => void;
}

const EVENT_COLORS: Record<EventType, string> = {
  exam: 'bg-rose-100 text-rose-700 border-rose-200',
  holiday: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  meeting: 'bg-blue-100 text-blue-700 border-blue-200',
  activity: 'bg-amber-100 text-amber-700 border-amber-200',
};

const EVENT_LABELS: Record<EventType, string> = {
  exam: 'Imtihon',
  holiday: "Ta'til",
  meeting: 'Majlis',
  activity: 'Tadbir',
};

export default function Calendar({ user, onLogout }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SchoolEvent | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [time, setTime] = useState('09:00');
  const [type, setType] = useState<EventType>('activity');

  useEffect(() => {
    setEvents(getEvents());
  }, []);

  const handleLogout = () => {
    setCurrentUser(null);
    onLogout();
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const onDateClick = (day: Date) => {
    setSelectedDate(day);
  };

  const openModal = (event?: SchoolEvent) => {
    if (event) {
      if (event.createdBy === 'system' && user.role !== 'admin') {
        alert("Tizim tomonidan qo'shilgan bayramlarni faqat admin o'zgartira oladi.");
        return;
      }
      setEditingEvent(event);
      setTitle(event.title);
      setDescription(event.description);
      setTime(event.time);
      setType(event.type);
      setSelectedDate(parseISO(event.date));
    } else {
      setEditingEvent(null);
      setTitle('');
      setDescription('');
      setTime('09:00');
      setType('activity');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEvent(null);
  };

  const saveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const newEvent: SchoolEvent = {
      id: editingEvent ? editingEvent.id : crypto.randomUUID(),
      title,
      description,
      date: format(selectedDate, 'yyyy-MM-dd'),
      time,
      type,
      createdBy: editingEvent ? editingEvent.createdBy : user.id,
    };

    let updatedEvents;
    if (editingEvent) {
      updatedEvents = events.map((ev) => (ev.id === editingEvent.id ? newEvent : ev));
    } else {
      updatedEvents = [...events, newEvent];
    }

    setEvents(updatedEvents);
    saveEvents(updatedEvents);
    closeModal();
  };

  const deleteEvent = (event: SchoolEvent) => {
    if (event.createdBy === 'system' && user.role !== 'admin') {
      alert("Tizim tomonidan qo'shilgan bayramlarni faqat admin o'chira oladi.");
      return;
    }
    if (confirm("Rostdan ham bu tadbirni o'chirmoqchimisiz?")) {
      const updatedEvents = events.filter((ev) => ev.id !== event.id);
      setEvents(updatedEvents);
      saveEvents(updatedEvents);
    }
  };

  const renderHeader = () => {
    return (
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <button onClick={prevMonth} className="p-2 rounded-full hover:bg-white/50 transition-colors bg-white shadow-sm border border-slate-200">
              <ChevronLeft className="text-slate-600" size={20} />
            </button>
            <button onClick={nextMonth} className="p-2 rounded-full hover:bg-white/50 transition-colors bg-white shadow-sm border border-slate-200">
              <ChevronRight className="text-slate-600" size={20} />
            </button>
          </div>
          <h2 className="text-3xl font-bold text-slate-800 capitalize tracking-tight">
            {format(currentDate, 'MMMM yyyy', { locale: uz })}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-full font-medium shadow-sm">
            <UserIcon size={18} className="text-indigo-500" />
            <span className="hidden sm:inline">{user.name}</span>
            <span className="text-xs px-2 py-0.5 bg-slate-100 rounded-full text-slate-500 uppercase tracking-wider ml-2">
              {user.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 text-slate-600 hover:text-red-600 px-4 py-2 rounded-full font-medium transition-all shadow-sm"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Chiqish</span>
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = [];
    const startDate = startOfWeek(currentDate, { weekStartsOn: 1 });

    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className="text-center font-semibold text-xs text-slate-400 py-3 uppercase tracking-widest">
          {format(addDays(startDate, i), 'EEEEEE', { locale: uz })}
        </div>
      );
    }
    return <div className="grid grid-cols-7 mb-2">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = '';

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, 'd');
        const cloneDay = day;
        const dayEvents = events.filter((e) => e.date === format(cloneDay, 'yyyy-MM-dd'));
        const isSelected = isSameDay(day, selectedDate);
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isToday = isSameDay(day, new Date());

        days.push(
          <div
            key={day.toString()}
            onClick={() => onDateClick(cloneDay)}
            className={`min-h-[120px] p-2 border-b border-r border-slate-100 transition-all cursor-pointer relative group
              ${!isCurrentMonth ? 'bg-slate-50/30 text-slate-400' : 'bg-white text-slate-700'}
              ${isSelected ? 'bg-indigo-50/30 z-10' : 'hover:bg-slate-50'}
            `}
          >
            <div className="flex justify-between items-start mb-2">
              <span
                className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors
                  ${isToday ? 'bg-indigo-600 text-white shadow-md' : ''}
                  ${isSelected && !isToday ? 'bg-indigo-100 text-indigo-700' : ''}
                  ${!isToday && !isSelected && isCurrentMonth ? 'text-slate-700' : ''}
                `}
              >
                {formattedDate}
              </span>
              
              {(user.role === 'admin' || user.role === 'teacher') && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDateClick(cloneDay);
                    openModal();
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all"
                >
                  <Plus size={16} />
                </button>
              )}
            </div>

            <div className="space-y-1.5 overflow-y-auto max-h-[70px] no-scrollbar">
              {dayEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDateClick(cloneDay);
                    if (user.role === 'admin' || user.role === 'teacher' || ev.createdBy === user.id) {
                      openModal(ev);
                    }
                  }}
                  className={`text-xs px-2 py-1.5 rounded-md border truncate transition-opacity ${EVENT_COLORS[ev.type]} ${
                    (user.role === 'admin' || user.role === 'teacher' || ev.createdBy === user.id) ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                  }`}
                  title={ev.title}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium truncate">{ev.title}</span>
                    {ev.createdBy === 'system' && <ShieldAlert size={10} className="ml-1 opacity-50 flex-shrink-0" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {rows}
      </div>
    );
  };

  const selectedDayEvents = events
    .filter((e) => e.date === format(selectedDate, 'yyyy-MM-dd'))
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto">
        {renderHeader()}
        
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          <div className="xl:col-span-3">
            {renderDays()}
            {renderCells()}
          </div>
          
          <div className="xl:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-8">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <CalendarIcon className="text-indigo-500" size={20} />
                  {format(selectedDate, 'd MMMM, yyyy', { locale: uz })}
                </h3>
              </div>

              {(user.role === 'admin' || user.role === 'teacher') && (
                <button
                  onClick={() => openModal()}
                  className="w-full mb-6 bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Plus size={18} />
                  Yangi tadbir
                </button>
              )}

              <div className="space-y-4">
                {selectedDayEvents.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                    <p className="text-slate-400 text-sm">Bu kunda tadbirlar yo'q</p>
                  </div>
                ) : (
                  selectedDayEvents.map((ev) => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={ev.id}
                      className={`p-4 rounded-xl border ${EVENT_COLORS[ev.type]} bg-opacity-40 backdrop-blur-sm`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-white/60 text-slate-700">
                          {EVENT_LABELS[ev.type]}
                        </span>
                        <span className="text-sm font-semibold opacity-80 bg-white/40 px-2 py-0.5 rounded-md">{ev.time}</span>
                      </div>
                      <h4 className="font-bold text-base mb-1.5 leading-tight">{ev.title}</h4>
                      {ev.description && (
                        <p className="text-sm opacity-80 line-clamp-2 mb-4 leading-relaxed">{ev.description}</p>
                      )}
                      
                      {(user.role === 'admin' || user.role === 'teacher' || ev.createdBy === user.id) && (
                        <div className="flex justify-end gap-2 mt-2 pt-3 border-t border-black/5">
                          <button
                            onClick={() => openModal(ev)}
                            className="p-1.5 rounded-lg hover:bg-white/60 transition-colors"
                            title="Tahrirlash"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => deleteEvent(ev)}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-600 transition-colors"
                            title="O'chirish"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Add/Edit Event */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200"
            >
              <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-lg font-bold text-slate-800">
                  {editingEvent ? 'Tadbirni tahrirlash' : "Yangi tadbir qo'shish"}
                </h3>
                <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-md transition-colors">
                  &times;
                </button>
              </div>
              
              <form onSubmit={saveEvent} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Sana</label>
                  <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 font-medium">
                    {format(selectedDate, 'd MMMM, yyyy', { locale: uz })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Sarlavha</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    placeholder="Tadbir nomi"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Vaqt</label>
                    <input
                      type="time"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Turi</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as EventType)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    >
                      <option value="activity">Tadbir</option>
                      <option value="exam">Imtihon</option>
                      <option value="meeting">Majlis</option>
                      <option value="holiday">Ta'til</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Tavsif (ixtiyoriy)</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none"
                    placeholder="Tadbir haqida batafsil..."
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 transition-colors shadow-sm"
                  >
                    Saqlash
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
