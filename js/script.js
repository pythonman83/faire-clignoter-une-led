// ========================================
        // SMOOTH SCROLL POUR LA NAVIGATION
        // ========================================
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // ========================================
        // ANIMATION AU SCROLL (FADE IN)
        // ========================================
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);

        document.querySelectorAll('.fade-in-section').forEach(section => {
            observer.observe(section);
        });

        // ========================================
        // DRAG AND DROP CIRCUIT BUILDER
        // ========================================
        let droppedComponents = [];

        // Récupération des éléments
        const componentItems = document.querySelectorAll('.component-item');
        const dropZone = document.getElementById('dropZone');
        const resetBtn = document.getElementById('resetCircuit');
        const validateBtn = document.getElementById('validateCircuit');
        const validationMsg = document.getElementById('validationMessage');

        // Gestion du drag start
        componentItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.effectAllowed = 'copy';
                e.dataTransfer.setData('component', e.target.dataset.component);
            });
        });

        // Gestion du drag over sur la drop zone
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('drag-over');
        });

        // Gestion du drop
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            
            const componentType = e.dataTransfer.getData('component');
            const dropX = e.offsetX;
            const dropY = e.offsetY;

            // Création du composant déposé
            createDroppedComponent(componentType, dropX, dropY);
        });

        // Fonction pour créer un composant déposé
        function createDroppedComponent(type, x, y) {
            const component = document.createElement('div');
            component.className = 'dropped-component';
            component.style.left = x + 'px';
            component.style.top = y + 'px';
            component.dataset.type = type;

            let icon = '';
            let name = '';

            switch(type) {
                case 'arduino':
                    icon = '🔷';
                    name = 'Arduino';
                    break;
                case 'led':
                    icon = '💡';
                    name = 'LED';
                    break;
                case 'resistor':
                    icon = '📊';
                    name = 'Résistance';
                    break;
                case 'breadboard':
                    icon = '⬜';
                    name = 'Breadboard';
                    break;
                case 'wire':
                    icon = '➰';
                    name = 'Fil';
                    break;
            }

            component.innerHTML = `
                <div style="font-size: 2rem;">${icon}</div>
                <div style="font-size: 0.8rem; margin-top: 5px;">${name}</div>
            `;

            dropZone.querySelector('.drop-placeholder').style.display = 'none';
            dropZone.appendChild(component);
            droppedComponents.push(type);

            // Rendre le composant déplaçable
            makeDraggable(component);
        }

        // Rendre un composant déplaçable dans la zone
        function makeDraggable(element) {
            let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

            element.onmousedown = dragMouseDown;

            function dragMouseDown(e) {
                e.preventDefault();
                pos3 = e.clientX;
                pos4 = e.clientY;
                document.onmouseup = closeDragElement;
                document.onmousemove = elementDrag;
            }

            function elementDrag(e) {
                e.preventDefault();
                pos1 = pos3 - e.clientX;
                pos2 = pos4 - e.clientY;
                pos3 = e.clientX;
                pos4 = e.clientY;
                element.style.top = (element.offsetTop - pos2) + "px";
                element.style.left = (element.offsetLeft - pos1) + "px";
            }

            function closeDragElement() {
                document.onmouseup = null;
                document.onmousemove = null;
            }
        }

        // Reset du circuit
        resetBtn.addEventListener('click', () => {
            const droppedElements = dropZone.querySelectorAll('.dropped-component');
            droppedElements.forEach(el => el.remove());
            dropZone.querySelector('.drop-placeholder').style.display = 'block';
            droppedComponents = [];
            validationMsg.innerHTML = '';
        });

        // Validation du circuit
        validateBtn.addEventListener('click', () => {
            const hasArduino = droppedComponents.includes('arduino');
            const hasLED = droppedComponents.includes('led');
            const hasResistor = droppedComponents.includes('resistor');
            const hasWires = droppedComponents.filter(c => c === 'wire').length >= 2;

            if (hasArduino && hasLED && hasResistor && hasWires) {
                validationMsg.innerHTML = `
                    <div style="color: var(--success-green); background: rgba(6, 214, 160, 0.1); 
                                padding: 20px; border-radius: 10px; border: 2px solid var(--success-green);">
                        <i class="fas fa-check-circle" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>
                        <strong>Excellent travail !</strong><br>
                        Votre circuit contient tous les composants nécessaires. 
                        Vous pouvez maintenant passer à l'assemblage physique !
                    </div>
                `;
            } else {
                let missing = [];
                if (!hasArduino) missing.push('Arduino Uno');
                if (!hasLED) missing.push('LED');
                if (!hasResistor) missing.push('Résistance');
                if (!hasWires) missing.push('Fils de connexion (min. 2)');

                validationMsg.innerHTML = `
                    <div style="color: var(--accent-orange); background: rgba(255, 107, 53, 0.1); 
                                padding: 20px; border-radius: 10px; border: 2px solid var(--accent-orange);">
                        <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>
                        <strong>Circuit incomplet</strong><br>
                        Composants manquants : ${missing.join(', ')}
                    </div>
                `;
            }
        });

        // ========================================
        // SIMULATEUR DE LED
        // ========================================
        const ledVisual = document.getElementById('ledVisual');
        const ledState = document.getElementById('ledState');
        const startBtn = document.getElementById('startSimulation');
        const stopBtn = document.getElementById('stopSimulation');
        let simulationInterval;

        startBtn.addEventListener('click', () => {
            startBtn.style.display = 'none';
            stopBtn.style.display = 'inline-block';

            simulationInterval = setInterval(() => {
                if (ledVisual.classList.contains('on')) {
                    ledVisual.classList.remove('on');
                    ledState.textContent = 'ÉTEINTE';
                    ledState.style.color = '#6C8893';
                } else {
                    ledVisual.classList.add('on');
                    ledState.textContent = 'ALLUMÉE';
                    ledState.style.color = 'var(--neon-pink)';
                }
            }, 1000);
        });

        stopBtn.addEventListener('click', () => {
            clearInterval(simulationInterval);
            ledVisual.classList.remove('on');
            ledState.textContent = 'ÉTEINTE';
            ledState.style.color = '#6C8893';
            startBtn.style.display = 'inline-block';
            stopBtn.style.display = 'none';
        });

        // ========================================
        // NAVBAR TRANSPARENT AU SCROLL
        // ========================================
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.navbar');
            if (window.scrollY > 100) {
                navbar.style.background = 'rgba(10, 25, 41, 0.98)';
            } else {
                navbar.style.background = 'rgba(10, 25, 41, 0.95)';
            }
        });

        // ========================================
