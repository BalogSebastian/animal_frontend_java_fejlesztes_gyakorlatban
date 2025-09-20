# Wildlife Management System - Teljes Dokumentáció

## Projekt Áttekintés

Ez a dokumentáció egy modern állat kezelő rendszer teljes fejlesztési folyamatát mutatja be, amely Spring Boot backend-et, Next.js frontend-et és MongoDB adatbázist használ. A rendszer célja állatok nyomon követése, kezelése és veszélyeztetett fajok monitorozása.

### Technológiai Stack
- **Backend**: Spring Boot 3.x (Java 24)
- **Frontend**: Next.js 15 (TypeScript)
- **Adatbázis**: MongoDB Community Edition
- **Styling**: Tailwind CSS + Custom CSS
- **Package Manager**: Homebrew (macOS), NPM (Node.js)
- **Build Tools**: Gradle (Backend), NPM (Frontend)

## 1. Környezet Előkészítése

### 1.1 Rendszerkövetelmények

**Operációs rendszer**: macOS (tesztelve macOS 14+)
**Java**: OpenJDK 24 vagy újabb
**Node.js**: v18+ NPM v9+
**MongoDB**: Community Edition 8.0+
**Memória**: Minimum 8GB RAM
**Tárhely**: 2GB szabad terület

### 1.2 MongoDB Telepítése és Konfigurálása

```bash
# Homebrew frissítése
brew update

# MongoDB hivatalos tap hozzáadása
brew tap mongodb/brew

# MongoDB Community Edition telepítése
brew install mongodb-community

# MongoDB szerviz indítása
brew services start mongodb/brew/mongodb-community

# MongoDB státusz ellenőrzése
brew services list | grep mongodb
```

**MongoDB státusz ellenőrzése:**
```bash
# Várt kimenet: "mongodb-community started"
# Ha nem fut:
brew services restart mongodb/brew/mongodb-community
```

### 1.3 MongoDB Adatbázis Létrehozása

```bash
# MongoDB shell megnyitása
mongosh

# Új adatbázis létrehozása és váltás
use animal_management

# Adatbázis név ellenőrzése
db.getName()

# Kilépés a shell-ből
exit
```

### 1.4 Java és Node.js Telepítés Ellenőrzése

```bash
# Java verzió ellenőrzése
java -version
# Várt kimenet: openjdk version "24.x.x"

# Node.js és NPM verzió ellenőrzése
node -v
# Várt kimenet: v18.x.x vagy újabb

npm -v
# Várt kimenet: 9.x.x vagy újabb
```

## 2. Backend Fejlesztés (Spring Boot)

### 2.1 Spring Boot Projekt Létrehozása

