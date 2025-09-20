// src/types/index.ts
export interface Animal {
    id?: string;
    name: string;
    species: string;
    age: number;
    weight: number;
    habitat: string;
    endangered: boolean;
  }
  
  export interface Species {
    id?: string;
    name: string;
    category: string;
    conservationStatus: string;
    averageLifespan: number;
  }