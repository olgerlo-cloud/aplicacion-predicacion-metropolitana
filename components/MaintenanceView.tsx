import React, { useState, useMemo } from 'react';
import { CARTS, LOW_STOCK_THRESHOLD } from '../constants';
import { MaintenanceChecklistItem, PublicationStock, Cart } from '../types';

const INITIAL_CHECKLIST_ITEMS: Omit<MaintenanceChecklistItem, 'id'>[] = [
  { label: 'Estado físico general (ruedas, sombrilla)', checked: false },
  { label: 'Limpieza y presentación', checked: false },
  { label: 'Material de exhibición completo y en buen estado', checked: false },
];

const INITIAL_STOCK_DATA: Record<string, Omit<PublicationStock, 'id'>[]> = {
  'c1': [
    { name: 'La Atalaya (Público)', count: 20 },
    { name: '¡Despertad!', count: 15 },
    { name: 'Tratados varios', count: 50 },
    { name: 'Folletos', count: 4 }, // Low stock example
  ],
  'c2': [
    { name: 'La Atalaya (Público)', count: 18 },
    { name: '¡Despertad!', count: 22 },
    { name: 'Tratados varios', count: 40 },
    { name: 'Folletos', count: 12 },
  ],
  'c3': [
    { name: 'La Atalaya (Público)', count: 3 }, // Low stock example
    { name: '¡Despertad!', count: 5 }, // Low stock example
    { name: 'Tratados varios', count: 30 },
    { name: 'Folletos', count: 15 },
  ],
  'c4': [
    { name: 'La Atalaya (Público)', count: 25 },
    { name: '¡Despertad!', count: 25 },
    { name: 'Tratados varios', count: 60 },
    { name: 'Folletos', count: 20 },
  ],
};


const MaintenanceView: React.FC = () => {
  const [selectedCart, setSelectedCart] = useState<Cart | null>(null);

  const [checklists, setChecklists] = useState<Record<string, MaintenanceChecklistItem[]>>(
    CARTS.reduce((acc, cart) => ({
      ...acc,
      [cart.id]: INITIAL_CHECKLIST_ITEMS.map((item, index) => ({ ...item, id: `${cart.id}-check-${index}` }))
    }), {})
  );

  const [stocks, setStocks] = useState<Record<string, PublicationStock[]>>(
    CARTS.reduce((acc, cart) => ({
      ...acc,
      [cart.id]: INITIAL_STOCK_DATA[cart.id].map((item, index) => ({ ...item, id: `${cart.id}-stock-${index}` }))
    }), {})
  );

  const handleCheck = (cartId: string, itemId: string) => {
    setChecklists(prev => ({
      ...prev,
      [cartId]: prev[cartId].map(item =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      )
    }));
  };

  const handleStockChange = (cartId: string, itemId: string, count: number) => {
    setStocks(prev => ({
      ...prev,
      [cartId]: prev[cartId].map(item =>
        item.id === itemId ? { ...item, count: isNaN(count) ? 0 : count } : item
      )
    }));
  };

  const handleSave = (cartId: string) => {
    const cart = CARTS.find(c => c.id === cartId);
    alert(`¡Registro guardado para ${cart?.name}! (Función de demostración)`);
    setSelectedCart(null);
  };

  const isStockLow = (stock: PublicationStock[]) => {
    return stock.some(item => item.count <= LOW_STOCK_THRESHOLD);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800">Panel de Mantenimiento y Publicaciones</h2>
        <p className="text-slate-600 mt-1">Vista general del estado y stock de cada carrito. Haz clic en un carrito para actualizar su registro.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {CARTS.map(cart => {
          const cartStock = stocks[cart.id];
          const lowStock = isStockLow(cartStock);
          const allChecked = checklists[cart.id].every(item => item.checked);

          return (
            <button key={cart.id} onClick={() => setSelectedCart(cart)} className="text-left bg-white p-5 rounded-xl shadow-lg border border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 space-y-4">
              <div>
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-800">{cart.name}</h3>
                  {lowStock ? (
                    <span className="text-xs font-bold bg-yellow-100 text-yellow-800 py-1 px-3 rounded-full">Stock Bajo</span>
                  ) : (
                    <span className="text-xs font-bold bg-green-100 text-green-800 py-1 px-3 rounded-full">OK</span>
                  )}
                </div>
                <p className="text-sm text-slate-500">{cart.location}</p>
              </div>

              <div>
                 <h4 className="text-sm font-semibold text-slate-600 mb-2">Inventario Actual</h4>
                 <ul className="space-y-1 text-sm">
                    {cartStock.map(item => (
                       <li key={item.id} className={`flex justify-between items-center ${item.count <= LOW_STOCK_THRESHOLD ? 'text-yellow-700 font-semibold' : 'text-slate-700'}`}>
                           <span>{item.name}</span>
                           <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">{item.count}</span>
                       </li>
                    ))}
                 </ul>
              </div>
              
              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                {allChecked ? (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm font-semibold text-green-600">Checklist Completo</span>
                    </>
                ) : (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm font-medium text-slate-500">Checklist Pendiente</span>
                    </>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {selectedCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl transform transition-all">
            <div className="p-6 border-b">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-2xl font-bold text-slate-800">Registro de Mantenimiento</h3>
                        <p className="text-slate-500 mt-1">{selectedCart.name} - {selectedCart.location}</p>
                    </div>
                    <button onClick={() => setSelectedCart(null)} className="text-slate-400 hover:text-slate-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                    <h3 className="text-lg font-semibold text-slate-700 mb-3 border-b pb-2">Checklist Semanal</h3>
                    <div className="space-y-3">
                        {checklists[selectedCart.id].map(item => (
                        <label key={item.id} className="flex items-center space-x-3 cursor-pointer p-2 rounded-md hover:bg-slate-50">
                            <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => handleCheck(selectedCart.id, item.id)}
                            className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-slate-700">{item.label}</span>
                        </label>
                        ))}
                    </div>
                    </div>
                    <div>
                    <h3 className="text-lg font-semibold text-slate-700 mb-3 border-b pb-2">Abastecimiento de Publicaciones</h3>
                    <div className="space-y-3">
                        {stocks[selectedCart.id].map(item => (
                        <div key={item.id} className="flex items-center justify-between">
                            <label htmlFor={item.id} className="text-slate-700">{item.name}</label>
                            <input
                            type="number"
                            id={item.id}
                            value={item.count}
                            onChange={(e) => handleStockChange(selectedCart.id, item.id, parseInt(e.target.value, 10))}
                            className="w-24 text-right rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                            min="0"
                            />
                        </div>
                        ))}
                    </div>
                    </div>
                </div>
            </div>
            <div className="bg-slate-50 px-6 py-4 rounded-b-xl flex justify-end gap-3">
                <button
                    onClick={() => setSelectedCart(null)}
                    className="bg-slate-200 text-slate-700 font-bold py-2 px-6 rounded-lg hover:bg-slate-300 transition-colors"
                >
                    Cancelar
                </button>
                <button
                    onClick={() => handleSave(selectedCart.id)}
                    className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Guardar Registro
                </button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default MaintenanceView;