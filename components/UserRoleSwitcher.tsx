
import React from 'react';
import { User } from '../types';
import { USERS } from '../constants';

interface UserRoleSwitcherProps {
  currentUser: User;
  onUserChange: (user: User) => void;
}

const UserRoleSwitcher: React.FC<UserRoleSwitcherProps> = ({ currentUser, onUserChange }) => {
  const handleUserChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedUser = USERS.find(u => u.id === event.target.value);
    if (selectedUser) {
      onUserChange(selectedUser);
    }
  };

  return (
    <div>
      <label htmlFor="user-select" className="sr-only">Seleccionar Usuario</label>
      <select
        id="user-select"
        value={currentUser.id}
        onChange={handleUserChange}
        className="block w-full max-w-xs pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md shadow-sm"
      >
        {USERS.map(user => (
          <option key={user.id} value={user.id}>
            {user.name} ({user.role})
          </option>
        ))}
      </select>
    </div>
  );
};

export default UserRoleSwitcher;
