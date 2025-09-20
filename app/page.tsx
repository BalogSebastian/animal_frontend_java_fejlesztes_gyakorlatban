'use client';

import { useEffect, useState } from 'react';
import { Animal } from '../src/types';
import { api } from '../src/lib/api';
import Navbar from '../src/components/Navbar';
import AnimalForm from '../src/components/AnimalForm';

export default function Home() {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState<Animal | undefined>(undefined);
  const [filter, setFilter] = useState<'all' | 'endangered' | 'safe'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAnimals();
  }, []);

  const fetchAnimals = async () => {
    try {
      const data = await api.getAnimals();
      setAnimals(data);
    } catch (error) {
      console.error('Error fetching animals:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAnimals = animals.filter(animal => {
    const matchesSearch = animal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         animal.species.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'endangered') return animal.endangered && matchesSearch;
    if (filter === 'safe') return !animal.endangered && matchesSearch;
    return matchesSearch;
  });

  const handleAddAnimal = () => {
    setEditingAnimal(undefined);
    setShowForm(true);
  };

  const handleEditAnimal = (animal: Animal) => {
    setEditingAnimal(animal);
    setShowForm(true);
  };

  const handleFormSubmit = (animal: Animal) => {
    if (editingAnimal) {
      setAnimals(animals.map(a => a.id === animal.id ? animal : a));
    } else {
      setAnimals([...animals, animal]);
    }
    setShowForm(false);
    setEditingAnimal(undefined);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingAnimal(undefined);
  };

  const handleDeleteAnimal = async (animal: Animal) => {
    if (!animal.id || !confirm(`Remove ${animal.name} from the system?`)) return;
    
    try {
      await api.deleteAnimal(animal.id);
      setAnimals(animals.filter(a => a.id !== animal.id));
    } catch (error) {
      console.error('Error deleting animal:', error);
      alert('Failed to remove animal');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <div className="glass-morphism p-8 text-center">
            <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white font-medium">Loading wildlife data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="min-h-screen pt-24">
        <Navbar />
        <div className="container mx-auto px-6 py-8">
          <AnimalForm
            animal={editingAnimal}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-6">
          {/* Hero Section */}
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-6xl md:text-7xl font-bold text-white mb-6">
              Wildlife <span className="gradient-text">Management</span>
            </h1>
            <p className="text-xl text-white/80 max-w-3xl mx-auto mb-12 leading-relaxed">
              Advanced animal tracking and conservation management system with real-time analytics
            </p>
          </div>

          {/* Stats Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 animate-slide-up">
            <div className="stats-card">
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                {animals.length}
              </div>
              <div className="text-gray-600 font-medium">Total Animals</div>
              <div className="text-sm text-gray-500 mt-1">In our care</div>
            </div>
            <div className="stats-card">
              <div className="text-4xl font-bold bg-gradient-to-r from-red-500 to-pink-600 bg-clip-text text-transparent mb-2">
                {animals.filter(a => a.endangered).length}
              </div>
              <div className="text-gray-600 font-medium">Endangered</div>
              <div className="text-sm text-gray-500 mt-1">Need protection</div>
            </div>
            <div className="stats-card">
              <div className="text-4xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent mb-2">
                {new Set(animals.map(a => a.species)).size}
              </div>
              <div className="text-gray-600 font-medium">Species</div>
              <div className="text-sm text-gray-500 mt-1">Unique types</div>
            </div>
          </div>

          {/* Control Panel */}
          <div className="glass-morphism p-6 mb-8 animate-slide-up">
            <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <input
                  type="text"
                  placeholder="Search animals or species..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="modern-input w-full pl-12"
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                  🔍
                </div>
              </div>

              {/* Filters */}
              <div className="flex gap-3">
                <button
                  onClick={() => setFilter('all')}
                  className={`modern-btn px-6 py-3 ${
                    filter === 'all' ? '' : 'modern-btn-secondary'
                  }`}
                >
                  All ({animals.length})
                </button>
                <button
                  onClick={() => setFilter('endangered')}
                  className={`modern-btn px-6 py-3 ${
                    filter === 'endangered' ? 'modern-btn-danger' : 'modern-btn-secondary'
                  }`}
                >
                  🚨 Endangered ({animals.filter(a => a.endangered).length})
                </button>
                <button
                  onClick={() => setFilter('safe')}
                  className={`modern-btn px-6 py-3 ${
                    filter === 'safe' ? '' : 'modern-btn-secondary'
                  }`}
                >
                  ✅ Safe ({animals.filter(a => !a.endangered).length})
                </button>
              </div>

              {/* Add Button */}
              <button onClick={handleAddAnimal} className="modern-btn px-8 py-3">
                ➕ Add Animal
              </button>
            </div>
          </div>

          {/* Animals Grid */}
          <div className="grid-modern">
            {filteredAnimals.map((animal, index) => (
              <div 
                key={animal.id} 
                className="glass-card p-6 animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{animal.name}</h3>
                    <p className="text-gray-600 font-medium">{animal.species}</p>
                  </div>
                  <span className={`status-badge ${animal.endangered ? 'status-endangered' : 'status-safe'}`}>
                    {animal.endangered ? '🚨 Endangered' : '✅ Safe'}
                  </span>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600 font-medium">Age</span>
                    <span className="text-gray-900 font-bold">{animal.age} years</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600 font-medium">Weight</span>
                    <span className="text-gray-900 font-bold">{animal.weight} kg</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600 font-medium">Habitat</span>
                    <span className="text-gray-900 font-bold">{animal.habitat}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => handleEditAnimal(animal)}
                    className="modern-btn-secondary flex-1 py-3"
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteAnimal(animal)}
                    className="modern-btn modern-btn-danger flex-1 py-3"
                  >
                    🗑️ Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredAnimals.length === 0 && (
            <div className="text-center py-16">
              <div className="glass-morphism p-12 max-w-md mx-auto">
                <div className="text-6xl mb-6">🦁</div>
                <h3 className="text-2xl font-bold text-white mb-4">No animals found</h3>
                <p className="text-white/80 mb-8">
                  {searchTerm 
                    ? 'Try adjusting your search terms'
                    : filter !== 'all' 
                      ? 'No animals match your current filter'
                      : 'Start building your wildlife database'
                  }
                </p>
                <button onClick={handleAddAnimal} className="modern-btn px-8 py-4">
                  ➕ Add Your First Animal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}