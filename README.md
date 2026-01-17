# Sonic Coliseum

**A Data-Driven 3D Fight Song Visualization Experience**

Sonic Coliseum is an interactive web experience that transforms college fight song data into a living, breathing 3D architectural digital twin. Using 10,000 GPU-accelerated particles, the application morphs a massive stadium into abstract data sculptures based on the musical and cultural metrics of 66 different schools.

![Sonic Coliseum Screenshot](public/screenshot.png)

## The Vision

We aren't just visualizing charts; we are building a "Living Architectural Digital Twin" of every college fight song. The core concept is that the data itself should dictate the physical form of the environment.

*   **The Stadium Architecture:** Physically reshapes itself (Square, Bowl, Spiral) based on the school's **Conference** alignment.
*   **The Field Data:** A holographic data-dashboard projected onto the turf, where Yard Lines measure **Aggression** (0-10) and Play Clocks measure **Tempo** (BPM).
*   **The Atmospheric Conditions:** Procedural weather (Snow, Haze, Clear) driven by the school's **Geographic Region**.
*   **The Soul of the Song:** Particles morph into a pulsing Sphere (representing pure Tempo) or a chaotic Vortex (representing high Aggression) as you scroll deep into the data.

## Features & Technical Implementation

### 10,000 Particle System
The core visual engine uses `THREE.Points` with a fully custom GLSL shader (`ShaderMaterial`). It does not use standard Three.js geometries.
*   **Vertex Morphing:** Each particle has multiple attribute positions (`aStadium`, `aData`, `aChaos`). A vertex shader mixes between them based on scroll position.
*   **Curl Noise:** We use Simplex Noise and Curl Noise derivatives in the vertex shader to give the particles a fluid, liquid-like motion during transitions.

### Zero-Lag School Switching
The application uses a "Never Destroy, Always Recycle" strategy to maintain 60FPS.
*   **GSAP Integration:** When a user selects a new school, we do not unmount the component. Instead, we use GSAP to tween the shader uniforms (Color, BPM, Aggression) and smoothly interpolate the vertex buffers to the new stadium shape.
*   **Web Workers:** Heavy geometry calculations (like generating the spiral stadium) are handled efficiently to prevent main-thread blocking.

### Data-Driven Architecture
The 3D form is strictly determined by the CSV data:
*   **SEC / Big 12:** Generates a **Square Coliseum** with 4 distinct towering stands.
*   **Big Ten / ACC:** Generates a massive **Circular Bowl** stadium.
*   **Pac-12 / Independent:** Generates a futuristic **Spiral Arena**.

### Holo-Field Dashboard
A readable data layer projected onto the field surface (`HoloField.jsx`):
*   **Yard Lines:** 10 glowing planes that light up based on the song's "Aggression" score. High aggression = Red Zone.
*   **Drive Path:** A procedural 3D line (`CatmullRomLine`) that visualizes the song's duration and complexity.
*   **Rivalry Spikes:** If the data indicates the song mentions opponents, jagged red spikes erupt from the sidelines.

### Procedural Weather System
The shader accepts a `uWeather` uniform derived from the school's location:
*   **North (Big Ten):** Falling Snow particles with downward velocity and horizontal drift.
*   **South (SEC/Big 12):** Heat Haze with vertical displacement and shimmer.
*   **West (Pac-12):** Crystal Clear night sky with twinkling star effect.

## Tech Stack

*   **Core Framework:** [React](https://react.dev/) + [Vite](https://vitejs.dev/)
*   **3D Engine:** [Three.js](https://threejs.org/) + [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
*   **Shaders:** Custom GLSL Vertex & Fragment Shaders
*   **Animation Library:** [GSAP](https://gsap.com/) (GreenSock Animation Platform)
*   **State Management:** [Zustand](https://github.com/pmndrs/zustand)
*   **Data Parsing:** [PapaParse](https://www.papaparse.com/)
*   **Post-Processing:** `@react-three/postprocessing` (Bloom/Glow effects)

## Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/sonic-coliseum.git
    cd sonic-coliseum
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

4.  **Open in Browser:**
    Navigate to `http://localhost:5173` (or the port shown in your terminal).

## Running Tests

This project includes a complete test suite using Vitest and React Testing Library to ensure data integrity and component rendering.

```bash
# Run all tests once
npm run test

# Run tests in interactive UI mode
npm run test:ui
```

## Deployment

### Vercel (Recommended)
1.  Push your code to a GitHub repository.
2.  Import the project into Vercel.
3.  Vercel will auto-detect the Vite settings. Click **Deploy**.

### GitHub Pages
1.  Open `vite.config.js` and add your base path: `base: '/your-repo-name/'`
2.  Build the project: `npm run build`
3.  Deploy the dist folder: `npx gh-pages -d dist`

## Project Structure

```text
/src
  ├── components/
  │   ├── Experience.jsx       # Main 3D scene composition and camera rig
  │   ├── ParticleArena.jsx    # The core 10k particle system (Custom Shaders)
  │   ├── HoloField.jsx        # The readable data dashboard on the field
  │   ├── OverlayHUD.jsx       # The HTML UI overlay and legend
  │   └── SchoolSelector.jsx   # Dropdown UI for switching data sources
  ├── utils/
  │   ├── shapes.js            # Math generators for Stadium, Sphere, and Vortex geometries
  │   ├── dataParser.js        # CSV parsing, normalization, and logic mapping
  │   └── schoolColors.js      # Hardcoded mapping of School Name to Hex Color
  ├── stores/
  │   └── useScrollStore.js    # Global Zustand store for scroll state
  └── App.jsx                  # Application entry point, scroll listeners, and layout
```

## Visualization Key

The application includes an on-screen legend (Phase 00), but here is the complete reference:

### 1. Shape (Conference)
*   **Circular Bowl:** Big Ten, ACC, Mountain West
*   **Square Coliseum:** SEC, Big 12
*   **Spiral Arena:** Pac-12, Independents

### 2. Color (Identity)
*   The primary neon color is pulled directly from the school's official branding hex code.

### 3. Pulse (Tempo)
*   The entire particle system scales and breathes in a sine wave pattern.
*   **Fast Pulse:** High BPM (>140)
*   **Slow Pulse:** Low BPM (<100)

### 4. Field Data (Aggression)
*   **Yard Lines:** The number of lit yard lines corresponds to the Aggression Score (0-10).
*   **Rivalry:** If the song lyrics explicitly mention an opponent, the "Rivalry" indicator turns YES (Red).

---

*Built with 10,000 particles.*