// BOUTON RETOUR HAUT DE PAGE PREMIUM AVEC SONS
// ========================================

const backToTopBtn = document.getElementById('backToTop');
let isScrolling = false;

// Création du contexte audio
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioContext = new AudioContext();

/**
 * Fonction pour créer un son de départ (ascenseur qui démarre)
 * Son type "whoosh" ascendant
 */
function playDepartureSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Configuration du son de départ
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.3);
    
    // Envelope du volume
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.05);
    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
    
    // Son secondaire pour effet "moteur"
    const oscillator2 = audioContext.createOscillator();
    const gainNode2 = audioContext.createGain();
    
    oscillator2.connect(gainNode2);
    gainNode2.connect(audioContext.destination);
    
    oscillator2.type = 'sawtooth';
    oscillator2.frequency.setValueAtTime(100, audioContext.currentTime);
    oscillator2.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.3);
    
    gainNode2.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode2.gain.linearRampToValueAtTime(0.15, audioContext.currentTime + 0.05);
    gainNode2.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.3);
    
    oscillator2.start(audioContext.currentTime);
    oscillator2.stop(audioContext.currentTime + 0.3);
}

/**
 * Fonction pour créer un son d'arrivée (ding élégant)
 * Son type "bell" avec résonance
 */
function playArrivalSound() {
    const now = audioContext.currentTime;
    
    // Première note (ding principal)
    const osc1 = audioContext.createOscillator();
    const gain1 = audioContext.createGain();
    
    osc1.connect(gain1);
    gain1.connect(audioContext.destination);
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1200, now);
    
    gain1.gain.setValueAtTime(0.4, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
    
    osc1.start(now);
    osc1.stop(now + 0.8);
    
    // Deuxième note harmonique
    const osc2 = audioContext.createOscillator();
    const gain2 = audioContext.createGain();
    
    osc2.connect(gain2);
    gain2.connect(audioContext.destination);
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1600, now);
    
    gain2.gain.setValueAtTime(0.3, now);
    gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
    
    osc2.start(now);
    osc2.stop(now + 0.6);
    
    // Troisième note pour richesse
    const osc3 = audioContext.createOscillator();
    const gain3 = audioContext.createGain();
    
    osc3.connect(gain3);
    gain3.connect(audioContext.destination);
    
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(2000, now);
    
    gain3.gain.setValueAtTime(0.2, now);
    gain3.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    
    osc3.start(now);
    osc3.stop(now + 0.5);
    
    // Effet de cloche grave
    const oscBass = audioContext.createOscillator();
    const gainBass = audioContext.createGain();
    
    oscBass.connect(gainBass);
    gainBass.connect(audioContext.destination);
    
    oscBass.type = 'triangle';
    oscBass.frequency.setValueAtTime(400, now + 0.1);
    
    gainBass.gain.setValueAtTime(0.25, now + 0.1);
    gainBass.gain.exponentialRampToValueAtTime(0.01, now + 0.9);
    
    oscBass.start(now + 0.1);
    oscBass.stop(now + 0.9);
}

