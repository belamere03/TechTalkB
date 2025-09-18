// ===== COMPONENT-SPECIFIC JAVASCRIPT =====
// Additional functionality for specific components

class TechVoidComponents {
    constructor() {
        this.init();
    }

    init() {
        this.setupCarouselEffects();
        this.setupParallaxEffects();
        this.setupTypingEffects();
        this.setupGlitchEffects();
        this.setupPerformanceMonitoring();
    }

    // ===== CAROUSEL EFFECTS FOR HERO =====
    setupCarouselEffects() {
        const heroSection = document.querySelector('.hero');
        if (!heroSection) return;

        // Add floating particles effect
        this.createFloatingParticles(heroSection);
        
        // Add matrix rain effect (subtle)
        this.createMatrixRain(heroSection);
    }

    createFloatingParticles(container) {
        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'particles-container';
        particlesContainer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            overflow: hidden;
            z-index: 0;
        `;

        // Create 20 particles
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                position: absolute;
                width: 2px;
                height: 2px;
                background: var(--color-accent);
                border-radius: 50%;
                opacity: 0.3;
                animation: float-${i % 3} ${8 + Math.random() * 4}s infinite linear;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                box-shadow: 0 0 4px var(--color-accent);
            `;
            particlesContainer.appendChild(particle);
        }

        container.appendChild(particlesContainer);

