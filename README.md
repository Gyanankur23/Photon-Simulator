# 🌟 Photon Physics Simulator - 3D Light Particle Visualization

A stunning interactive 3D simulation of photons as light particles, designed as a final year undergraduate project to explain physics concepts through engaging visualizations and game mechanics.

## ✨ Features

### 🎨 Visual Features
- **Real-time 3D photon simulation** using Three.js
- **Accurate wavelength-to-color conversion** across the visible spectrum (380-750nm)
- **Wave-particle duality visualization** with toggleable wave trails
- **Dynamic particle movement** with realistic physics
- **Pulsing glow effects** for enhanced visual appeal
- **Spectrum bar** showing the full electromagnetic spectrum

### 🎮 Game Modes
- **Slicer Game Mode**: Click and drag to slice photons matching target wavelengths
- **Boss Level Challenge**: Advanced mode with diverse wavelengths and increasing difficulty
- **Score tracking** with level progression system
- **Explosion effects** on successful photon matches

### 📚 Learning Features
- **Smart hover tooltips** with detailed photon information
- **Real-time physics data**:
  - Wavelength (nanometers)
  - Frequency (Hertz)
  - Energy (Joules)
  - Color classification
  - Photon type (UV, Visible, IR)
- **Interactive explanations** for beginners
- **Color-coded spectrum** for easy understanding

### 🔬 Physics Controls
- **Wavelength slider** (380-750nm) to explore different colors
- **Particle speed control** for slow-motion or fast-forward
- **Particle density adjustment** for crowded or sparse simulations
- **Wave/Particle mode toggles** to demonstrate duality

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No additional installations required - uses CDN for Three.js

### Installation
1. Clone or download this repository
2. Open `index.html` in your web browser
3. The simulation will load automatically

### File Structure
```
photons/
├── index.html           # Main HTML structure
├── styles.css           # Vibrant CSS styling
├── photon-simulator.js  # Three.js simulation logic
└── README.md           # This file
```

## 🎯 How to Use

### Basic Navigation
- **Mouse move**: Rotate camera view (in non-game mode)
- **Scroll**: Zoom in/out
- **Hover over photons**: View detailed physics information (in Learning Mode)

### Controls Panel
- **Wavelength Slider**: Change the color of photons (380-750nm)
- **Speed Slider**: Adjust particle movement speed
- **Density Slider**: Control number of photons (10-200)
- **Toggle Wave Mode**: Show/hide wave trails
- **Toggle Particle Mode**: Show/hide particle spheres
- **Learning Mode**: Enable hover explanations

### Game Mode
1. Click "Start Slicer Game" button
2. Read the instructions and click "Got it!"
3. A target wavelength will be displayed
4. Click and drag to create a slicing line
5. Slice photons matching the target wavelength
6. Earn points and level up!

### Boss Level
1. Click "Boss Level" button
2. Challenge yourself with diverse wavelengths
3. Speed increases with each level
4. Test your photon identification skills!

## 📖 Physics Concepts Explained

### What are Photons?
Photons are elementary particles that act as the quantum of the electromagnetic field, including electromagnetic radiation such as light. They are massless and always move at the speed of light in a vacuum.

### Wave-Particle Duality
This simulation demonstrates the dual nature of light:
- **Particle mode**: Shows photons as discrete particles (spheres)
- **Wave mode**: Shows wave trails representing the wave nature

### Wavelength and Color
The visible spectrum ranges from approximately 380nm (violet) to 750nm (red):
- **380-450nm**: Violet/UV
- **450-495nm**: Blue
- **495-570nm**: Green
- **570-590nm**: Yellow
- **590-620nm**: Orange
- **620-750nm**: Red/IR

### Frequency and Energy
The simulation calculates real physics values:
- **Frequency (ν)**: Calculated using c = λν, where c ≈ 3×10⁸ m/s
- **Energy (E)**: Calculated using E = hν, where h ≈ 6.626×10⁻³⁴ J·s

### The Electromagnetic Spectrum
The spectrum bar at the bottom shows:
- **UV (Ultraviolet)**: < 380nm - High energy, invisible
- **Visible Light**: 380-750nm - What we can see
- **IR (Infrared)**: > 750nm - Lower energy, invisible

## 🎨 Technical Details

### Technologies Used
- **Three.js**: 3D rendering engine
- **HTML5**: Structure and semantics
- **CSS3**: Styling and animations
- **JavaScript (ES6+)**: Simulation logic

### Key Features Implementation
- **Raycasting**: For mouse interaction and hover detection
- **BufferGeometry**: For efficient particle rendering
- **Custom shaders**: For glow effects
- **Animation loops**: For smooth real-time updates
- **Event handling**: For user interactions

### Performance Optimizations
- Efficient particle system using BufferGeometry
- Optimized render loop with delta time
- Smart trail management (limited length)
- Responsive design for different screen sizes

## 🎓 Educational Value

This project is designed to help beginners understand:
1. **Basic light physics** without complex mathematics
2. **Wave-particle duality** through visual demonstration
3. **The electromagnetic spectrum** through interactive exploration
4. **Photon properties** through real-time data display
5. **Color science** through wavelength manipulation

## 🐛 Troubleshooting

### Simulation not loading
- Ensure you have an internet connection (Three.js loads from CDN)
- Try refreshing the page
- Check browser console for errors

### Photons not visible
- Check if Particle Mode is enabled
- Adjust the Density slider
- Ensure your browser supports WebGL

### Game mode not working
- Make sure you've closed the instructions dialog
- Try clicking and dragging on the canvas
- Check that the target wavelength is visible

## 📝 Future Enhancements

Potential improvements for future versions:
- [ ] Add more game modes (time attack, precision mode)
- [ ] Implement multiplayer functionality
- [ ] Add sound effects and background music
- [ ] Include more physics concepts (polarization, refraction)
- [ ] Add VR/AR support
- [ ] Create educational quizzes
- [ ] Add more particle effects
- [ ] Implement save/load functionality

## 📄 License

This project is created for educational purposes. Feel free to use and modify for learning.

## 👨‍💻 Author

Created as a final year undergraduate project to demonstrate physics concepts through interactive 3D visualization.

## 🙏 Acknowledgments

- Three.js community for excellent 3D library
- Physics educators for inspiration
- Open source community

---

**Note**: This simulation is designed for educational purposes and simplifies some physics concepts for better understanding. For precise scientific calculations, refer to academic resources.
