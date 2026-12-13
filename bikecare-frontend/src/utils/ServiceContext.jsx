import { createContext, useContext, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from './apiClient';

const ServiceContext = createContext();

export function ServiceProvider({ children }) {
  const queryClient = useQueryClient();

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('token') || null);

  const saveLogin = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userToken);
  };

  const logout = async () => {
    try {
      await apiClient.post('/logout');
    } catch {
      // Abaikan jika token sudah kedaluwarsa
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const { data: services = [], isLoading, error } = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/services');
        return Array.isArray(res.data) ? res.data : res.data?.data || [];
      } catch (err) {
        console.error('Error fetch services:', err);
        return [];
      }
    },
  });

  const getServiceById = async (idOrSlug) => {
    if (!idOrSlug || idOrSlug === 'undefined') return null;
    try {
      const res = await apiClient.get(`/services/${idOrSlug}`);
      return res.data?.data || res.data;
    } catch (err) {
      console.error('Error getServiceById:', err);
      return null;
    }
  };

  const deleteServiceMutation = useMutation({
    mutationFn: async (id) => {
      await apiClient.delete(`/services/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });

  return (
    <ServiceContext.Provider
      value={{
        user,
        token,
        saveLogin,
        logout,
        services,
        isLoading,
        error,
        getServiceById,
        deleteService: deleteServiceMutation.mutateAsync,
      }}
    >
      {children}
    </ServiceContext.Provider>
  );
}

export function useServices() {
  return useContext(ServiceContext);
}