
import React from 'react';
import { Shift, ShiftStatus } from '../types';
import { CARTS } from '../constants';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  shift: Shift;
}

const NotificationModal: React.FC<NotificationModalProps> = ({ isOpen, onClose, shift }) => {
  if (!isOpen) return null;

  const cart = CARTS.find(c => c.id === shift.cartId);
  const isReplacement = shift.status === ShiftStatus.REPLACEMENT_CONFIRMED;
  const title = isReplacement ? "Confirmación de Reemplazo" : "¡Nuevo Turno Asignado!";
  const message = isReplacement 
    ? "Has sido confirmado para cubrir el siguiente turno:" 
    : "Se te ha asignado el siguiente turno. ¡Gracias por tu apoyo!";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm transform transition-all text-center animate-fade-in-up">
        <div className="p-6">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
            <svg className="h-6 w-6 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-800 mt-4">{title}</h3>
          <p className="text-sm text-slate-600 mt-2">{message}</p>
          <div className="mt-5 bg-slate-50 p-4 rounded-lg border text-left">
            <p className="font-semibold text-slate-800">{cart?.name} - {cart?.location}</p>
            <p className="text-slate-600">{shift.day}</p>
            <p className="text-slate-600">{shift.time}</p>
          </div>
        </div>
        <div className="bg-slate-50 px-6 py-4 rounded-b-xl">
          <button 
            onClick={onClose} 
            className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Entendido
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-up {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default NotificationModal;
