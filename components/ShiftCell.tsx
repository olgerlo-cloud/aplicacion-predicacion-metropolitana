import React from 'react';
import { Shift, ShiftStatus } from '../types';
import { USERS, CARTS } from '../constants';

interface ShiftCellProps {
  shift: Shift;
  onClick?: (shift: Shift) => void;
  onRequestReplacement?: (shiftId: string) => void;
  isCurrentUserShift: boolean;
  currentUserId: string;
}

const ShiftCell: React.FC<ShiftCellProps> = ({ shift, onClick, onRequestReplacement, isCurrentUserShift, currentUserId }) => {
  const user = USERS.find(u => u.id === shift.userId);
  const cart = CARTS.find(c => c.id === shift.cartId);
  const originalUser = USERS.find(u => u.id === shift.originalUserId);

  const getStatusClasses = () => {
    switch (shift.status) {
      case ShiftStatus.ASSIGNED:
        return 'bg-green-100 border-green-300 hover:bg-green-200 text-green-800';
      case ShiftStatus.NEEDS_REPLACEMENT:
        return 'bg-yellow-100 border-yellow-300 hover:bg-yellow-200 text-yellow-800 cursor-pointer';
      case ShiftStatus.EMPTY:
        return 'bg-red-100 border-red-300 hover:bg-red-200 text-red-800 cursor-pointer';
      case ShiftStatus.REPLACEMENT_CONFIRMED:
        return 'bg-blue-100 border-blue-300 hover:bg-blue-200 text-blue-800';
      default:
        return 'bg-slate-100 border-slate-300 hover:bg-slate-200';
    }
  };
  
  const getParticipantStatusClasses = () => {
    switch (shift.status) {
      case ShiftStatus.ASSIGNED:
        return 'bg-green-100 border-green-300 text-green-800';
      case ShiftStatus.NEEDS_REPLACEMENT:
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case ShiftStatus.REPLACEMENT_CONFIRMED:
        return 'bg-blue-100 border-blue-300 text-blue-800';
      default:
        return 'bg-slate-100 border-slate-300';
    }
  };

  const handleClick = () => {
    if (onClick) {
      onClick(shift);
    }
  };
  
  const handleRequestClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if(onRequestReplacement) {
          onRequestReplacement(shift.id);
      }
  }
  
  const isMyOriginalShift = isCurrentUserShift && shift.originalUserId === currentUserId;
  const canRequestReplacement = isCurrentUserShift && shift.userId === currentUserId && shift.status === ShiftStatus.ASSIGNED && onRequestReplacement;

  if (isCurrentUserShift) {
    const shiftDetails = `${shift.day} | ${shift.time} | ${cart?.name}${user ? ` – ${user.name.split(' ')[0]}` : ''}`;
    
    return (
      <div className={`p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${getParticipantStatusClasses()}`}>
        <div>
          <p className="font-bold text-slate-800">
            {shiftDetails}
          </p>
        </div>
        <div className="sm:text-right space-y-1">
            {shift.status === ShiftStatus.ASSIGNED && (
              <div className="text-sm font-bold">Confirmado</div>
            )}
            {shift.status === ShiftStatus.NEEDS_REPLACEMENT && (
                <div className="text-sm font-bold italic">Reemplazo solicitado</div>
            )}
            {isMyOriginalShift && (
                <div className="text-xs italic">Tu turno será cubierto por {user?.name.split(' ')[0]}.</div>
            )}
            {!isMyOriginalShift && shift.status === ShiftStatus.REPLACEMENT_CONFIRMED && originalUser &&(
                <div className="text-xs font-semibold">Estás cubriendo a {originalUser?.name.split(' ')[0]}.</div>
            )}
            
            {canRequestReplacement && (
              <button onClick={handleRequestClick} className="text-xs w-full sm:w-auto text-center bg-yellow-200 text-yellow-800 hover:bg-yellow-300 rounded py-1 px-2 font-semibold">
                  Solicitar reemplazo
              </button>
            )}
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={handleClick}
      className={`p-2 rounded-lg border text-xs transition-all ${getStatusClasses()}`}
    >
      <div className="font-bold flex justify-between items-center">
        <span>{cart?.name}</span>
        {shift.status === ShiftStatus.NEEDS_REPLACEMENT && <span className="text-yellow-600 font-bold text-[10px]">REEMPLAZO</span>}
        {shift.status === ShiftStatus.EMPTY && <span className="text-red-600 font-bold text-[10px]">VACÍO</span>}
        {shift.status === ShiftStatus.REPLACEMENT_CONFIRMED && <span className="text-blue-600 font-bold text-[10px]">CUBIERTO</span>}
      </div>
      <div className="mt-1">
        {user ? (
          <div className="flex items-center space-x-1.5">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
            <span className="truncate">{user.name.split(' ')[0]}</span>
          </div>
        ) : (
          <div className="text-center italic text-slate-500">Disponible</div>
        )}
      </div>
      
       {isMyOriginalShift && originalUser && (
         <div className="mt-1 text-xs text-blue-700 italic">Tu turno será cubierto por {user?.name.split(' ')[0]}.</div>
       )}

       {canRequestReplacement && (
         <button onClick={handleRequestClick} className="mt-2 text-xs w-full text-center bg-yellow-200 text-yellow-800 hover:bg-yellow-300 rounded py-1 px-2 font-semibold">
            Solicitar reemplazo
         </button>
       )}
       {isCurrentUserShift && shift.userId === currentUserId && shift.status === ShiftStatus.NEEDS_REPLACEMENT && (
            <div className="mt-2 text-xs w-full text-center bg-yellow-100 text-yellow-800 rounded py-1 px-2 font-semibold italic">
                Reemplazo solicitado
            </div>
       )}
    </div>
  );
};

export default ShiftCell;