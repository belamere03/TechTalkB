// ===== MAIN JAVASCRIPT FILE =====
// Core functionality for the TechVoid blog

class TechVoidBlog {
    constructor() {
        this.init();
        this.bindEvents();
        this.setupLazyLoading();
        this.setupReadTimeCalculation();
        this.setupBackToTop();
        this.setupThemeToggle();
        this.setupMobileMenu();
        this.setupSearch();
        this.setupSmoothScroll();
    }

    init() {
        // Set initial theme based on user preference or system
        this.setInitialTheme();
        
        // Add focus-visible polyfill class
        document.body.classList.add('js-focus-visible');
        
        // Initialize components after DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupComponents();
            });
        } else {
            this.setupComponents();
        }
    }

    setupComponents() {
        // Initialize article filtering
        this.setupArticleFiltering();
        
        // Initialize share buttons if on article page
        if (document.querySelector('.share-buttons')) {
            this.setupShareButtons();
        }
        
        // Add loading animations
        this.addLoadingAnimations();
    }

    bindEvents() {
        // Window events
        window.addEventListener('scroll', this.throttle(this.handleScroll.bind(this), 16));
        window.addEventListener('resize', this.debounce(this.handleResize.bind(this), 250));
        
        // Keyboard navigation
        document.addEventListener('keydown', this.handleKeyboardNav.bind(this));
    }

    // ===== THEME TOGGLE FUNCTIONALITY =====
    setInitialTheme() {
        const savedTheme = localStorage.getItem('techvoid-theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            document.body.className = savedTheme;
        } else if (systemPrefersDark) {
            document.body.className = 'dark-theme';
        } else {
            document.body.className = 'light-theme';
        }
    }

    setupThemeToggle() {
        const themeToggle = document.querySelector('.theme-toggle');
        if (!themeToggle) return;

        themeToggle.addEventListener('click', () => {
            const currentTheme = document.body.className;
            const newTheme = currentTheme === 'dark-theme' ? 'light-theme' : 'dark-theme';
            
            document.body.className = newTheme;
            localStorage.setItem('techvoid-theme', newTheme);
            
            // Animate the toggle
            themeToggle.style.transform = 'scale(0.8)';
            setTimeout(() => {
                themeToggle.style.transform = 'scale(1)';
            }, 150);
        });

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('techvoid-theme')) {
                document.body.className = e.matches ? 'dark-theme' : 'light-theme';
            }
        });
    }

    // ===== MOBILE MENU FUNCTIONALITY =====
    setupMobileMenu() {
        const hamburger = document.querySelector('.hamburger');
        const mobileMenu = document.querySelector('.mobile-menu');
        
        if (!hamburger || !mobileMenu) return;

        hamburger.addEventListener('click', () => {
            const isActive = hamburger.classList.contains('active');
            
            if (isActive) {
                this.closeMobileMenu(hamburger, mobileMenu);
            } else {
                this.openMobileMenu(hamburger, mobileMenu);
            }
        });

        // Close menu when clicking on mobile links
        const mobileLinks = document.querySelectorAll('.mobile-category-link');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                this.closeMobileMenu(hamburger, mobileMenu);
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
                this.closeMobileMenu(hamburger, mobileMenu);
            }
        });
    }

    openMobileMenu(hamburger, mobileMenu) {
        hamburger.classList.add('active');
        mobileMenu.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Focus first menu item for accessibility
        const firstLink = mobileMenu.querySelector('.mobile-category-link');
        if (firstLink) firstLink.focus();
    }

    closeMobileMenu(hamburger, mobileMenu) {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
    }

    // ===== SMOOTH SCROLL FUNCTIONALITY =====
    setupSmoothScroll() {
        // Smooth scroll for anchor links
        const anchorLinks = document.querySelectorAll('a[href^="#"]');
        
        anchorLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href === '#') return;
                
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const navHeight = document.querySelector('.nav-container').offsetHeight;
                    const targetPosition = target.offsetTop - navHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // ===== BACK TO TOP BUTTON =====
    setupBackToTop() {
        const backToTop = document.querySelector('.back-to-top');
        if (!backToTop) return;

        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // ===== SCROLL HANDLING =====
    handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Show/hide back to top button
        this.toggleBackToTop(scrollTop);
        
        // Update navigation background opacity
        this.updateNavBackground(scrollTop);
    }

    toggleBackToTop(scrollTop) {
        const backToTop = document.querySelector('.back-to-top');
        if (!backToTop) return;

        if (scrollTop > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }

    updateNavBackground(scrollTop) {
        const nav = document.querySelector('.nav-container');
        if (!nav) return;

        const opacity = Math.min(scrollTop / 100, 0.95);
        const currentTheme = document.body.className;
        const bgColor = currentTheme === 'dark-theme' ? '13, 17, 23' : '255, 255, 255';
        
        nav.style.background = `rgba(${bgColor}, ${opacity})`;
    }

    // ===== LAZY LOADING =====
    setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            this.lazyImageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        this.loadImage(img);
                        this.lazyImageObserver.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px'
            });

            document.querySelectorAll('.lazy-load').forEach(img => {
                this.lazyImageObserver.observe(img);
            });
        } else {
            // Fallback for browsers without IntersectionObserver
            document.querySelectorAll('.lazy-load').forEach(img => {
                this.loadImage(img);
            });
        }
    }

    loadImage(img) {
        if (img.src && img.src !== img.dataset.src) return;
        
        const src = img.getAttribute('src');
        if (src) {
            img.onload = () => {
                img.classList.add('loaded');
            };
            img.onerror = () => {
                img.classList.add('error');
                // Set fallback image
                img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiBmaWxsPSIjMTYxQjIyIi8+CjxwYXRoIGQ9Im0xMjUgMTI1IDUwLTUwaDEwMGwtNTAgNTAtNTAtNTB6IiBmaWxsPSIjMzAzNjNEIi8+CjwvRz4KPC9zdmc+';
            };
            
            // Trigger load
            if (!img.classList.contains('loaded')) {
                img.src = src;
            }
        }
    }

    // ===== READ TIME CALCULATION =====
    setupReadTimeCalculation() {
        const readTimeElements = document.querySelectorAll('#estimated-read-time, .read-time');
        
        readTimeElements.forEach(element => {
            const content = this.getReadableContent();
            const readTime = this.calculateReadTime(content);
            element.textContent = `${readTime} min read`;
        });
    }

    getReadableContent() {
        // Get all readable text content from the page
        const contentSelectors = [
            '.article-content',
            '.hero-description',
            '.card-excerpt',
            'p',
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6'
        ];
        
        let content = '';
        contentSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                content += el.textContent + ' ';
            });
        });
        
        return content;
    }

    calculateReadTime(text) {
        const wordsPerMinute = 200; // Average reading speed
        const words = text.trim().split(/\s+/).length;
        const readTime = Math.ceil(words / wordsPerMinute);
        return readTime || 1; // Minimum 1 minute
    }

    // ===== ARTICLE FILTERING =====
    setupArticleFiltering() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const articles = document.querySelectorAll('.article-card');
        
        if (!filterButtons.length || !articles.length) return;

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const category = button.dataset.category;
                
                // Update active button
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                // Filter articles
                this.filterArticles(articles, category);
            });
        });
    }

    filterArticles(articles, category) {
        articles.forEach(article => {
            const articleCategory = article.dataset.category;
            const shouldShow = category === 'all' || articleCategory === category;
            
            if (shouldShow) {
                article.style.display = 'flex';
                article.classList.add('fade-in');
            } else {
                article.style.display = 'none';
                article.classList.remove('fade-in');
            }
        });
    }

    // ===== SEARCH FUNCTIONALITY =====
    setupSearch() {
        const searchBtn = document.querySelector('.search-btn');
        if (!searchBtn) return;

        searchBtn.addEventListener('click', () => {
            this.toggleSearch();
        });

        // Create search overlay if it doesn't exist
        this.createSearchOverlay();
    }

    createSearchOverlay() {
        if (document.querySelector('.search-overlay')) return;

        const overlay = document.createElement('div');
        overlay.className = 'search-overlay';
        overlay.innerHTML = `
            <div class="search-container">
                <input type="text" class="search-input" placeholder="Search articles..." autocomplete="off">
                <div class="search-results"></div>
            </div>
        `;

        document.body.appendChild(overlay);

        // Bind search events
        const searchInput = overlay.querySelector('.search-input');
        const searchResults = overlay.querySelector('.search-results');

        searchInput.addEventListener('input', this.debounce((e) => {
            this.performSearch(e.target.value, searchResults);
        }, 300));

        // Close search on escape or click outside
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.toggleSearch();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && overlay.classList.contains('active')) {
                this.toggleSearch();
            }
        });
    }

    toggleSearch() {
        const overlay = document.querySelector('.search-overlay');
        const searchInput = overlay.querySelector('.search-input');
        
        if (overlay.classList.contains('active')) {
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        } else {
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
            setTimeout(() => searchInput.focus(), 300);
        }
    }

    performSearch(query, resultsContainer) {
        if (query.length < 2) {
            resultsContainer.innerHTML = '';
            return;
        }

        // Simple search implementation (you can enhance this)
        const articles = document.querySelectorAll('.article-card');
        const results = [];

        articles.forEach(article => {
            const title = article.querySelector('.card-title').textContent.toLowerCase();
            const excerpt = article.querySelector('.card-excerpt').textContent.toLowerCase();
            const searchQuery = query.toLowerCase();

            if (title.includes(searchQuery) || excerpt.includes(searchQuery)) {
                results.push({
                    title: article.querySelector('.card-title').textContent,
                    excerpt: article.querySelector('.card-excerpt').textContent,
                    link: article.querySelector('.card-title a').href
                });
            }
        });

        this.displaySearchResults(results, resultsContainer);
    }

    displaySearchResults(results, container) {
        if (results.length === 0) {
            container.innerHTML = '<div class="search-result-item">No articles found.</div>';
            return;
        }

        const resultsHtml = results.map(result => `
            <div class="search-result-item" onclick="window.location.href='${result.link}'">
                <div class="search-result-title">${result.title}</div>
                <div class="search-result-excerpt">${result.excerpt.substring(0, 150)}...</div>
            </div>
        `).join('');

        container.innerHTML = resultsHtml;
    }

    // ===== SHARE BUTTONS =====
    setupShareButtons() {
        const shareButtons = document.querySelectorAll('[data-share]');
        
        shareButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const platform = button.dataset.share;
                this.shareArticle(platform);
            });
        });
    }

    shareArticle(platform) {
        const url = window.location.href;
        const title = document.title;
        
        let shareUrl = '';
        
        switch (platform) {
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
                break;
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
                break;
            case 'copy':
                this.copyToClipboard(url);
                return;
        }
        
        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400');
        }
    }

    copyToClipboard(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('Link copied to clipboard!', 'success');
            });
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('Link copied to clipboard!', 'success');
        }
    }

    // ===== TOAST NOTIFICATIONS =====
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 100);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }

    // ===== KEYBOARD NAVIGATION =====
    handleKeyboardNav(e) {
        // Keyboard shortcuts
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'k':
                    e.preventDefault();
                    this.toggleSearch();
                    break;
                case '/':
                    e.preventDefault();
                    this.toggleSearch();
                    break;
            }
        }
        
        // Tab navigation improvements
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-nav');
        }
    }

    // ===== LOADING ANIMATIONS =====
    addLoadingAnimations() {
        const animatedElements = document.querySelectorAll('.article-card, .hero-content, .section-header');
        
        if ('IntersectionObserver' in window) {
            const animationObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('fade-in');
                        animationObserver.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.1
            });

            animatedElements.forEach(el => {
                animationObserver.observe(el);
            });
        } else {
            // Fallback - just add the class immediately
            animatedElements.forEach(el => {
                el.classList.add('fade-in');
            });
        }
    }

    // ===== RESIZE HANDLING =====
    handleResize() {
        // Close mobile menu on resize to desktop
        if (window.innerWidth > 767) {
            const hamburger = document.querySelector('.hamburger');
            const mobileMenu = document.querySelector('.mobile-menu');
            
            if (hamburger && mobileMenu) {
                this.closeMobileMenu(hamburger, mobileMenu);
            }
        }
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

// Initialize the blog when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new TechVoidBlog();
    });
} else {
    new TechVoidBlog();
}