/**
 * Affichage/Masquage du bouton selon le scroll
 */
window.addEventListener('scroll', () => {
    if (window.pageYOffset > 400) {
        backToTopBtn.classList.add('show');
    } else {
        backToTopBtn.classList.remove('show');
    }
});

/**
 * Animation de retour en haut ULTRA RAPIDE avec effet ascenseur
 * Durée totale : ~350ms (au lieu de ~1200ms)
 */
backToTopBtn.addEventListener('click', () => {
    if (isScrolling) return;
    
    isScrolling = true;
    
    // Réinitialiser le contexte audio si nécessaire
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    // Animation des portes qui s'ouvrent + son de départ
    backToTopBtn.classList.add('launching');
    playDepartureSound();
    
    // Démarrage quasi instantané (30ms au lieu de 80ms)
    setTimeout(() => {
        // Scroll ultra rapide vers le haut (250ms avec easing exponentiel)
        const scrollDuration = 250; // 0.25 secondes - ULTRA RAPIDE
        const startPosition = window.scrollY;
        const startTime = performance.now();
        
        function easeOutExpo(t) {
            return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        }
        
        function animateScroll(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / scrollDuration, 1);
            const easedProgress = easeOutExpo(progress);
            
            window.scrollTo(0, startPosition * (1 - easedProgress));
            
            if (progress < 1) {
                requestAnimationFrame(animateScroll);
            } else {
                // Arrivée en haut : fermer les portes + son d'arrivée
                window.scrollTo(0, 0);
                backToTopBtn.classList.remove('launching');
                backToTopBtn.classList.add('arriving');
                playArrivalSound();
                
                // Fin de l'animation très rapide (300ms au lieu de 500ms)
                setTimeout(() => {
                    backToTopBtn.classList.remove('arriving');
                    isScrolling = false;
                }, 300);
            }
        }
        
        requestAnimationFrame(animateScroll);
    }, 30);
});

// Initialisation : s'assurer que le bouton est caché au chargement
window.addEventListener('load', () => {
    if (window.pageYOffset <= 400) {
        backToTopBtn.classList.remove('show');
    }
});
    

        // =====================================================================
        // SCRIPT DE SÉCURITÉ D'AFFICHAGE - NE PAS MODIFIER
        // Ce script garantit que tout le contenu reste visible
        // =====================================================================
        
        /**
         * Fonction de vérification et correction de l'affichage
         * S'exécute au chargement et surveille les modifications
         */
        function ensureContentVisible() {
            // Forcer l'affichage de tous les éléments principaux
            const mainContainers = document.querySelectorAll('main, section, article, header, footer');
            mainContainers.forEach(el => {
                if (el && el.style) {
                    el.style.display = 'block';
                    el.style.visibility = 'visible';
                    el.style.opacity = '1';
                }
            });
            
            // Vérifier que le body autorise le scroll
            if (document.body) {
                document.body.style.overflowY = 'visible';
                document.body.style.overflowX = 'hidden';
            }
            
            // Vérifier que le html autorise le scroll
            if (document.documentElement) {
                document.documentElement.style.overflowY = 'scroll';
                document.documentElement.style.overflowX = 'hidden';
            }
            
            // S'assurer qu'aucun contenu n'a overflow: hidden qui masquerait du texte
            const allElements = document.querySelectorAll('*');
            allElements.forEach(el => {
                if (el && el.style) {
                    const computed = window.getComputedStyle(el);
                    // Si un élément a overflow: hidden et dépasse sa hauteur, corriger
                    if (computed.overflow === 'hidden' && el.scrollHeight > el.clientHeight) {
                        el.style.overflow = 'visible';
                    }
                }
            });
        }
        
        // Exécuter au chargement du DOM
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', ensureContentVisible);
        } else {
            ensureContentVisible();
        }
        
        // Exécuter après le chargement complet
        window.addEventListener('load', ensureContentVisible);
        
        // Observer les modifications du DOM et réappliquer si nécessaire
        const displayObserver = new MutationObserver(() => {
            ensureContentVisible();
        });
        
        // Démarrer l'observation après le chargement
        window.addEventListener('load', () => {
            displayObserver.observe(document.body, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['style', 'class']
            });
        });
        
        // =====================================================================
        // FIN DU SCRIPT DE SÉCURITÉ
        // =====================================================================