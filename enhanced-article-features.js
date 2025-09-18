    /**
 * Enhanced Article Features - Phase 4
 * Floating Table of Contents with Scrollspy & Enhanced Hero Effects
 */

class FloatingTableOfContents {
    constructor() {
        this.headings = [];
        this.currentActive = null;
        this.tocContainer = null;
        this.isVisible = window.innerWidth > 768; // Always visible on desktop
        this.scrollOffset = 100; // Offset for scrollspy
        
        this.init();
    }

    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.create());
        } else {
            this.create();
        }
    }

    create() {
        // Only create on article pages
        if (!window.location.href.includes('article.html')) return;
        
        // Wait for article content to be loaded
        const checkContent = () => {
            const articleContent = document.querySelector('.article-content');
            if (!articleContent || !articleContent.innerHTML.trim()) {
                setTimeout(checkContent, 100);
                return;
            }
            
            this.extractHeadings();
            if (this.headings.length > 0) {
                this.createTOC();
                this.bindEvents();
                this.addStyles();
            }
        };
        
        checkContent();
    }

    extractHeadings() {
        const articleContent = document.querySelector('.article-content');
        if (!articleContent) return;

        const headingElements = articleContent.querySelectorAll('h2, h3');
        this.headings = Array.from(headingElements).map((heading, index) => {
            // Add ID if not present
            if (!heading.id) {
                heading.id = `heading-${index + 1}`;
            }
            
            return {
                id: heading.id,
                text: heading.textContent.trim(),
                level: parseInt(heading.tagName.charAt(1)),
                element: heading,
                offsetTop: 0 // Will be calculated during scroll
            };
        });
    }

    createTOC() {
        // Create TOC container
        this.tocContainer = document.createElement('div');
        this.tocContainer.className = 'floating-toc';
        this.tocContainer.innerHTML = `
            <div class="toc-header">
                <h4 class="toc-title">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="8" y1="6" x2="21" y2="6"/>
                        <line x1="8" y1="12" x2="21" y2="12"/>
                        <line x1="8" y1="18" x2="21" y2="18"/>
                        <line x1="3" y1="6" x2="3.01" y2="6"/>
                        <line x1="3" y1="12" x2="3.01" y2="12"/>
                        <line x1="3" y1="18" x2="3.01" y2="18"/>
                    </svg>
                    Contents
                </h4>
                <button class="toc-toggle" aria-label="Toggle table of contents">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 6L6 18M6 6l12 12"/>
                    </svg>
                </button>
            </div>
            <nav class="toc-nav">
                <ul class="toc-list">
                    ${this.headings.map(heading => `
                        <li class="toc-item toc-level-${heading.level}">
                            <a href="#${heading.id}" class="toc-link" data-id="${heading.id}">
                                ${heading.text}
                            </a>
                        </li>
                    `).join('')}
                </ul>
            </nav>
        `;

        // Add to page
        document.body.appendChild(this.tocContainer);

        // Set initial visibility
        if (window.innerWidth <= 768) {
            this.tocContainer.classList.add('mobile-hidden');
        }
    }

    bindEvents() {
        // TOC link clicks
        this.tocContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('toc-link')) {
                e.preventDefault();
                const targetId = e.target.dataset.id;
                this.scrollToHeading(targetId);
            }
        });

        // Mobile toggle
        const toggleBtn = this.tocContainer.querySelector('.toc-toggle');
        toggleBtn.addEventListener('click', () => {
            this.toggleMobile();
        });

        // Scroll spy
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                this.updateScrollSpy();
            }, 10);
        });

        // Resize handler
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Initial scroll spy update
        setTimeout(() => this.updateScrollSpy(), 500);
    }

    scrollToHeading(targetId) {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            const targetTop = targetElement.getBoundingClientRect().top + window.pageYOffset - this.scrollOffset;
            
            window.scrollTo({
                top: targetTop,
                behavior: 'smooth'
            });

            // Hide mobile TOC after click
            if (window.innerWidth <= 768) {
                this.tocContainer.classList.add('mobile-hidden');
            }
        }
    }

    updateScrollSpy() {
        const scrollTop = window.pageYOffset + this.scrollOffset;
        let activeHeading = null;

        // Update heading positions
        this.headings.forEach(heading => {
            heading.offsetTop = heading.element.getBoundingClientRect().top + window.pageYOffset;
        });

        // Find active heading
        for (let i = this.headings.length - 1; i >= 0; i--) {
            if (scrollTop >= this.headings[i].offsetTop) {
                activeHeading = this.headings[i];
                break;
            }
        }

        // Update active state
        if (activeHeading && activeHeading.id !== this.currentActive) {
            // Remove previous active
            const prevActive = this.tocContainer.querySelector('.toc-link.active');
            if (prevActive) {
                prevActive.classList.remove('active');
            }

            // Set new active
            const newActive = this.tocContainer.querySelector(`[data-id="${activeHeading.id}"]`);
            if (newActive) {
                newActive.classList.add('active');
                this.currentActive = activeHeading.id;

                // Scroll TOC to show active item
                this.scrollTOCToActive(newActive);
            }
        }
    }

    scrollTOCToActive(activeElement) {
        const tocNav = this.tocContainer.querySelector('.toc-nav');
        const tocRect = tocNav.getBoundingClientRect();
        const activeRect = activeElement.getBoundingClientRect();
        
        const relativeTop = activeRect.top - tocRect.top;
        const tocHeight = tocNav.clientHeight;
        
        if (relativeTop < 0 || relativeTop > tocHeight - 40) {
            const scrollTop = tocNav.scrollTop + relativeTop - tocHeight / 2;
            tocNav.scrollTo({
                top: scrollTop,
                behavior: 'smooth'
            });
        }
    }

    toggleMobile() {
        if (window.innerWidth <= 768) {
            this.tocContainer.classList.toggle('mobile-hidden');
        }
    }

    handleResize() {
        if (window.innerWidth > 768) {
            this.tocContainer.classList.remove('mobile-hidden');
        } else {
            this.tocContainer.classList.add('mobile-hidden');
        }
    }

    addStyles() {
        if (document.querySelector('#floating-toc-styles')) return;

        const styles = document.createElement('style');
        styles.id = 'floating-toc-styles';
        styles.textContent = `
            .floating-toc {
                position: fixed;
                right: 2rem;
                top: 50%;
                transform: translateY(-50%);
                width: 280px;
                max-height: 70vh;
                background: var(--bg-primary);
                border: 1px solid var(--border-color);
                border-radius: 12px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
                backdrop-filter: blur(10px);
                z-index: 1000;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                will-change: transform;
            }

            .floating-toc:hover {
                box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
                transform: translateY(-50%) translateX(-4px);
            }

            .toc-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 1rem 1.25rem;
                border-bottom: 1px solid var(--border-color);
                background: var(--bg-secondary);
                border-radius: 12px 12px 0 0;
            }

            .toc-title {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                margin: 0;
                font-size: 0.9rem;
                font-weight: 600;
                color: var(--text-primary);
            }

            .toc-toggle {
                display: none;
                background: none;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                padding: 0.25rem;
                border-radius: 4px;
                transition: all 0.2s ease;
            }

            .toc-toggle:hover {
                color: var(--text-primary);
                background: var(--bg-primary);
            }

            .toc-nav {
                max-height: calc(70vh - 60px);
                overflow-y: auto;
                padding: 0.5rem 0;
            }

            .toc-nav::-webkit-scrollbar {
                width: 4px;
            }

            .toc-nav::-webkit-scrollbar-track {
                background: transparent;
            }

            .toc-nav::-webkit-scrollbar-thumb {
                background: var(--border-color);
                border-radius: 2px;
            }

            .toc-nav::-webkit-scrollbar-thumb:hover {
                background: var(--text-secondary);
            }

            .toc-list {
                list-style: none;
                margin: 0;
                padding: 0;
            }

            .toc-item {
                margin: 0;
            }

            .toc-link {
                display: block;
                padding: 0.5rem 1.25rem;
                color: var(--text-secondary);
                text-decoration: none;
                font-size: 0.85rem;
                line-height: 1.4;
                transition: all 0.2s ease;
                border-left: 3px solid transparent;
                position: relative;
            }

            .toc-level-3 .toc-link {
                padding-left: 2rem;
                font-size: 0.8rem;
            }

            .toc-link:hover {
                color: var(--text-primary);
                background: var(--bg-secondary);
                border-left-color: var(--text-accent);
            }

            .toc-link.active {
                color: var(--text-accent);
                background: rgba(255, 107, 53, 0.1);
                border-left-color: var(--text-accent);
                font-weight: 500;
            }

            .toc-link.active::before {
                content: '';
                position: absolute;
                left: 0;
                top: 0;
                bottom: 0;
                width: 3px;
                background: var(--text-accent);
                animation: activeIndicator 0.3s ease;
            }

            @keyframes activeIndicator {
                from {
                    opacity: 0;
                    transform: scaleY(0);
                }
                to {
                    opacity: 1;
                    transform: scaleY(1);
                }
            }

            /* Mobile Styles */
            @media (max-width: 768px) {
                .floating-toc {
                    position: fixed;
                    right: 1rem;
                    top: auto;
                    bottom: 2rem;
                    transform: none;
                    width: 300px;
                    max-width: calc(100vw - 2rem);
                    max-height: 60vh;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .floating-toc.mobile-hidden {
                    transform: translateY(100%) translateY(1rem);
                    opacity: 0;
                    pointer-events: none;
                }

                .floating-toc:hover {
                    transform: none;
                }

                .toc-toggle {
                    display: block;
                }

                .toc-header {
                    cursor: pointer;
                }
            }

            @media (max-width: 480px) {
                .floating-toc {
                    right: 0.5rem;
                    width: calc(100vw - 1rem);
                }
            }

            /* Dark mode adjustments */
            [data-theme="dark"] .floating-toc {
                background: rgba(26, 32, 44, 0.95);
                border-color: rgba(255, 255, 255, 0.1);
            }

            [data-theme="dark"] .floating-toc:hover {
                box-shadow: 0 12px 48px rgba(0, 0, 0, 0.3);
            }

            /* Reduce motion for accessibility */
            @media (prefers-reduced-motion: reduce) {
                .floating-toc,
                .toc-link,
                .toc-toggle {
                    transition: none;
                }
                
                .floating-toc:hover {
                    transform: translateY(-50%);
                }
            }
        `;

        document.head.appendChild(styles);
    }
}

