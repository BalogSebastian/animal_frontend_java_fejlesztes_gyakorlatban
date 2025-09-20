// src/lib/api.ts
import { Animal, Species } from '../types';

const API_BASE = 'http://localhost:8080/api';

export const api = {
  // Animal API calls
  getAnimals: async (): Promise<Animal[]> => {
    const response = await fetch(`${API_BASE}/animals`);
    if (!response.ok) throw new Error('Failed to fetch animals');
    return response.json();
  },

  getAnimalById: async (id: string): Promise<Animal> => {
    const response = await fetch(`${API_BASE}/animals/${id}`);
    if (!response.ok) throw new Error('Failed to fetch animal');
    return response.json();
  },

  createAnimal: async (animal: Omit<Animal, 'id'>): Promise<Animal> => {
    const response = await fetch(`${API_BASE}/animals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(animal),
    });
    if (!response.ok) throw new Error('Failed to create animal');
    return response.json();
  },

  updateAnimal: async (id: string, animal: Omit<Animal, 'id'>): Promise<Animal> => {
    const response = await fetch(`${API_BASE}/animals/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(animal),
    });
    if (!response.ok) throw new Error('Failed to update animal');
    return response.json();
  },

  deleteAnimal: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/animals/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete animal');
  },

  getEndangeredAnimals: async (): Promise<Animal[]> => {
    const response = await fetch(`${API_BASE}/animals/endangered`);
    if (!response.ok) throw new Error('Failed to fetch endangered animals');
    return response.json();
  },

  // Species API calls
  getSpecies: async (): Promise<Species[]> => {
    const response = await fetch(`${API_BASE}/species`);
    if (!response.ok) throw new Error('Failed to fetch species');
    return response.json();
  },

  createSpecies: async (species: Omit<Species, 'id'>): Promise<Species> => {
    const response = await fetch(`${API_BASE}/species`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(species),
    });
    if (!response.ok) throw new Error('Failed to create species');
    return response.json();
  },
};