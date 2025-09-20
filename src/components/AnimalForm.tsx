'use client';

import { useState, useEffect } from 'react';
import { Animal, Species } from '../types';
import { api } from '../lib/api';

interface AnimalFormProps {
  animal?: Animal;
  onSubmit: (animal: Animal) => void;
  onCancel: () => void;
}

export default function AnimalForm({ animal, onSubmit, onCancel }: AnimalFormProps) {
  const [species, setSpecies] = useState<Species[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: animal?.name || '',
    species: animal?.species || '',
    age: animal?.age || 1,
    weight: animal?.weight || 0,
    habitat: animal?.habitat || '',
    endangered: animal?.endangered || false,
  });

  useEffect(() => {
    const fetchSpecies = async () => {
      try {
        const data = await api.getSpecies();
        setSpecies(data);
      } catch (error) {
        console.error('Error fetching species:', error);
      }
    };
    fetchSpecies();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let savedAnimal: Animal;
      if (animal?.id) {
        savedAnimal = await api.updateAnimal(animal.id, formData);
      } else {
        savedAnimal = await api.createAnimal(formData);
      }
      onSubmit(savedAnimal);
    } catch (error) {
      console.error('Error saving animal:', error);
      alert('Failed to save animal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="glass-card p-8">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            {animal ? 'Update Animal Profile' : 'Add New Animal'}
          </h2>
          <p className="text-gray-600">
            {animal ? 'Modify the animal information below' : 'Enter the details for the new animal'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-2xl">
            <h3 className="text-xl font-semibold text-gray-800 mb-6">Basic Information</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Animal Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="modern-input w-full"
                  placeholder="Enter the animal's name"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Species
                </label>
                <select
                  value={formData.species}
                  onChange={(e) => setFormData({ ...formData, species: e.target.value })}
                  required
                  className="modern-input w-full"
                >
                  <option value="">Select a species</option>
                  {species.map((spec) => (
                    <option key={spec.id} value={spec.name}>
                      {spec.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Physical Characteristics */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl">
            <h3 className="text-xl font-semibold text-gray-800 mb-6">Physical Characteristics</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Age (years)
                </label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                  required
                  min="0"
                  className="modern-input w-full"
                  placeholder="Age in years"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) })}
                  required
                  min="0"
                  step="0.1"
                  className="modern-input w-full"
                  placeholder="Weight in kilograms"
                />
              </div>
            </div>
          </div>

          {/* Environment & Conservation */}
          <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-2xl">
            <h3 className="text-xl font-semibold text-gray-800 mb-6">Environment & Conservation</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Natural Habitat
                </label>
                <input
                  type="text"
                  value={formData.habitat}
                  onChange={(e) => setFormData({ ...formData, habitat: e.target.value })}
                  required
                  className="modern-input w-full"
                  placeholder="e.g., Forest, Ocean, Savanna, Desert"
                />
              </div>

              <div className="flex items-center space-x-4 p-4 bg-white rounded-xl border-2 border-dashed border-gray-200">
                <input
                  type="checkbox"
                  id="endangered"
                  checked={formData.endangered}
                  onChange={(e) => setFormData({ ...formData, endangered: e.target.checked })}
                  className="w-6 h-6 text-red-600 rounded-lg focus:ring-red-500"
                />
                <label htmlFor="endangered" className="text-lg font-semibold text-gray-700">
                  This species is currently endangered
                </label>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-6 pt-8">
            <button
              type="submit"
              disabled={loading}
              className="modern-btn flex-1 py-4 text-lg disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                  Saving...
                </span>
              ) : (
                animal ? '✨ Update Animal' : '🦁 Add Animal'
              )}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="modern-btn modern-btn-secondary flex-1 py-4 text-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}