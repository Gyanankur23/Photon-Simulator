// Photon Physics Simulator - 3D Light Particle Visualization
// Final Year Undergraduate Project

class PhotonSimulator {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.photons = [];
        this.waveMode = false;
        this.particleMode = false;
        this.bothMode = true;
        this.learningMode = false;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.clock = new THREE.Clock();
        
        this.init();
        this.setupEventListeners();
        this.animate();
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000510);
        
        // Camera setup
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 50;
        
        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas'), antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        
        // Lighting with fluctuating light source
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        
        this.mainLight = new THREE.PointLight(0xffffff, 1);
        this.mainLight.position.set(10, 10, 10);
        this.scene.add(this.mainLight);
        
        // Secondary fluctuating light
        this.fluctuatingLight = new THREE.PointLight(0x00ff88, 0.5);
        this.fluctuatingLight.position.set(-10, -10, 5);
        this.scene.add(this.fluctuatingLight);
        
        // Create initial photons
        this.createPhotons(50);
        
        // Initialize graph
        this.initGraph();
        
        // Hide loading screen
        setTimeout(() => {
            document.getElementById('loading-screen').style.opacity = '0';
            setTimeout(() => {
                document.getElementById('loading-screen').style.display = 'none';
            }, 500);
        }, 1500);
    }

    wavelengthToColor(wavelength) {
        let r, g, b;
        
        // Full electromagnetic spectrum color mapping with vibrant colors
        if (wavelength < 0.01) {
            // Gamma rays - bright violet/magenta
            r = 0.8; g = 0.2; b = 1;
        } else if (wavelength >= 0.01 && wavelength < 10) {
            // X-rays - bright cyan/blue
            r = 0.2; g = 0.8; b = 1;
        } else if (wavelength >= 10 && wavelength < 380) {
            // UV - bright violet
            r = 0.6; g = 0.2; b = 1;
        } else if (wavelength >= 380 && wavelength < 450) {
            // VIBGYOR - Violet
            r = 0.5; g = 0; b = 1;
        } else if (wavelength >= 450 && wavelength < 495) {
            // VIBGYOR - Blue
            r = 0; g = 0.5; b = 1;
        } else if (wavelength >= 495 && wavelength < 570) {
            // VIBGYOR - Green
            r = 0; g = 1; b = 0;
        } else if (wavelength >= 570 && wavelength < 590) {
            // VIBGYOR - Yellow
            r = 1; g = 1; b = 0;
        } else if (wavelength >= 590 && wavelength < 620) {
            // VIBGYOR - Orange
            r = 1; g = 0.5; b = 0;
        } else if (wavelength >= 620 && wavelength <= 750) {
            // VIBGYOR - Red
            r = 1; g = 0; b = 0;
        } else if (wavelength > 750 && wavelength <= 100000) {
            // IR - bright red to dark red
            const irFactor = Math.max(0.4, 1 - (wavelength - 750) / 99250);
            r = 1 * irFactor;
            g = 0.2 * (1 - irFactor);
            b = 0.2 * (1 - irFactor);
        } else {
            // Microwave/Radio - bright gray/white
            r = 0.8; g = 0.8; b = 0.8;
        }
        
        // Enhanced intensity for vibrancy
        let factor = 1.0;
        if (wavelength >= 380 && wavelength < 420) {
            factor = 0.5 + 0.5 * (wavelength - 380) / (420 - 380);
        } else if (wavelength >= 420 && wavelength < 645) {
            factor = 1.0;
        } else if (wavelength >= 645 && wavelength <= 750) {
            factor = 0.5 + 0.5 * (750 - wavelength) / (750 - 645);
        } else if (wavelength > 750 && wavelength <= 100000) {
            factor = 0.8;
        } else if (wavelength > 100000) {
            factor = 0.6;
        } else {
            factor = 0.9;
        }
        
        return new THREE.Color(r * factor, g * factor, b * factor);
    }

    createPhotons(count) {
        // Clear existing photons
        this.photons.forEach(photon => {
            this.scene.remove(photon.mesh);
            photon.waveLines.forEach(waveLine => this.scene.remove(waveLine));
        });
        this.photons = [];
        
        const wavelength = parseInt(document.getElementById('wavelength').value);
        const baseColor = this.wavelengthToColor(wavelength);
        
        for (let i = 0; i < count; i++) {
            const photon = this.createSinglePhoton(wavelength, baseColor);
            this.photons.push(photon);
        }
        
        // Set initial visibility based on mode
        this.updateVisibility();
    }

    createSinglePhoton(wavelength, color) {
        // Inverse relationship: higher wavelength = larger size, lower speed
        // Using logarithmic scale for full EM spectrum
        const logWavelength = Math.log10(Math.max(wavelength, 0.001));
        const sizeFactor = Math.max(0.3, Math.min(2.5, (logWavelength + 3) / 9));
        const speedFactor = Math.max(0.3, Math.min(3.0, 6 / (logWavelength + 1)));
        
        // Enhanced particle visualization - size varies with wavelength
        const geometry = new THREE.SphereGeometry(0.6 * sizeFactor, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 1.2,
            transparent: true,
            opacity: 1.0,
            shininess: 150
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        
        // Add enhanced glow effect to particle
        const glowGeometry = new THREE.SphereGeometry(1.0 * sizeFactor, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.5
        });
        const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glowMesh);
        
        // Add second glow layer for extra vibrancy
        const glowGeometry2 = new THREE.SphereGeometry(1.4 * sizeFactor, 32, 32);
        const glowMaterial2 = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.2
        });
        const glowMesh2 = new THREE.Mesh(glowGeometry2, glowMaterial2);
        mesh.add(glowMesh2);
        
        // Random position
        mesh.position.x = (Math.random() - 0.5) * 80;
        mesh.position.y = (Math.random() - 0.5) * 50;
        mesh.position.z = (Math.random() - 0.5) * 30;
        
        // Velocity varies inversely with wavelength
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.2 * speedFactor,
            (Math.random() - 0.5) * 0.2 * speedFactor,
            (Math.random() - 0.5) * 0.1 * speedFactor
        );
        
        // Enhanced wave visualization - sine wave pattern with increased visibility
        const waveGeometry = new THREE.BufferGeometry();
        const waveMaterial = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 1.0,
            linewidth: 3
        });
        const waveLine = new THREE.Line(waveGeometry, waveMaterial);
        waveLine.visible = this.waveMode;
        
        // Create multiple wave lines for more distinct wave appearance
        const waveLines = [waveLine];
        for (let i = 0; i < 2; i++) {
            const additionalWaveGeometry = new THREE.BufferGeometry();
            const additionalWaveMaterial = new THREE.LineBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.7 - i * 0.2,
                linewidth: 2
            });
            const additionalWaveLine = new THREE.Line(additionalWaveGeometry, additionalWaveMaterial);
            additionalWaveLine.visible = this.waveMode;
            waveLines.push(additionalWaveLine);
            this.scene.add(additionalWaveLine);
        }
        
        this.scene.add(mesh);
        this.scene.add(waveLine);
        
        // Store photon data
        const photon = {
            mesh: mesh,
            waveLines: waveLines,
            velocity: velocity,
            wavelength: wavelength,
            color: color,
            trails: [[], [], []], // Multiple trails for wave effect
            frequency: this.calculateFrequency(wavelength),
            energy: this.calculateEnergy(wavelength),
            phase: Math.random() * Math.PI * 2,
            waveAmplitude: (2 + Math.random() * 2) * sizeFactor,
            waveFrequency: (0.5 + Math.random() * 0.5) * speedFactor,
            sizeFactor: sizeFactor,
            speedFactor: speedFactor
        };
        
        return photon;
    }

    calculateFrequency(wavelength) {
        // c = λν, where c ≈ 3×10^8 m/s
        const c = 3e8;
        const wavelengthMeters = wavelength * 1e-9;
        return (c / wavelengthMeters).toExponential(2);
    }

    calculateEnergy(wavelength) {
        // E = hf, where h ≈ 6.626×10^-34 J·s
        const h = 6.626e-34;
        const frequency = parseFloat(this.calculateFrequency(wavelength));
        return (h * frequency).toExponential(2);
    }


    updatePhotons(delta) {
        const speed = parseInt(document.getElementById('speed').value) * 0.1;
        
        // Update fluctuating light
        this.fluctuatingLight.intensity = 0.3 + 0.4 * Math.sin(this.clock.elapsedTime * 2);
        this.fluctuatingLight.color.setHSL((Math.sin(this.clock.elapsedTime * 0.5) + 1) / 2, 0.8, 0.5);
        
        this.photons.forEach(photon => {
            // Update position with individual speed factor
            photon.mesh.position.add(photon.velocity.clone().multiplyScalar(speed * photon.speedFactor));
            
            // Boundary check - wrap around
            if (photon.mesh.position.x > 40) photon.mesh.position.x = -40;
            if (photon.mesh.position.x < -40) photon.mesh.position.x = 40;
            if (photon.mesh.position.y > 25) photon.mesh.position.y = -25;
            if (photon.mesh.position.y < -25) photon.mesh.position.y = 25;
            if (photon.mesh.position.z > 15) photon.mesh.position.z = -15;
            if (photon.mesh.position.z < -15) photon.mesh.position.z = 15;
            
            // Enhanced wave motion - more pronounced sine wave
            photon.phase += delta * 3;
            photon.mesh.position.y += Math.sin(photon.phase * photon.waveFrequency) * photon.waveAmplitude * 0.02;
            
            // Update wave trails with sine wave pattern
            if (this.waveMode || this.bothMode) {
                photon.waveLines.forEach((waveLine, waveIndex) => {
                    photon.trails[waveIndex].push({
                        x: photon.mesh.position.x,
                        y: photon.mesh.position.y + Math.sin(photon.phase + waveIndex * 0.5) * photon.waveAmplitude * 0.5,
                        z: photon.mesh.position.z + waveIndex * 0.3
                    });
                    
                    if (photon.trails[waveIndex].length > 40) {
                        photon.trails[waveIndex].shift();
                    }
                    
                    const positions = new Float32Array(photon.trails[waveIndex].length * 3);
                    photon.trails[waveIndex].forEach((point, i) => {
                        positions[i * 3] = point.x;
                        positions[i * 3 + 1] = point.y;
                        positions[i * 3 + 2] = point.z;
                    });
                    
                    waveLine.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
                    waveLine.geometry.attributes.position.needsUpdate = true;
                });
            }
            
            // Enhanced pulse effect for particles - varies with size
            const pulse = photon.sizeFactor * (0.7 + 0.3 * Math.sin(this.clock.elapsedTime * 4 + photon.phase));
            photon.mesh.scale.setScalar(pulse);
        });
        
        // Update graph
        this.updateGraph();
    }







    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
        
        // Full EM Spectrum wavelength slider
        document.getElementById('wavelength').addEventListener('input', (e) => {
            const wavelength = parseFloat(e.target.value);
            const formattedWavelength = this.formatWavelength(wavelength);
            
            document.getElementById('wavelength-value').textContent = formattedWavelength;
            document.getElementById('spectrum-type').textContent = this.getSpectrumInfo(wavelength);
            
            const color = this.wavelengthToColor(wavelength);
            document.getElementById('color-preview').style.backgroundColor = '#' + color.getHexString();
            
            // Update info display
            const frequency = this.calculateFrequency(wavelength);
            const energy = this.calculateEnergy(wavelength);
            document.getElementById('wavelength-display').textContent = formattedWavelength;
            document.getElementById('frequency-display').textContent = frequency + ' Hz';
            document.getElementById('energy-display').textContent = energy + ' J';
            
            // Update all photons with new size, speed, and colors
            this.updatePhotonColors(wavelength, color, frequency, energy);
        });
        
        // Visible light VIBGYOR slider
        document.getElementById('visible-wavelength').addEventListener('input', (e) => {
            const wavelength = parseFloat(e.target.value);
            
            document.getElementById('visible-wavelength-value').textContent = wavelength + ' nm';
            document.getElementById('visible-color-name').textContent = this.getVisibleColorName(wavelength);
            
            const color = this.wavelengthToColor(wavelength);
            document.getElementById('color-preview').style.backgroundColor = '#' + color.getHexString();
            
            // Update info display
            const frequency = this.calculateFrequency(wavelength);
            const energy = this.calculateEnergy(wavelength);
            document.getElementById('wavelength-display').textContent = wavelength + ' nm';
            document.getElementById('frequency-display').textContent = frequency + ' Hz';
            document.getElementById('energy-display').textContent = energy + ' J';
            
            // Update all photons with new size, speed, and colors
            this.updatePhotonColors(wavelength, color, frequency, energy);
        });
        
        // Speed slider
        document.getElementById('speed').addEventListener('input', (e) => {
            document.getElementById('speed-value').textContent = e.target.value + 'x';
        });
        
        // Density slider
        document.getElementById('density').addEventListener('input', (e) => {
            const density = parseInt(e.target.value);
            document.getElementById('density-value').textContent = density;
            this.createPhotons(density);
        });
        
        // Show waves only
        document.getElementById('toggle-wave').addEventListener('click', (e) => {
            this.waveMode = true;
            this.particleMode = false;
            this.bothMode = false;
            this.updateButtonStates(e.target);
            this.updateVisibility();
        });
        
        // Show particles only
        document.getElementById('toggle-particle').addEventListener('click', (e) => {
            this.waveMode = false;
            this.particleMode = true;
            this.bothMode = false;
            this.updateButtonStates(e.target);
            this.updateVisibility();
        });
        
        // Show both (wave-particle duality)
        document.getElementById('toggle-both').addEventListener('click', (e) => {
            this.waveMode = true;
            this.particleMode = true;
            this.bothMode = true;
            this.updateButtonStates(e.target);
            this.updateVisibility();
        });
        
        // Learning mode
        document.getElementById('learning-mode').addEventListener('click', (e) => {
            this.learningMode = !this.learningMode;
            e.target.classList.toggle('active');
            document.getElementById('info-box').style.display = this.learningMode ? 'block' : 'none';
        });
        
        
        // Mouse move for hover detection
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            
            // Hover detection for learning mode
            if (this.learningMode) {
                this.checkHover();
            }
        });
    }

    checkHover() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        const meshes = this.photons.map(p => p.mesh);
        const intersects = this.raycaster.intersectObjects(meshes);
        
        const tooltip = document.getElementById('tooltip');
        
        if (intersects.length > 0) {
            const intersectedMesh = intersects[0].object;
            const photon = this.photons.find(p => p.mesh === intersectedMesh);
            
            if (photon) {
                tooltip.style.display = 'block';
                tooltip.style.left = (event.clientX + 15) + 'px';
                tooltip.style.top = (event.clientY + 15) + 'px';
                
                document.getElementById('tooltip-title').textContent = 'Photon Properties';
                document.getElementById('tooltip-content').innerHTML = `
                    <strong>Wavelength:</strong> ${photon.wavelength} nm<br>
                    <strong>Color:</strong> ${this.getColorName(photon.wavelength)}<br>
                    <strong>Frequency:</strong> ${photon.frequency} Hz<br>
                    <strong>Energy:</strong> ${photon.energy} J<br>
                    <strong>Type:</strong> ${this.getPhotonType(photon.wavelength)}
                `;
                
                document.getElementById('info-text').textContent = 
                    `Hovering over a ${this.getColorName(photon.wavelength)} photon (${photon.wavelength}nm). ` +
                    `This light has a frequency of ${photon.frequency} Hz and carries ${photon.energy} Joules of energy.`;
            }
        } else {
            tooltip.style.display = 'none';
            document.getElementById('info-text').textContent = 'Hover over photons to learn about light physics!';
        }
    }

    getColorName(wavelength) {
        if (wavelength < 450) return 'Violet';
        if (wavelength < 495) return 'Blue';
        if (wavelength < 570) return 'Green';
        if (wavelength < 590) return 'Yellow';
        if (wavelength < 620) return 'Orange';
        if (wavelength < 750) return 'Red';
        return 'Infrared';
    }

    getPhotonType(wavelength) {
        if (wavelength < 0.01) return 'Gamma Rays';
        if (wavelength < 10) return 'X-Rays';
        if (wavelength < 380) return 'Ultraviolet';
        if (wavelength < 450) return 'Visible Light (Violet)';
        if (wavelength < 495) return 'Visible Light (Blue)';
        if (wavelength < 570) return 'Visible Light (Green)';
        if (wavelength < 590) return 'Visible Light (Yellow)';
        if (wavelength < 620) return 'Visible Light (Orange)';
        if (wavelength < 750) return 'Visible Light (Red)';
        if (wavelength < 100000) return 'Infrared';
        if (wavelength < 1000000) return 'Microwave';
        return 'Radio Waves';
    }
    
    getSpectrumInfo(wavelength) {
        if (wavelength < 0.01) return 'Gamma Rays (< 0.01 nm)';
        if (wavelength < 10) return 'X-Rays (0.01-10 nm)';
        if (wavelength < 380) return 'Ultraviolet (10-380 nm)';
        if (wavelength < 450) return 'Visible Light (Violet)';
        if (wavelength < 495) return 'Visible Light (Blue)';
        if (wavelength < 570) return 'Visible Light (Green)';
        if (wavelength < 590) return 'Visible Light (Yellow)';
        if (wavelength < 620) return 'Visible Light (Orange)';
        if (wavelength < 750) return 'Visible Light (Red)';
        if (wavelength < 100000) return 'Infrared (750nm-100μm)';
        if (wavelength < 1000000) return 'Microwave (100μm-1mm)';
        return 'Radio Waves (> 1mm)';
    }
    
    formatWavelength(wavelength) {
        if (wavelength < 1) {
            return wavelength.toFixed(3) + ' nm';
        } else if (wavelength < 1000) {
            return wavelength.toFixed(1) + ' nm';
        } else if (wavelength < 1000000) {
            return (wavelength / 1000).toFixed(2) + ' μm';
        } else {
            return (wavelength / 1000000).toFixed(2) + ' mm';
        }
    }
    
    getVisibleColorName(wavelength) {
        if (wavelength < 445) return 'Violet';
        if (wavelength < 475) return 'Indigo';
        if (wavelength < 510) return 'Blue';
        if (wavelength < 570) return 'Green';
        if (wavelength < 590) return 'Yellow';
        if (wavelength < 620) return 'Orange';
        return 'Red';
    }
    
    updatePhotonColors(wavelength, color, frequency, energy) {
        this.photons.forEach(photon => {
            photon.wavelength = wavelength;
            photon.color = color;
            photon.frequency = frequency;
            photon.energy = energy;
            
            // Update size and speed factors with logarithmic scale
            const logWavelength = Math.log10(Math.max(wavelength, 0.001));
            photon.sizeFactor = Math.max(0.3, Math.min(2.5, (logWavelength + 3) / 9));
            photon.speedFactor = Math.max(0.3, Math.min(3.0, 6 / (logWavelength + 1)));
            
            // Update particle mesh color
            photon.mesh.material.color = color;
            photon.mesh.material.emissive = color;
            
            // Update glow layers color
            photon.mesh.children.forEach(glow => {
                glow.material.color = color;
            });
            
            // Update all wave lines color
            photon.waveLines.forEach(waveLine => {
                waveLine.material.color = color;
            });
            
            // Update velocity based on new speed factor
            photon.velocity.multiplyScalar(photon.speedFactor / 2);
        });
    }
    
    initGraph() {
        this.graphCanvas = document.getElementById('graph-canvas');
        this.graphCtx = this.graphCanvas.getContext('2d');
    }
    
    updateGraph() {
        const ctx = this.graphCtx;
        const canvas = this.graphCanvas;
        const width = canvas.width;
        const height = canvas.height;
        
        // Clear canvas
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, width, height);
        
        // Draw axes
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(40, 10);
        ctx.lineTo(40, height - 30);
        ctx.lineTo(width - 10, height - 30);
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#fff';
        ctx.font = '10px Arial';
        ctx.fillText('Energy', 5, 15);
        ctx.fillText('Wavelength (log)', width - 70, height - 5);
        
        // Current wavelength point (logarithmic scale)
        const wavelength = parseFloat(document.getElementById('wavelength').value);
        const logWavelength = Math.log10(Math.max(wavelength, 0.001));
        const x = 40 + ((logWavelength + 3) / 9) * (width - 50);
        const energy = parseFloat(this.calculateEnergy(wavelength));
        const logEnergy = Math.log10(energy);
        const y = height - 30 - Math.min(100, (logEnergy + 20) * 3);
        
        // Draw curve (logarithmic scale)
        ctx.strokeStyle = '#ff00ff';
        ctx.beginPath();
        for (let logWl = -3; logWl <= 6; logWl += 0.2) {
            const wl = Math.pow(10, logWl);
            const wx = 40 + ((logWl + 3) / 9) * (width - 50);
            const we = parseFloat(this.calculateEnergy(wl));
            const logWe = Math.log10(we);
            const wy = height - 30 - Math.min(100, (logWe + 20) * 3);
            if (logWl === -3) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
        
        // Draw current point
        ctx.fillStyle = '#00ff88';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw info
        ctx.fillStyle = '#ff88ff';
        ctx.font = '9px Arial';
        const formattedWavelength = this.formatWavelength(wavelength);
        ctx.fillText(formattedWavelength, x - 20, y - 10);
    }

    updateVisibility() {
        this.photons.forEach(photon => {
            photon.waveLines.forEach(waveLine => {
                waveLine.visible = this.waveMode || this.bothMode;
            });
            photon.mesh.visible = this.particleMode || this.bothMode;
        });
    }

    updateButtonStates(activeButton) {
        document.getElementById('toggle-wave').classList.remove('active');
        document.getElementById('toggle-particle').classList.remove('active');
        document.getElementById('toggle-both').classList.remove('active');
        activeButton.classList.add('active');
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        
        this.updatePhotons(delta);
        
        // Camera rotation for dynamic view
        this.camera.position.x = Math.sin(this.clock.elapsedTime * 0.1) * 10;
        this.camera.position.y = Math.cos(this.clock.elapsedTime * 0.1) * 5;
        this.camera.lookAt(0, 0, 0);
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the simulator when the page loads
window.addEventListener('load', () => {
    new PhotonSimulator();
});
