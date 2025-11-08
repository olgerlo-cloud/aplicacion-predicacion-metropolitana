
import React, { useState, useMemo, useEffect } from 'react';
import { Shift, User, Availability, ShiftStatus } from '../types';
import { MOCK_AVAILABILITY, DAYS, TIME_SLOTS } from '../constants';
import ShiftCell from './ShiftCell';
import NotificationModal from './NotificationModal';

interface ParticipantViewProps {
  currentUser: User;
  shifts: Shift[];
  onRequestReplacement: (shiftId: string) => void;
  notification: { shift: Shift; userId: string } | null;
  onClearNotification: () => void;
}

const ParticipantView: React.FC<ParticipantViewProps> = ({ currentUser, shifts, onRequestReplacement, notification, onClearNotification }) => {
  const [availability, setAvailability] = useState<Availability[]>(MOCK_AVAILABILITY.filter(a => a.userId === currentUser.id));
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);

  const myShifts = useMemo(() => 
    shifts.filter(s => s.userId === currentUser.id || s.originalUserId === currentUser.id), 
    [shifts, currentUser.id]
  );
  
  useEffect(() => {
    if (notification && notification.userId === currentUser.id) {
      setIsNotificationModalOpen(true);
    }
  }, [notification, currentUser.id]);

  const handleRequestReplacement = (shiftId: string) => {
    onRequestReplacement(shiftId);
  };

  const handleCloseNotification = () => {
    setIsNotificationModalOpen(false);
    onClearNotification();
  };

  const toggleAvailability = (day: string, time: string) => {
    setAvailability(prev => {
        const existing = prev.find(a => a.day === day && a.time === time);
        if (existing) {
            return prev.filter(a => a.day !== day || a.time !== time);
        } else {
            return [...prev, { userId: currentUser.id, day, time }];
        }
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800 mb-1">Mis Turnos Asignados</h2>
        <p className="text-slate-600 mb-4">Aquí puedes ver tus próximos turnos y el estado de tus solicitudes de reemplazo.</p>
        <div className="space-y-3">
          {myShifts.length > 0 ? myShifts.map(shift => (
            <ShiftCell 
              key={shift.id} 
              shift={shift} 
              isCurrentUserShift={shift.userId === currentUser.id || shift.originalUserId === currentUser.id}
              currentUserId={currentUser.id}
              onRequestReplacement={handleRequestReplacement} 
            />
          )) : (
            <p className="text-slate-500 italic">No tienes turnos asignados esta semana.</p>
          )}
        </div>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800 mb-1">Disponibilidad para Reemplazos</h2>
        <p className="text-slate-600 mb-4">Selecciona los horarios en los que estás disponible para cubrir a otros hermanos.</p>
        <div className="overflow-x-auto">
          <div className="grid gap-1.5" style={{gridTemplateColumns: `minmax(120px, auto) repeat(${DAYS.length}, minmax(90px, 1fr))`}}>
              <div />
              {DAYS.map(day => (
                <div key={day} className="font-bold text-center text-slate-600 p-2">{day}</div>
              ))}
              {TIME_SLOTS.map(time => (
                  <React.Fragment key={time}>
                      <div className="font-semibold text-slate-500 p-2 text-right text-sm self-center">{time}</div>
                      {DAYS.map(day => {
                          const isAvailable = availability.some(a => a.day === day && a.time === time);
                          return (
                              <div key={`${day}-${time}`} className="p-1">
                                  <button
                                      onClick={() => toggleAvailability(day, time)}
                                      aria-pressed={isAvailable}
                                      aria-label={`Marcar disponibilidad para ${day} ${time} como ${isAvailable ? 'activa' : 'inactiva'}`}
                                      className={`group w-full h-12 rounded-lg transition-all duration-150 flex items-center justify-center ${
                                          isAvailable 
                                          ? 'bg-blue-500 text-white shadow-md hover:bg-blue-600' 
                                          : 'bg-slate-100 hover:bg-blue-100 border border-slate-200 hover:border-blue-300'
                                      }`}
                                  >
                                      {isAvailable ? (
                                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                          </svg>
                                      ) : (
                                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                          </svg>
                                      )}
                                  </button>
                              </div>
                          );
                      })}
                  </React.Fragment>
              ))}
          </div>
        </div>
      </div>
      
      {notification && notification.userId === currentUser.id && (
        <NotificationModal
          isOpen={isNotificationModalOpen}
          onClose={handleCloseNotification}
          shift={notification.shift}
        />
      )}
    </div>
  );
};

export default ParticipantView;