class EnhancedHeroEffects {
    constructor() {
        this.heroSection = null;
        this.heroImage = null;
        this.heroOverlay = null;
        this.isInitialized = false;
        
        this.init();
    }

    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.create());
        } else {
            this.create();
        }
    }

    create() {
        // Only enhance on article pages
        if (!window.location.href.includes('article.html')) return;
        
        // Wait for hero content to be loaded
        const checkHero = () => {
            this.heroSection = document.querySelector('.article-hero');
            this.heroImage = this.heroSection?.querySelector('.featured-image img');
            this.heroOverlay = this.heroSection?.querySelector('.featured-overlay');
            
            if (!this.heroSection || !this.heroImage) {
                setTimeout(checkHero, 100);
                return;
            }
            
            this.enhance();
            this.bindEvents();
            this.addStyles();
            this.isInitialized = true;
        };
        
        checkHero();
    }

    enhance() {
        // Add enhanced classes
        this.heroSection.classList.add('enhanced-hero');
        this.heroImage.classList.add('parallax-image');
        
        // Add GPU acceleration
        this.heroImage.style.willChange = 'transform, filter';
        this.heroImage.style.transform = 'translate3d(0, 0, 0)';
        
        // Create depth layers
        this.createDepthLayers();
    }

    createDepthLayers() {
        // Create background depth layer
        const depthLayer = document.createElement('div');
        depthLayer.className = 'hero-depth-layer';
        depthLayer.style.cssText = `
            position: absolute;
            top: -10%;
            left: -10%;
            right: -10%;
            bottom: -10%;
            background: linear-gradient(45deg, 
                rgba(255, 107, 53, 0.1) 0%, 
                rgba(99, 102, 241, 0.1) 50%, 
                rgba(236, 72, 153, 0.1) 100%);
            filter: blur(20px);
            z-index: -1;
            will-change: transform;
        `;
        
        this.heroSection.insertBefore(depthLayer, this.heroSection.firstChild);
        this.depthLayer = depthLayer;
    }

    bindEvents() {
        let ticking = false;
        
        const updateParallax = () => {
            if (!this.isInitialized) return;
            
            const scrolled = window.pageYOffset;
            const heroRect = this.heroSection.getBoundingClientRect();
            const heroTop = heroRect.top + scrolled;
            const heroHeight = heroRect.height;
            
            // Only apply effects when hero is in viewport
            if (scrolled < heroTop + heroHeight && scrolled + window.innerHeight > heroTop) {
                // Calculate parallax progress (0 to 1)
                const progress = Math.max(0, Math.min(1, scrolled / (heroHeight * 1.5)));
                
                // Subtle parallax (0.3x speed)
                const parallaxY = scrolled * 0.3;
                
                // Light blur effect (0 to 3px)
                const blurAmount = progress * 3;
                
                // Apply transforms
                this.heroImage.style.transform = `translate3d(0, ${parallaxY}px, 0)`;
                this.heroImage.style.filter = `blur(${blurAmount}px)`;
                
                // Depth layer parallax (slower)
                if (this.depthLayer) {
                    this.depthLayer.style.transform = `translate3d(0, ${parallaxY * 0.5}px, 0)`;
                }
                
                // Overlay fade effect
                if (this.heroOverlay) {
                    const overlayOpacity = 1 - (progress * 0.3);
                    this.heroOverlay.style.opacity = Math.max(0.7, overlayOpacity);
                }
            }
            
            ticking = false;
        };
        
        const requestTick = () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        };
        
        // Throttled scroll listener
        window.addEventListener('scroll', requestTick, { passive: true });
        
        // Initial call
        requestTick();
    }

    addStyles() {
        if (document.querySelector('#enhanced-hero-styles')) return;

        const styles = document.createElement('style');
        styles.id = 'enhanced-hero-styles';
        styles.textContent = `
            .enhanced-hero {
                overflow: hidden;
                position: relative;
            }

            .enhanced-hero .featured-image {
                position: relative;
                transform-style: preserve-3d;
            }

            .parallax-image {
                transform-origin: center center;
                backface-visibility: hidden;
                perspective: 1000px;
            }

            .hero-depth-layer {
                animation: subtleFloat 20s ease-in-out infinite;
            }

            @keyframes subtleFloat {
                0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
                25% { transform: translate3d(-1px, -2px, 0) rotate(0.5deg); }
                50% { transform: translate3d(1px, -1px, 0) rotate(-0.5deg); }
                75% { transform: translate3d(-1px, 1px, 0) rotate(0.2deg); }
            }

            /* Performance optimizations */
            .enhanced-hero,
            .parallax-image,
            .hero-depth-layer {
                backface-visibility: hidden;
                perspective: 1000px;
                transform-style: preserve-3d;
            }

            /* Reduce motion for accessibility */
            @media (prefers-reduced-motion: reduce) {
                .parallax-image,
                .hero-depth-layer {
                    transform: none !important;
                    filter: none !important;
                    animation: none !important;
                }
                
                .hero-depth-layer {
                    display: none;
                }
            }

            /* Mobile optimizations */
            @media (max-width: 768px) {
                .hero-depth-layer {
                    display: none; /* Reduce complexity on mobile */
                }
                
                .parallax-image {
                    transform: none !important;
                }
            }
        `;

        document.head.appendChild(styles);
    }
}