**Spring Initializr beállítások** (https://start.spring.io/):

| Beállítás | Érték |
|-----------|-------|
| Project | Maven Project |
| Language | Java |
| Spring Boot | 3.2.x (legújabb stabil) |
| Java | 24 |
| Group | com.allatkert |
| Artifact | fejlesztes_alatt |
| Name | fejlesztes_alatt |
| Package name | com.allatkert.fejlesztes_alatt |
| Packaging | Jar |

**Szükséges Dependencies:**
- Spring Web
- Spring Data MongoDB
- Lombok
- Spring Boot DevTools

### 2.2 Projekt Struktúra

```
src/main/java/com/allatkert/fejlesztes_alatt/
├── model/
│   ├── Animal.java              # Állatentitás
│   └── Species.java             # Fajentitás
├── repository/
│   ├── AnimalRepository.java    # Állat adatbázis műveletek
│   └── SpeciesRepository.java   # Faj adatbázis műveletek
├── service/
│   ├── AnimalService.java       # Állat üzleti logika
│   └── SpeciesService.java      # Faj üzleti logika
├── controller/
│   ├── AnimalController.java    # Állat REST API
│   └── SpeciesController.java   # Faj REST API
├── config/
│   └── DataLoader.java          # Kezdő adatok betöltése
└── FejlesztesAllatApplication.java # Main alkalmazás osztály
```

### 2.3 Konfigurációs Fájlok

**src/main/resources/application.properties:**
```properties
# MongoDB kapcsolat beállítások
spring.data.mongodb.database=animal_management
spring.data.mongodb.host=localhost
spring.data.mongodb.port=27017

# Alkalmazás beállítások
server.port=8080
spring.application.name=wildlife-management

# Fejlesztői beállítások
spring.devtools.restart.enabled=true
spring.devtools.livereload.enabled=true

# Logging beállítások
logging.level.org.springframework.data.mongodb.core.MongoTemplate=DEBUG
logging.level.com.allatkert.fejlesztes_alatt=DEBUG
```

### 2.4 Entitás Osztályok (Model Layer)

**Animal.java - Állat entitás:**
```java
package com.allatkert.fejlesztes_alatt.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

/**
 * Animal entitás - egy állatot reprezentál az adatbázisban
 * MongoDB "animals" kollekcióban tárolva
 */
@Document(collection = "animals")
@Data  // Lombok: getter, setter, toString, equals, hashCode
@NoArgsConstructor  // Paraméter nélküli konstruktor
@AllArgsConstructor  // Összes paraméterrel konstruktor
public class Animal {
    
    @Id
    private String id;  // MongoDB ObjectId
    
    @Field("name")
    private String name;  // Állat neve (pl. Simba)
    
    @Field("species")
    private String species;  // Faj neve (pl. Oroszlán)
    
    @Field("age")
    private Integer age;  // Életkor években
    
    @Field("weight")
    private Double weight;  // Súly kilogrammban
    
    @Field("habitat")
    private String habitat;  // Természetes élőhely
    
    @Field("endangered")
    private Boolean endangered;  // Veszélyeztetett-e
}
```

**Species.java - Faj entitás:**
```java
package com.allatkert.fejlesztes_alatt.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

/**
 * Species entitás - állatfajok információit tárolja
 */
@Document(collection = "species")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Species {
    
    @Id
    private String id;
    
    @Field("name")
    private String name;  // Faj neve
    
    @Field("category")
    private String category;  // Kategória (ragadozó, növényevő, stb.)
    
    @Field("conservation_status")
    private String conservationStatus;  // Védelmi státusz
    
    @Field("average_lifespan")
    private Integer averageLifespan;  // Átlagos élettartam
}
```

### 2.5 Repository Réteg (Data Access Layer)

**AnimalRepository.java:**
```java
package com.allatkert.fejlesztes_alatt.repository;

import com.allatkert.fejlesztes_alatt.model.Animal;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * AnimalRepository - állatok adatbázis műveletek
 * MongoRepository automatikus CRUD műveleteket biztosít
 */
@Repository
public interface AnimalRepository extends MongoRepository<Animal, String> {
    
    // Spring Data MongoDB automatikusan implementálja ezeket
    List<Animal> findBySpecies(String species);
    List<Animal> findByEndangeredTrue();
    List<Animal> findByHabitat(String habitat);
    List<Animal> findByAgeGreaterThan(Integer age);
    List<Animal> findByAgeLessThan(Integer age);
    List<Animal> findByWeightBetween(Double minWeight, Double maxWeight);
}
```

**SpeciesRepository.java:**
```java
package com.allatkert.fejlesztes_alatt.repository;

import com.allatkert.fejlesztes_alatt.model.Species;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SpeciesRepository extends MongoRepository<Species, String> {
    List<Species> findByCategory(String category);
    List<Species> findByConservationStatus(String status);
    List<Species> findByAverageLifespanGreaterThan(Integer lifespan);
}
```

### 2.6 Service Réteg (Business Logic Layer)

**AnimalService.java főbb metódusok:**
- `getAllAnimals()` - összes állat lekérése
- `getAnimalById(String id)` - állat lekérése ID alapján
- `saveAnimal(Animal animal)` - új állat mentése
- `updateAnimal(String id, Animal animal)` - állat frissítése
- `deleteAnimal(String id)` - állat törlése
- `getAnimalsBySpecies(String species)` - faj szerinti keresés
- `getEndangeredAnimals()` - veszélyeztetett állatok lekérése

**Példa implementáció:**
```java
@Service
public class AnimalService {
    
    @Autowired
    private AnimalRepository animalRepository;
    
    public List<Animal> getAllAnimals() {
        return animalRepository.findAll();
    }
    
    public Optional<Animal> getAnimalById(String id) {
        return animalRepository.findById(id);
    }
    
    public Animal saveAnimal(Animal animal) {
        return animalRepository.save(animal);
    }
    
    // További metódusok...
}
```

### 2.7 Controller Réteg (REST API Layer)

**AnimalController.java - REST végpontok:**

| HTTP Method | Endpoint | Leírás |
|-------------|----------|---------|
| GET | `/api/animals` | Összes állat lekérése |
| GET | `/api/animals/{id}` | Egy állat lekérése ID alapján |
| POST | `/api/animals` | Új állat létrehozása |
| PUT | `/api/animals/{id}` | Állat frissítése |
| DELETE | `/api/animals/{id}` | Állat törlése |
| GET | `/api/animals/species/{species}` | Faj alapú keresés |
| GET | `/api/animals/endangered` | Veszélyeztetett állatok |

**HTTP státuszkódok:**
- 200 OK - Sikeres lekérés
- 201 Created - Sikeres létrehozás
- 204 No Content - Sikeres törlés
- 400 Bad Request - Hibás kérés
- 404 Not Found - Nem található
- 500 Internal Server Error - Szerver hiba

### 2.8 Kezdő Adatok Betöltése (DataLoader)

**DataLoader.java:**
```java
@Component
public class DataLoader {
    
    @Autowired
    private AnimalService animalService;
    
    @Autowired
    private SpeciesService speciesService;
    
    @PostConstruct
    public void loadData() {
        if (speciesService.getAllSpecies().isEmpty()) {
            loadSpecies();  // 10 faj betöltése
            loadAnimals();  // 20 állat betöltése
            System.out.println("Kezdő adatok betöltve!");
        }
    }
}
```

**Betöltött adatok:**
- **10 faj**: Oroszlán, Elefánt, Zebra, Zsiráf, Gepárd, Farkas, Medve, Delfin, Pingvin, Koala
- **20 állat**: Különböző fajokból, változatos adatokkal

### 2.9 Backend Indítása és Tesztelése

```bash
# Projekt mappában
cd fejlesztes_alatt

# Gradle build és futtatás
./gradlew bootRun

# Vagy IntelliJ-ben
# FejlesztesAllatApplication.java -> Run
```

**Sikeres indítás jelei:**
```
Started FejlesztesAllatApplication in X.XXX seconds
Tomcat started on port 8080
Kezdő adatok betöltve!
```

**API tesztelés:**
```bash
# Összes állat lekérése
curl http://localhost:8080/api/animals

# Egy állat lekérése
curl http://localhost:8080/api/animals/{id}

# Veszélyeztetett állatok
curl http://localhost:8080/api/animals/endangered
```

## 3. Frontend Fejlesztés (Next.js)

### 3.1 Next.js Projekt Létrehozása

```bash
# Projekt létrehozása TypeScript és Tailwind támogatással
npx create-next-app@latest animal-frontend --typescript --tailwind --eslint --app

# Projekt mappába lépés
cd animal-frontend

# Szükséges könyvtárstruktúra létrehozása
mkdir -p src/types src/lib src/components
```

### 3.2 Frontend Projekt Struktúra

```
animal-frontend/
├── src/
│   ├── types/
│   │   └── index.ts           # TypeScript típusdefiníciók
│   ├── lib/
│   │   └── api.ts            # API kommunikációs függvények
│   └── components/
│       ├── Navbar.tsx        # Navigációs komponens
│       └── AnimalForm.tsx    # Állat form komponens
├── app/
│   ├── layout.tsx           # Alapvető layout
│   ├── page.tsx            # Főoldal komponens
│   └── globals.css         # Globális stílusok
├── public/                 # Statikus fájlok
├── package.json           # NPM dependencies
└── next.config.ts        # Next.js konfiguráció
```

### 3.3 TypeScript Típusdefiníciók

**src/types/index.ts:**
```typescript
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

// API válasz típusok
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

// Form állapot típusok
export interface AnimalFormData {
  name: string;
  species: string;
  age: number;
  weight: number;
  habitat: string;
  endangered: boolean;
}
```

### 3.4 API Kommunikáció

**src/lib/api.ts:**
```typescript
const API_BASE = 'http://localhost:8080/api';

export const api = {
  // Állat műveletek
  getAnimals: async (): Promise<Animal[]> => {
    const response = await fetch(`${API_BASE}/animals`);
    if (!response.ok) throw new Error('Állatok betöltése sikertelen');
    return response.json();
  },

  createAnimal: async (animal: Omit<Animal, 'id'>): Promise<Animal> => {
    const response = await fetch(`${API_BASE}/animals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(animal),
    });
    if (!response.ok) throw new Error('Állat létrehozása sikertelen');
    return response.json();
  },

  updateAnimal: async (id: string, animal: Omit<Animal, 'id'>): Promise<Animal> => {
    const response = await fetch(`${API_BASE}/animals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(animal),
    });
    if (!response.ok) throw new Error('Állat frissítése sikertelen');
    return response.json();
  },

  deleteAnimal: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/animals/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Állat törlése sikertelen');
  },

  // További API metódusok...
};
```

### 3.5 Ultra Modern Design System

**app/globals.css - Modern stílusrendszer:**

**Főbb design elemek:**
- **Gradient háttér**: Lila-kék gradiens
- **Glassmorphism**: Áttetsző, elmosódott háttér effekt
- **Modern animációk**: Smooth átmenetek és hover effektek
- **Responsive design**: Mobil-optimalizált layout
- **Floating navbar**: Lebegő navigációs sáv
- **Card-based layout**: Kártya alapú információ megjelenítés

**CSS osztályok:**
- `.glass-morphism` - Üveg effekt
- `.glass-card` - Kártya stílus
- `.modern-btn` - Modern gombok
- `.modern-input` - Input mezők
- `.status-badge` - Státusz jelzők
- `.floating-nav` - Lebegő navigáció

### 3.6 React Komponensek

**Navbar.tsx - Navigációs komponens:**
- Floating design a képernyő tetején
- Glassmorphism háttér
- Responsive layout
- Brand logo és navigációs elemek

**AnimalForm.tsx - Állat form komponens:**
- Kategorizált form mezők
- Modern input design
- Validáció és hibakezelés
- Loading states
- Success/error feedback

**Főoldal (page.tsx) - Fő alkalmazás:**
- Hero szekció gradiens háttérrel
- Statisztikai dashboard
- Keresési és szűrési funkciók
- Responsive állat grid
- CRUD műveletek

### 3.7 CRUD Funkciók Részletesen

**Create (Létrehozás):**
1. "Add Animal" gomb kattintás
2. AnimalForm komponens megjelenítése
3. Form kitöltése és validáció
4. API POST kérés
5. Sikeres mentés után lista frissítése

**Read (Olvasás):**
1. Oldal betöltésekor automatikus API hívás
2. Grid layout megjelenítés
3. Keresési és szűrési lehetőségek
4. Real-time adatfrissítés

**Update (Frissítés):**
1. "Edit" gomb kattintás állat kártyán
2. AnimalForm előre kitöltött adatokkal
3. Módosítások végrehajtása
4. API PUT kérés
5. Lista automatikus frissítése

**Delete (Törlés):**
1. "Remove" gomb kattintás
2. Megerősítő dialog megjelenítése
3. API DELETE kérés
4. Állat eltávolítása a listából

### 3.8 Responsive Design és UX

**Breakpoint-ok:**
- Mobile: < 768px (1 oszlop)
- Tablet: 768px - 1024px (2 oszlop)
- Desktop: > 1024px (3-4 oszlop)

**UX elemek:**
- Loading spinnerek
- Hover animációk
- Smooth scroll
- Error handling
- Success feedback
- Optimistic updates

### 3.9 Frontend Indítása és Tesztelése

```bash
# Development szerver indítása
npm run dev

# Production build
npm run build
npm start

# Type checking
npm run type-check

# Linting
npm run lint
```

**Ellenőrzési pontok:**
- Frontend: http://localhost:3000
- API kapcsolat működése
- CRUD műveletek tesztelése
- Responsive design ellenőrzése

## 4. Teljes Rendszer Integrációja

### 4.1 Fejlesztői Workflow

**Napi fejlesztési ciklus:**
1. MongoDB szerviz indítása
2. Backend indítása (port 8080)
3. Frontend indítása (port 3000)
4. Fejlesztés és tesztelés
5. Git commit és push

### 4.2 Hibaelhárítás

**Gyakori problémák és megoldások:**

**MongoDB kapcsolódási hiba:**
```bash
# MongoDB újraindítása
brew services restart mongodb/brew/mongodb-community

# Port foglaltság ellenőrzése
lsof -i :27017
```

**Backend port foglalt (8080):**
```bash
# Port használó folyamat megkeresése
lsof -i :8080

# Folyamat leállítása
kill -9 <PID>
```

**Frontend build hibák:**
```bash
# Node modules tisztítása
rm -rf node_modules package-lock.json
npm install

# Cache tisztítása
npm run build --clean
```

**CORS hibák:**
- `@CrossOrigin(origins = "*")` annotáció ellenőrzése
- Backend URL ellenőrzése frontend-ben
- Böngésző cache ürítése

### 4.3 Performance Optimalizáció

**Backend optimalizáció:**
- MongoDB indexelés
- Lazy loading implementáció
- Caching stratégia
- Connection pooling

**Frontend optimalizáció:**
- Image optimization
- Code splitting
- Bundle size monitoring
- Lazy loading komponensek

### 4.4 Biztonsági Megfontolások

**Backend biztonság:**
- Input validáció
- SQL injection védelem (NoSQL injection)
- Rate limiting
- Authentication (jövőbeli fejlesztés)

**Frontend biztonság:**
- XSS védelem
- CSRF tokens
- Secure headers
- Environment variables

## 5. Deployment és Production

### 5.1 Production Build

**Backend production build:**
```bash
# JAR fájl létrehozása
./gradlew build

# JAR futtatása
java -jar build/libs/fejlesztes_alatt-0.0.1-SNAPSHOT.jar
```

**Frontend production build:**
```bash
# Production build létrehozása
npm run build

# Static export (opcionális)
npm run export
```

### 5.2 Docker Containerization

**Dockerfile példa backend-hez:**
```dockerfile
FROM openjdk:24-jdk-slim
COPY build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app.jar"]
```

**Docker Compose konfiguráció:**
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:8.0
    ports:
      - "27017:27017"
  
  backend:
    build: ./backend
    ports:
      - "8080:8080"
    depends_on:
      - mongodb
  
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
```

### 5.3 Cloud Deployment Opciók

**Backend deployment:**
- Heroku
- AWS Elastic Beanstalk
- Google Cloud Platform
- Azure App Service

**Frontend deployment:**
- Vercel (ajánlott Next.js-hez)
- Netlify
- AWS S3 + CloudFront
- GitHub Pages

**Adatbázis hosting:**
- MongoDB Atlas (cloud)
- AWS DocumentDB
- Azure Cosmos DB

## 6. Tesztelés

### 6.1 Backend Tesztelés

**Unit tesztek:**
```java
@SpringBootTest
class AnimalServiceTest {
    
    @Autowired
    private AnimalService animalService;
    
    @Test
    void testSaveAnimal() {
        Animal animal = new Animal();
        animal.setName("Test Lion");
        
        Animal saved = animalService.saveAnimal(animal);
        assertNotNull(saved.getId());
        assertEquals("Test Lion", saved.getName());
    }
}
```

**Integration tesztek:**
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class AnimalControllerIntegrationTest {
    
    @Autowired
    private TestRestTemplate restTemplate;
    
    @Test
    void testGetAllAnimals() {
        ResponseEntity<List> response = restTemplate.getForEntity("/api/animals", List.class);
        assertEquals(HttpStatus.OK, response.getStatusCode());
    }
}
```

### 6.2 Frontend Tesztelés

**Component tesztek (Jest + React Testing Library):**
```typescript
import { render, screen } from '@testing-library/react';
import AnimalCard from '../components/AnimalCard';

test('renders animal card with correct data', () => {
  const mockAnimal = {
    id: '1',
    name: 'Simba',
    species: 'Lion',
    age: 5,
    weight: 180,
    habitat: 'Savanna',
    endangered: true
  };
  
  render(<AnimalCard animal={mockAnimal} />);
  
  expect(screen.getByText('Simba')).toBeInTheDocument();
  expect(screen.getByText('Lion')).toBeInTheDocument();
});
```

**End-to-End tesztek (Playwright/Cypress):**
```typescript
import { test, expect } from '@playwright/test';

test('can add new animal', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  await page.click('text=Add Animal');
  await page.fill('[placeholder="Enter animal name"]', 'Test Animal');
  await page.selectOption('select', 'Lion');
  await page.click('text=Add Animal');
  
  await expect(page.locator('text=Test Animal')).toBeVisible();
});
```

## 7. Jövőbeli Fejlesztési Lehetőségek

### 7.1 Funkcionális Bővítések

**Rövid távú (1-2 hónap):**
- Felhasználói autentikáció és jogosultságkezelés
- Képfeltöltés állatokhoz
- Export/Import funkciók (CSV, JSON)
- Részletes keresési és szűrési opciók
- Batch műveletek (több állat egyszerre)

**Középtávú (3-6 hónap):**
- Állat egészségügyi nyilvántartás
- Táplálkozási napló
- Szaporodási nyilvántartás
- Jelentéskészítő modul
- Mobile alkalmazás (React Native)

**Hosszú távú (6+ hónap):**
- AI alapú állatfelismerés képekből
- IoT integráció (szenzor adatok)
- Blockchain alapú eredetigazolás
- Machine learning predikciók
- VR/AR élőhely szimuláció

### 7.2 Technikai Fejlesztések

**Architektúra fejlesztés:**
- Microservices architektúra
- Event-driven design
- CQRS pattern implementáció
- GraphQL API
- Real-time WebSocket kapcsolatok

**Performance optimalizáció:**
- Redis cache implementáció
- Database sharding
- CDN integráció
- Server-side rendering (SSR)
- Progressive Web App (PWA)

**DevOps fejlesztések:**
- CI/CD pipeline (GitHub Actions)
- Automated testing
- Infrastructure as Code (Terraform)
- Monitoring és logging (ELK stack)
- Kubernetes orchestration

## 8. Dokumentáció és Karbantartás

### 8.1 API Dokumentáció

**Swagger/OpenAPI integráció:**
```java
@Configuration
@EnableSwagger2
public class SwaggerConfig {
    
    @Bean
    public Docket api() {
        return new Docket(DocumentationType.SWAGGER_2)
                .select()
                .apis(RequestHandlerSelectors.basePackage("com.allatkert.fejlesztes_alatt.controller"))
                .paths(PathSelectors.any())
                .build()
                .apiInfo(apiInfo());
    }
}
```

**API dokumentáció elérése:**
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v2/api-docs

### 8.2 Kód Dokumentáció

**Javadoc használata:**
```java
/**
 * Állat entitás CRUD műveletek kezelése
 * 
 * @author Wildlife Team
 * @version 1.0
 * @since 2025-01-01
 */
@RestController
@RequestMapping("/api/animals")
public class AnimalController {
    
    /**
     * Összes állat lekérése az adatbázisból
     * 
     * @return ResponseEntity<List<Animal>> - állatok listája
     * @throws RuntimeException ha adatbázis hiba történik
     */
    @GetMapping
    public ResponseEntity<List<Animal>> getAllAnimals() {
        // implementáció
    }
}
```

**TypeScript dokumentáció:**
```typescript
/**
 * API kommunikációs függvények állatok kezeléséhez
 * 
 * @module AnimalAPI
 * @author Frontend Team
 */

/**
 * Új állat létrehozása a rendszerben
 * 
 * @param animal - Az állat adatai (ID nélkül)
 * @returns Promise<Animal> - A létrehozott állat adatai
 * @throws Error - Ha a létrehozás sikertelen
 */
export const createAnimal = async (animal: Omit<Animal, 'id'>): Promise<Animal> => {
    // implementáció
};
```