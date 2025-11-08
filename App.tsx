import React, { useState } from 'react';
import { UserRole, User, Shift, ShiftStatus } from './types';
import { USERS, MOCK_SHIFTS } from './constants';
import CoordinatorDashboard from './components/CoordinatorDashboard';
import ParticipantView from './components/ParticipantView';
import MaintenanceView from './components/MaintenanceView';
import UserRoleSwitcher from './components/UserRoleSwitcher';

const App: React.FC = () => {
  const initialUser = USERS.find(u => u.role === UserRole.COORDINATOR) || USERS[0];
  const [currentUser, setCurrentUser] = useState<User>(initialUser);
  const [shifts, setShifts] = useState<Shift[]>(MOCK_SHIFTS);
  const [notification, setNotification] = useState<{ shift: Shift; userId: string } | null>(null);

  const handleRequestReplacement = (shiftId: string) => {
    setShifts(prevShifts =>
      prevShifts.map(s =>
        s.id === shiftId ? { ...s, status: ShiftStatus.NEEDS_REPLACEMENT } : s
      )
    );
  };

  const handleAssignUser = (shift: Shift, userId: string) => {
    const isReplacement = shift.status === ShiftStatus.NEEDS_REPLACEMENT;
    let updatedShift: Shift | null = null;
    
    setShifts(prevShifts =>
        prevShifts.map(s => {
            if (s.id === shift.id) {
                if (isReplacement) {
                    updatedShift = { ...s, userId, status: ShiftStatus.REPLACEMENT_CONFIRMED, originalUserId: s.userId };
                } else { // Covers EMPTY shifts and direct assignments
                    updatedShift = { ...s, userId, status: ShiftStatus.ASSIGNED };
                }
                return updatedShift;
            }
            return s;
        })
    );
    
    if (updatedShift) {
        setNotification({ shift: updatedShift, userId });
        
        // Simulation alert for coordinator
        const assignedUser = USERS.find(u => u.id === userId);
        if (isReplacement) {
            const originalUser = USERS.find(u => u.id === shift.userId);
            alert(`(Simulación de correo) Se ha enviado una confirmación a ${assignedUser?.name} (nuevo asignado) y a ${originalUser?.name} (participante original).`);
        } else {
            alert(`(Simulación de correo) Se ha enviado una notificación de asignación a ${assignedUser?.name}.`);
        }
    }
  };
  
  const clearNotification = () => {
    setNotification(null);
  };


  const renderView = () => {
    switch (currentUser.role) {
      case UserRole.COORDINATOR:
      case UserRole.COORDINATOR_ASSISTANT:
      case UserRole.REPLACEMENT_ASSISTANT:
        return <CoordinatorDashboard 
          currentUser={currentUser} 
          shifts={shifts}
          onAssignUser={handleAssignUser}
          onRequestReplacement={handleRequestReplacement}
        />;
      case UserRole.MAINTENANCE_ASSISTANT:
        return <MaintenanceView />;
      case UserRole.PARTICIPANT:
        return <ParticipantView 
          currentUser={currentUser}
          shifts={shifts}
          onRequestReplacement={handleRequestReplacement}
          notification={notification}
          onClearNotification={clearNotification}
        />;
      default:
        return <div className="text-center p-8">Seleccione un rol de usuario.</div>;
    }
  };

  return (
    <div className="bg-slate-100 min-h-screen text-slate-800">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2c-4.411 0-8 3.589-8 8 0 4.41 3.589 8 8 8s8-3.59 8-8c0-4.411-3.589-8-8-8zm0 14c-3.309 0-6-2.691-6-6s2.691-6 6-6 6 2.691 6 6-2.691 6-6 6z"></path>
                <path d="M11 11h2v6h-2zm0-4h2v2h-2z"></path>
              </svg>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Coordinador de Predicación Metropolitana Parque Girón</h1>
            </div>
            <UserRoleSwitcher currentUser={currentUser} onUserChange={setCurrentUser} />
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {renderView()}
      </main>
      <footer className="text-center py-4 text-slate-500 text-sm">
        <p>Aplicación de demostración. Los datos son ficticios.</p>
      </footer>
    </div>
  );
};

export default App;