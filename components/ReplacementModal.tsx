
import React, { useState, useEffect } from 'react';
import { Shift, User, Cart } from '../types';
import { CARTS } from '../constants';
import { suggestReplacement } from '../services/aiService';

interface ReplacementModalProps {
  isOpen: boolean;
  onClose: () => void;
  shift: Shift;
  availableUsers: User[];
  onAssign: (userId: string) => void;
  allParticipants: User[];
}

const ReplacementModal: React.FC<ReplacementModalProps> = ({ isOpen, onClose, shift, availableUsers, onAssign, allParticipants }) => {
  const [isLoadingSuggestion, setIsLoadingSuggestion] = useState(false);
  const [suggestion, setSuggestion] = useState<{ userId: string; reason: string } | null>(null);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);

  useEffect(() => {
    // Reset state when modal opens for a new shift
    if (isOpen) {
      setSuggestion(null);
      setSuggestionError(null);
      setIsLoadingSuggestion(false);
    }
  }, [isOpen, shift]);

  if (!isOpen) return null;

  const handleSuggest = async () => {
    setIsLoadingSuggestion(true);
    setSuggestion(null);
    setSuggestionError(null);
    try {
      const result = await suggestReplacement(shift, availableUsers, allParticipants);
      setSuggestion(result);
    } catch (error) {
      console.error(error);
      setSuggestionError(typeof error === 'string' ? error : 'No se pudo generar una sugerencia.');
    } finally {
      setIsLoadingSuggestion(false);
    }
  };

  const cart = CARTS.find(c => c.id === shift.cartId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md transform transition-all">
        <div className="p-6">
          <div className="flex justify-between items-start">
            <div>
                <h3 className="text-xl font-bold text-slate-800">Asignar Turno</h3>
                <p className="text-sm text-slate-500 mt-1">
                {cart?.name} | {shift.day}, {shift.time}
                </p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="font-semibold text-slate-700">Sugerencia con IA</h4>
              <button 
                onClick={handleSuggest} 
                disabled={isLoadingSuggestion || availableUsers.length === 0}
                className="bg-blue-600 text-white text-xs font-bold py-2 px-3 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors flex items-center gap-2"
              >
                {isLoadingSuggestion ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Analizando...</span>
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span>Sugerir Reemplazo</span>
                  </>
                )}
              </button>
            </div>
            {suggestion && (
              <div className="p-3 bg-blue-100 border border-blue-200 rounded-lg text-center animate-fade-in">
                <p className="text-sm text-blue-800">
                  <span className="font-bold">Sugerencia: {availableUsers.find(u => u.id === suggestion.userId)?.name}.</span> {suggestion.reason}
                </p>
              </div>
            )}
             {suggestionError && (
              <div className="p-3 bg-red-100 border border-red-200 rounded-lg text-center animate-fade-in">
                <p className="text-sm text-red-800">{suggestionError}</p>
              </div>
            )}
          </div>

          <div className="mt-4">
            <h4 className="font-semibold text-slate-700 mb-2">Hermanos Disponibles para Reemplazo:</h4>
            {availableUsers.length > 0 ? (
              <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
                {availableUsers.map(user => (
                  <li key={user.id}>
                    <button
                      onClick={() => onAssign(user.id)}
                      className={`w-full text-left flex justify-between items-center p-3 rounded-lg transition-all duration-300
                        ${suggestion?.userId === user.id 
                          ? 'bg-blue-500 text-white shadow-lg scale-105' 
                          : 'bg-slate-100 hover:bg-blue-100 hover:text-blue-800'
                        }`}
                    >
                      <span>{user.name}</span>
                       {suggestion?.userId === user.id ? (
                          <span className="text-xs font-bold text-blue-500 bg-white py-1 px-2 rounded-full">Sugerido</span>
                       ) : (
                          <span className="text-xs font-bold bg-blue-500 text-white py-1 px-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">Asignar</span>
                       )}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center p-4 bg-slate-100 rounded-lg">
                <p className="text-slate-600">No hay hermanos que hayan marcado este horario como disponible para reemplazos.</p>
              </div>
            )}
          </div>
        </div>
        <div className="bg-slate-50 px-6 py-3 rounded-b-xl flex justify-end">
          <button onClick={onClose} className="bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors">
            Cancelar
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ReplacementModal;