        // Add CSS animations
        this.addParticleAnimations();
    }

    addParticleAnimations() {
        if (document.getElementById('particle-animations')) return;

        const style = document.createElement('style');
        style.id = 'particle-animations';
        style.textContent = `
            @keyframes float-0 {
                0% { transform: translateY(0px) translateX(0px); opacity: 0; }
                10% { opacity: 0.3; }
                90% { opacity: 0.3; }
                100% { transform: translateY(-100vh) translateX(50px); opacity: 0; }
            }
            @keyframes float-1 {
                0% { transform: translateY(0px) translateX(0px); opacity: 0; }
                10% { opacity: 0.3; }
                90% { opacity: 0.3; }
                100% { transform: translateY(-100vh) translateX(-30px); opacity: 0; }
            }
            @keyframes float-2 {
                0% { transform: translateY(0px) translateX(0px); opacity: 0; }
                10% { opacity: 0.3; }
                90% { opacity: 0.3; }
                100% { transform: translateY(-100vh) translateX(20px); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    createMatrixRain(container) {
        if (window.innerWidth < 768) return; // Skip on mobile for performance

        const matrixContainer = document.createElement('div');
        matrixContainer.className = 'matrix-rain';
        matrixContainer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            overflow: hidden;
            z-index: 0;
            opacity: 0.1;
        `;

        // Create matrix columns
        const columnCount = Math.floor(window.innerWidth / 20);
        for (let i = 0; i < columnCount; i++) {
            const column = document.createElement('div');
            column.className = 'matrix-column';
            column.style.cssText = `
                position: absolute;
                left: ${(i * 20)}px;
                top: -100%;
                width: 20px;
                height: 100vh;
                font-family: var(--font-code);
                font-size: 12px;
                color: var(--color-accent);
                line-height: 20px;
                animation: matrix-fall ${5 + Math.random() * 10}s linear infinite;
                animation-delay: ${Math.random() * 5}s;
            `;

            // Add random characters
            const characters = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
            let columnText = '';
            for (let j = 0; j < 50; j++) {
                columnText += characters[Math.floor(Math.random() * characters.length)] + '<br>';
            }
            column.innerHTML = columnText;

            matrixContainer.appendChild(column);
        }

        container.appendChild(matrixContainer);

        // Add matrix animation
        this.addMatrixAnimations();
    }

    addMatrixAnimations() {
        if (document.getElementById('matrix-animations')) return;

        const style = document.createElement('style');
        style.id = 'matrix-animations';
        style.textContent = `
            @keyframes matrix-fall {
                0% { transform: translateY(-100vh); opacity: 1; }
                100% { transform: translateY(100vh); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    // ===== PARALLAX EFFECTS =====
    setupParallaxEffects() {
        if (window.innerWidth < 768) return; // Skip on mobile

        const parallaxElements = document.querySelectorAll('.hero-grid');
        
        window.addEventListener('scroll', this.throttle(() => {
            const scrollTop = window.pageYOffset;
            
            parallaxElements.forEach(element => {
                const speed = 0.5;
                const yPos = scrollTop * speed;
                element.style.transform = `translateY(${yPos}px)`;
            });
        }, 16));
    }

    // ===== TYPING EFFECTS =====
    setupTypingEffects() {
        const typingElements = document.querySelectorAll('[data-typing]');
        
        typingElements.forEach(element => {
            const text = element.dataset.typing || element.textContent;
            element.textContent = '';
            this.typeWriter(element, text, 100);
        });
    }

    typeWriter(element, text, speed) {
        let i = 0;
        
        function type() {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            } else {
                // Add blinking cursor
                element.innerHTML += '<span class="typing-cursor">_</span>';
            }
        }
        
        type();
    }

    // ===== GLITCH EFFECTS =====
    setupGlitchEffects() {
        const glitchElements = document.querySelectorAll('.logo-text');
        
        glitchElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                this.applyGlitchEffect(element);
            });
        });
    }

    applyGlitchEffect(element) {
        const originalText = element.textContent;
        const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        let glitchInterval;
        let restoreTimeout;

        // Clear any existing effects
        clearInterval(glitchInterval);
        clearTimeout(restoreTimeout);

        glitchInterval = setInterval(() => {
            let glitchedText = '';
            for (let i = 0; i < originalText.length; i++) {
                if (Math.random() < 0.1) {
                    glitchedText += glitchChars[Math.floor(Math.random() * glitchChars.length)];
                } else {
                    glitchedText += originalText[i];
                }
            }
            element.textContent = glitchedText;
        }, 50);

        restoreTimeout = setTimeout(() => {
            clearInterval(glitchInterval);
            element.textContent = originalText;
        }, 200);
    }

    // ===== PERFORMANCE MONITORING =====
    setupPerformanceMonitoring() {
        // Monitor scroll performance
        let scrollCount = 0;
        let scrollStart = Date.now();

        window.addEventListener('scroll', () => {
            scrollCount++;
            
            // Log performance every 100 scrolls
            if (scrollCount % 100 === 0) {
                const scrollTime = Date.now() - scrollStart;
                const fps = Math.round(100 / (scrollTime / 1000));
                console.log(`Scroll Performance: ${fps} events/sec`);
                scrollStart = Date.now();
            }
        });

        // Monitor image loading performance
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            const loadStart = Date.now();
            
            img.addEventListener('load', () => {
                const loadTime = Date.now() - loadStart;
                if (loadTime > 1000) {
                    console.warn(`Slow image load: ${img.src} took ${loadTime}ms`);
                }
            });
        });
    }

    // ===== ADVANCED INTERACTIONS =====
    setupAdvancedInteractions() {
        this.setupHoverEffects();
        this.setupClickEffects();
        this.setupKeyboardShortcuts();
    }

    setupHoverEffects() {
        // Enhanced hover effects for cards
        const cards = document.querySelectorAll('.article-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', (e) => {
                const rect = e.target.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                
                // Create ripple effect
                this.createRippleEffect(e.target, centerX, centerY);
            });
        });
    }

    createRippleEffect(element, x, y) {
        const ripple = document.createElement('div');
        ripple.className = 'ripple-effect';
        ripple.style.cssText = `
            position: absolute;
            width: 4px;
            height: 4px;
            background: var(--color-accent);
            border-radius: 50%;
            pointer-events: none;
            left: ${x}px;
            top: ${y}px;
            transform: translate(-50%, -50%);
            animation: ripple 0.6s ease-out;
            z-index: 1000;
        `;

        document.body.appendChild(ripple);

        setTimeout(() => {
            document.body.removeChild(ripple);
        }, 600);

        // Add ripple animation if not exists
        if (!document.getElementById('ripple-animation')) {
            const style = document.createElement('style');
            style.id = 'ripple-animation';
            style.textContent = `
                @keyframes ripple {
                    0% {
                        width: 4px;
                        height: 4px;
                        opacity: 1;
                    }
                    100% {
                        width: 100px;
                        height: 100px;
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    setupClickEffects() {
        // Add click feedback to all interactive elements
        const interactiveElements = document.querySelectorAll('button, a, .filter-btn, .article-card');
        
        interactiveElements.forEach(element => {
            element.addEventListener('click', (e) => {
                element.style.transform = 'scale(0.98)';
                setTimeout(() => {
                    element.style.transform = '';
                }, 150);
            });
        });
    }

    setupKeyboardShortcuts() {
        const shortcuts = {
            'h': () => document.querySelector('.hero').scrollIntoView({ behavior: 'smooth' }),
            'a': () => document.querySelector('.articles-section').scrollIntoView({ behavior: 'smooth' }),
            't': () => window.scrollTo({ top: 0, behavior: 'smooth' }),
            'b': () => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
        };

        document.addEventListener('keydown', (e) => {
            // Only activate shortcuts when not in input fields
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            const shortcut = shortcuts[e.key.toLowerCase()];
            if (shortcut && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                shortcut();
            }
        });
    }

    // ===== UTILITY FUNCTIONS =====
    throttle(func, delay) {
        let timeoutId;
        let lastExecTime = 0;
        
        return function (...args) {
            const currentTime = Date.now();
            
            if (currentTime - lastExecTime > delay) {
                func.apply(this, args);
                lastExecTime = currentTime;
            } else {
                clearTimeout(timeoutId);
                timeoutId = setTimeout(() => {
                    func.apply(this, args);
                    lastExecTime = Date.now();
                }, delay - (currentTime - lastExecTime));
            }
        };
    }

    debounce(func, delay) {
        let timeoutId;
        
        return function (...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    }
}

// Initialize components
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new TechVoidComponents();
    });
} else {
    new TechVoidComponents();
}

