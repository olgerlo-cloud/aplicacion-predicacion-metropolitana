import React, { useState, useMemo, useCallback } from 'react';
import { Shift, User, ShiftStatus, UserRole } from '../types';
import { USERS, CARTS, DAYS, TIME_SLOTS, MOCK_AVAILABILITY } from '../constants';
import ShiftCell from './ShiftCell';
import ReplacementModal from './ReplacementModal';
import { generateEncouragementMessage } from '../services/aiService';

interface CoordinatorDashboardProps {
  currentUser: User;
  shifts: Shift[];
  onAssignUser: (shift: Shift, userId: string) => void;
  onRequestReplacement: (shiftId: string) => void;
}

const CoordinatorDashboard: React.FC<CoordinatorDashboardProps> = ({ currentUser, shifts, onAssignUser, onRequestReplacement }) => {
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [encouragement, setEncouragement] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const participants = useMemo(() => USERS.filter(u => u.role !== UserRole.MAINTENANCE_ASSISTANT), []);

  const handleShiftClick = useCallback((shift: Shift) => {
    const canAssign = [UserRole.COORDINATOR, UserRole.COORDINATOR_ASSISTANT, UserRole.REPLACEMENT_ASSISTANT].includes(currentUser.role);
    if (canAssign) {
        if (shift.status === ShiftStatus.EMPTY || shift.status === ShiftStatus.NEEDS_REPLACEMENT) {
            setSelectedShift(shift);
            setIsModalOpen(true);
        }
    }
  }, [currentUser.role]);

  const handleRequestReplacementCallback = useCallback((shiftId: string) => {
    onRequestReplacement(shiftId);
  }, [onRequestReplacement]);

  const handleAssignUserCallback = (userId: string) => {
    if (selectedShift) {
        onAssignUser(selectedShift, userId);
        setIsModalOpen(false);
        setSelectedShift(null);
    }
  };
  
  const weeklyStats = useMemo(() => {
    const assignedOrConfirmed = shifts.filter(s => s.status === ShiftStatus.ASSIGNED || s.status === ShiftStatus.REPLACEMENT_CONFIRMED);
    const totalPossibleAssignments = shifts.length;
    const activeUserIds = new Set(assignedOrConfirmed.map(s => s.userId).filter(Boolean));

    return {
        total: totalPossibleAssignments,
        completed: assignedOrConfirmed.length,
        covered: shifts.filter(s => s.status === ShiftStatus.REPLACEMENT_CONFIRMED).length,
        missed: shifts.filter(s => s.status === ShiftStatus.EMPTY).length,
        needsCover: shifts.filter(s => s.status === ShiftStatus.NEEDS_REPLACEMENT || s.status === ShiftStatus.EMPTY).length,
        activeMembers: activeUserIds.size,
        coveragePercentage: totalPossibleAssignments > 0 ? ((assignedOrConfirmed.length / totalPossibleAssignments) * 100).toFixed(0) : 0
    }
  }, [shifts]);

  const actionableShifts = useMemo(() => {
    return shifts
        .filter(s => s.status === ShiftStatus.NEEDS_REPLACEMENT || s.status === ShiftStatus.EMPTY)
        .sort((a, b) => {
            if (a.status === ShiftStatus.NEEDS_REPLACEMENT && b.status !== ShiftStatus.NEEDS_REPLACEMENT) return -1;
            if (a.status !== ShiftStatus.NEEDS_REPLACEMENT && b.status === ShiftStatus.NEEDS_REPLACEMENT) return 1;
            const dayA = DAYS.indexOf(a.day);
            const dayB = DAYS.indexOf(b.day);
            if (dayA !== dayB) return dayA - dayB;
            const timeA = TIME_SLOTS.indexOf(a.time);
            const timeB = TIME_SLOTS.indexOf(b.time);
            return timeA - timeB;
        });
  }, [shifts]);

  const handleGenerateMessage = async () => {
    setIsLoading(true);
    setEncouragement('');
    const message = await generateEncouragementMessage({
        completed: weeklyStats.completed,
        covered: weeklyStats.covered,
        missed: weeklyStats.missed,
        activeMembers: weeklyStats.activeMembers,
    });
    setEncouragement(message);
    setIsLoading(false);
  }

  const getStatusText = (status: ShiftStatus): string => {
    switch (status) {
      case ShiftStatus.ASSIGNED: return 'Asignado';
      case ShiftStatus.NEEDS_REPLACEMENT: return 'Necesita Reemplazo';
      case ShiftStatus.EMPTY: return 'Vacío';
      case ShiftStatus.REPLACEMENT_CONFIRMED: return 'Reemplazo Confirmado';
      default: return 'Desconocido';
    }
  };

  const handleExportCSV = () => {
    const headers = ['Día', 'Horario', 'Carrito', 'Ubicación', 'Participante', 'Estado'];
    
    const sortedShifts = [...shifts].sort((a, b) => {
        const dayA = DAYS.indexOf(a.day);
        const dayB = DAYS.indexOf(b.day);
        if (dayA !== dayB) return dayA - dayB;

        const timeA = TIME_SLOTS.indexOf(a.time);
        const timeB = TIME_SLOTS.indexOf(b.time);
        if (timeA !== timeB) return timeA - timeB;

        const cartA = CARTS.findIndex(c => c.id === a.cartId);
        const cartB = CARTS.findIndex(c => c.id === b.cartId);
        return cartA - cartB;
    });

    const rows = sortedShifts.map(shift => {
        const user = USERS.find(u => u.id === shift.userId);
        const cart = CARTS.find(c => c.id === shift.cartId);
        const statusText = getStatusText(shift.status);

        const rowData = [
            shift.day,
            shift.time,
            cart?.name || '',
            cart?.location || '',
            user?.name || 'Vacío',
            statusText
        ];
        
        return rowData.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'programacion_predicacion_semanal.csv');
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const availableReplacements = useMemo(() => MOCK_AVAILABILITY.filter(
    avail => avail.day === selectedShift?.day && avail.time === selectedShift?.time
  ).map(avail => USERS.find(u => u.id === avail.userId)).filter(Boolean) as User[], [selectedShift]);


  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
        <div className="flex flex-wrap justify-between items-center mb-4 gap-3">
            <h2 className="text-2xl font-bold text-slate-800">Panel del Coordinador</h2>
            <button
                onClick={handleExportCSV}
                className="bg-slate-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-slate-700 transition-colors flex items-center gap-2 text-sm"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Exportar a CSV
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-blue-600">Cobertura Semanal</p>
                <p className="text-3xl font-bold text-blue-800">{weeklyStats.coveragePercentage}%</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-green-600">Turnos Cubiertos</p>
                <p className="text-3xl font-bold text-green-800">{weeklyStats.completed}</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-red-600">Necesitan Cobertura</p>
                <p className="text-3xl font-bold text-red-800">{weeklyStats.needsCover}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-slate-600">Hermanos Activos</p>
                <p className="text-3xl font-bold text-slate-800">{weeklyStats.activeMembers}</p>
            </div>
        </div>
      </div>

      {actionableShifts.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200 animate-fade-in">
          <h3 className="text-xl font-bold text-slate-800 mb-3 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Acciones Requeridas ({actionableShifts.length})
          </h3>
          <p className="text-slate-600 mb-4">Estos turnos necesitan tu atención para ser cubiertos.</p>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-2">
            {actionableShifts.map(shift => {
              const cart = CARTS.find(c => c.id === shift.cartId);
              const originalUser = USERS.find(u => u.id === shift.userId);
              return (
                <button key={shift.id} onClick={() => handleShiftClick(shift)} className="w-full text-left p-3 rounded-lg flex items-center justify-between transition-all bg-slate-50 hover:bg-blue-100 hover:shadow-md border border-slate-200 hover:border-blue-300">
                  <div>
                    <p className="font-bold text-slate-700">{cart?.name} <span className="font-normal text-slate-500">- {shift.day}, {shift.time}</span></p>
                    {shift.status === ShiftStatus.NEEDS_REPLACEMENT ? (
                      <p className="text-sm text-yellow-700">Solicitud de reemplazo de <strong>{originalUser?.name}</strong></p>
                    ) : (
                      <p className="text-sm text-red-700"><strong>Turno Vacío</strong></p>
                    )}
                  </div>
                  <span className="text-xs font-bold bg-blue-500 text-white py-1 px-3 rounded-full">Resolver</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

       {currentUser.role === UserRole.COORDINATOR && (
            <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800 mb-3">Comunicación Semanal</h3>
                <p className="text-slate-600 mb-4">Genere un mensaje de ánimo para el equipo basado en las estadísticas de la semana.</p>
                <button 
                    onClick={handleGenerateMessage}
                    disabled={isLoading}
                    className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors flex items-center"
                >
                    {isLoading ? (
                         <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    ) : '🔄 Generar Mensaje Nuevamente'}
                </button>
                {encouragement && (
                    <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
                        <p className="text-blue-800 whitespace-pre-wrap">{encouragement}</p>
                    </div>
                )}
            </div>
        )}

      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-slate-200 p-2">
        <div className="grid gap-1" style={{gridTemplateColumns: `minmax(120px, 0.5fr) repeat(${DAYS.length}, minmax(150px, 1fr))`}}>
          <div className="font-bold text-slate-600 p-3 sticky left-0 bg-white/75 backdrop-blur-sm">Horario</div>
          {DAYS.map(day => (
            <div key={day} className="font-bold text-center text-slate-600 p-3">{day}</div>
          ))}
          {TIME_SLOTS.map(time => (
            <React.Fragment key={time}>
              <div className="font-semibold text-slate-600 p-3 sticky left-0 bg-white/75 backdrop-blur-sm self-center text-center">{time}</div>
              {DAYS.map(day => {
                const dayShifts = shifts.filter(s => s.day === day && s.time === time);
                return (
                  <div key={day} className="p-1.5 space-y-1.5 bg-slate-50 rounded-md">
                    {dayShifts.map(shift => (
                      <ShiftCell
                        key={shift.id}
                        shift={shift}
                        onClick={handleShiftClick}
                        onRequestReplacement={handleRequestReplacementCallback}
                        isCurrentUserShift={false}
                        currentUserId={currentUser.id}
                      />
                    ))}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
      
      {selectedShift && (
        <ReplacementModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedShift(null);
          }}
          shift={selectedShift}
          availableUsers={availableReplacements}
          onAssign={handleAssignUserCallback}
          allParticipants={participants}
        />
      )}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default CoordinatorDashboard;