// Mobile TOC Toggle Button (always visible)
class MobileTOCToggle {
    constructor() {
        this.init();
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.create());
        } else {
            this.create();
        }
    }

    create() {
        // Only on article pages and mobile
        if (!window.location.href.includes('article.html')) return;
        
        setTimeout(() => {
            this.createToggleButton();
            this.addStyles();
        }, 1000); // Wait for TOC to be created
    }

    createToggleButton() {
        const toggleButton = document.createElement('button');
        toggleButton.className = 'mobile-toc-fab';
        toggleButton.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="8" y1="6" x2="21" y2="6"/>
                <line x1="8" y1="12" x2="21" y2="12"/>
                <line x1="8" y1="18" x2="21" y2="18"/>
                <line x1="3" y1="6" x2="3.01" y2="6"/>
                <line x1="3" y1="12" x2="3.01" y2="12"/>
                <line x1="3" y1="18" x2="3.01" y2="18"/>
            </svg>
        `;
        
        toggleButton.addEventListener('click', () => {
            const toc = document.querySelector('.floating-toc');
            if (toc) {
                toc.classList.toggle('mobile-hidden');
            }
        });

        document.body.appendChild(toggleButton);
        
        // Show/hide based on screen size
        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());
    }

    handleResize() {
        const button = document.querySelector('.mobile-toc-fab');
        if (button) {
            if (window.innerWidth <= 768) {
                button.style.display = 'flex';
            } else {
                button.style.display = 'none';
            }
        }
    }

    addStyles() {
        if (document.querySelector('#mobile-toc-fab-styles')) return;

        const styles = document.createElement('style');
        styles.id = 'mobile-toc-fab-styles';
        styles.textContent = `
            .mobile-toc-fab {
                position: fixed;
                right: 1rem;
                bottom: 6rem;
                width: 48px;
                height: 48px;
                border-radius: 50%;
                background: var(--text-accent);
                color: white;
                border: none;
                cursor: pointer;
                display: none;
                align-items: center;
                justify-content: center;
                box-shadow: 0 4px 20px rgba(255, 107, 53, 0.3);
                z-index: 999;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                will-change: transform;
            }

            .mobile-toc-fab:hover {
                transform: scale(1.1) translateY(-2px);
                box-shadow: 0 6px 25px rgba(255, 107, 53, 0.4);
            }

            .mobile-toc-fab:active {
                transform: scale(0.95);
            }

            @media (min-width: 769px) {
                .mobile-toc-fab {
                    display: none !important;
                }
            }
        `;

        document.head.appendChild(styles);
    }
}

// Initialize when DOM is ready
if (typeof window !== 'undefined') {
    // Initialize enhanced features
    window.floatingTOC = new FloatingTableOfContents();
    window.enhancedHero = new EnhancedHeroEffects();
    window.mobileTOCToggle = new MobileTOCToggle();
}