// ===== ADDITIONAL UTILITIES =====
// Console easter egg
console.log(`
%c████████╗███████╗ ██████╗██╗  ██╗██╗   ██╗ ██████╗ ██╗██████╗ 
%c╚══██╔══╝██╔════╝██╔════╝██║  ██║██║   ██║██╔═══██╗██║██╔══██╗
%c   ██║   █████╗  ██║     ███████║██║   ██║██║   ██║██║██║  ██║
%c   ██║   ██╔══╝  ██║     ██╔══██║╚██╗ ██╔╝██║   ██║██║██║  ██║
%c   ██║   ███████╗╚██████╗██║  ██║ ╚████╔╝ ╚██████╔╝██║██████╔╝
%c   ╚═╝   ╚══════╝ ╚═════╝╚═╝  ╚═╝  ╚═══╝   ╚═════╝ ╚═╝╚═════╝ 
%c
%cWelcome to TechVoid - The Future of Tech Blogging
%cBuilt with pure HTML, CSS, and JavaScript
%c
%cKeyboard Shortcuts:
%c• Ctrl/Cmd + K : Search
%c• H : Jump to Hero
%c• A : Jump to Articles  
%c• T : Back to Top
%c• B : Jump to Bottom
`, 
'color: #00FF9C', 'color: #58A6FF', 'color: #00FF9C', 'color: #58A6FF', 'color: #00FF9C', 'color: #58A6FF',
'color: #E6EDF3', 'color: #00FF9C; font-weight: bold;', 'color: #8B949E',
'color: #E6EDF3', 'color: #58A6FF; font-weight: bold;', 'color: #8B949E', 'color: #8B949E', 'color: #8B949E', 'color: #8B949E'
);