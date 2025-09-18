// ===== ARTICLE PAGE SPECIFIC JAVASCRIPT =====
// Enhanced functionality for article pages

class ArticlePage {
    constructor() {
        if (!this.isArticlePage()) return;
        
        this.init();
        this.setupReadingProgress();
        this.setupTableOfContents();
        this.setupCodeHighlighting();
        this.setupImageZoom();
        this.setupScrollSpy();
        this.setupReadingTime();
        this.setupSocialSharing();
    }

    isArticlePage() {
        return document.querySelector('.article-container') !== null;
    }

    init() {
        // Add reading progress bar
        this.createReadingProgressBar();
        
        // Enhance article interactions
        this.setupArticleInteractions();
        
        // Setup keyboard navigation for article
        this.setupArticleKeyboardNav();
    }

    // ===== READING PROGRESS BAR =====
    createReadingProgressBar() {
        if (document.querySelector('.reading-progress')) return;

        const progressBar = document.createElement('div');
        progressBar.className = 'reading-progress';
        document.body.appendChild(progressBar);

        this.progressBar = progressBar;
    }

    setupReadingProgress() {
        if (!this.progressBar) return;

        const content = document.querySelector('.article-content');
        if (!content) return;

        const updateProgress = () => {
            const contentRect = content.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            const contentHeight = content.offsetHeight;
            const contentTop = contentRect.top;
            
            // Calculate how much of the content has been scrolled past
            const scrolled = Math.max(0, windowHeight - contentTop);
            const totalScrollable = contentHeight + windowHeight;
            const progressPercent = Math.min(100, (scrolled / totalScrollable) * 100);
            
            this.progressBar.style.width = `${progressPercent}%`;
        };

        window.addEventListener('scroll', this.throttle(updateProgress, 16));
        updateProgress(); // Initial call
    }

    // ===== TABLE OF CONTENTS =====
    setupTableOfContents() {
        const headings = document.querySelectorAll('.article-content h2, .article-content h3');
        if (headings.length < 3) return; // Only create TOC for articles with 3+ headings

        this.createTableOfContents(headings);
    }

    createTableOfContents(headings) {
        const tocContainer = document.createElement('div');
        tocContainer.className = 'table-of-contents';
        tocContainer.innerHTML = '<h4>Table of Contents</h4><ul class="toc-list"></ul>';

        const tocList = tocContainer.querySelector('.toc-list');
        
        headings.forEach((heading, index) => {
            // Create ID for heading if it doesn't exist
            if (!heading.id) {
                heading.id = `heading-${index}`;
            }

            const listItem = document.createElement('li');
            const link = document.createElement('a');
            link.href = `#${heading.id}`;
            link.textContent = heading.textContent.replace(/^#{1,6}\s*/, ''); // Remove markdown-style prefixes
            link.className = heading.tagName.toLowerCase() === 'h3' ? 'toc-subheading' : '';
            
            listItem.appendChild(link);
            tocList.appendChild(listItem);
        });

        // Insert TOC after the first paragraph
        const firstParagraph = document.querySelector('.article-content p');
        if (firstParagraph) {
            firstParagraph.insertAdjacentElement('afterend', tocContainer);
        }

        // Add smooth scrolling to TOC links
        tocContainer.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const target = document.getElementById(targetId);
                if (target) {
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

    // ===== SCROLL SPY =====
    setupScrollSpy() {
        const headings = document.querySelectorAll('.article-content h2, .article-content h3');
        const tocLinks = document.querySelectorAll('.table-of-contents a');
        
        if (headings.length === 0 || tocLinks.length === 0) return;

        const observerOptions = {
            rootMargin: '-20% 0px -35% 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Remove active class from all TOC links
                    tocLinks.forEach(link => link.classList.remove('active'));
                    
                    // Add active class to current section's TOC link
                    const activeLink = document.querySelector(`.table-of-contents a[href="#${entry.target.id}"]`);
                    if (activeLink) {
                        activeLink.classList.add('active');
                    }
                }
            });
        }, observerOptions);

        headings.forEach(heading => {
            observer.observe(heading);
        });
    }

    // ===== CODE HIGHLIGHTING =====
    setupCodeHighlighting() {
        const codeBlocks = document.querySelectorAll('.article-content pre code');
        
        codeBlocks.forEach(block => {
            this.addCodeBlockFeatures(block.parentElement);
        });
    }

    addCodeBlockFeatures(preElement) {
        // Add copy button
        const copyButton = document.createElement('button');
        copyButton.className = 'code-copy-btn';
        copyButton.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke="currentColor" stroke-width="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" stroke-width="2"/>
            </svg>
            Copy
        `;
        
        copyButton.style.cssText = `
            position: absolute;
            top: 12px;
            right: 12px;
            background: var(--bg-primary);
            color: var(--text-secondary);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            padding: 6px 12px;
            font-size: 0.75rem;
            font-family: var(--font-heading);
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 4px;
            transition: all var(--transition-fast);
            z-index: 10;
        `;

        copyButton.addEventListener('click', () => {
            const code = preElement.querySelector('code').textContent;
            this.copyToClipboard(code, copyButton);
        });

        preElement.style.position = 'relative';
        preElement.appendChild(copyButton);

        // Add language label if detectable
        this.addLanguageLabel(preElement);
    }

    addLanguageLabel(preElement) {
        const code = preElement.querySelector('code').textContent;
        const language = this.detectLanguage(code);
        
        if (language) {
            const label = document.createElement('span');
            label.className = 'code-language-label';
            label.textContent = language;
            label.style.cssText = `
                position: absolute;
                top: 12px;
                left: 12px;
                background: var(--color-accent);
                color: var(--bg-primary);
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 0.7rem;
                font-family: var(--font-heading);
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.05em;
            `;
            
            preElement.appendChild(label);
        }
    }

    detectLanguage(code) {
        // Simple language detection based on common patterns
        if (code.includes('function') && code.includes('{') && code.includes('}')) {
            if (code.includes('const') || code.includes('let') || code.includes('=>')) {
                return 'JavaScript';
            }
            return 'Code';
        }
        if (code.includes('def ') && code.includes(':')) return 'Python';
        if (code.includes('<') && code.includes('>') && code.includes('</')) return 'HTML';
        if (code.includes('{') && code.includes('}') && code.includes(':')) return 'CSS';
        if (code.includes('SELECT') || code.includes('FROM') || code.includes('WHERE')) return 'SQL';
        return null;
    }

    // ===== IMAGE ZOOM =====
    setupImageZoom() {
        const images = document.querySelectorAll('.article-content img');
        
        images.forEach(img => {
            img.style.cursor = 'zoom-in';
            img.addEventListener('click', () => {
                this.openImageZoom(img);
            });
        });
    }

    openImageZoom(img) {
        const overlay = document.createElement('div');
        overlay.className = 'image-zoom-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(13, 17, 23, 0.95);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            cursor: zoom-out;
            opacity: 0;
            transition: opacity var(--transition-smooth);
        `;

        const zoomedImg = img.cloneNode();
        zoomedImg.style.cssText = `
            max-width: 90vw;
            max-height: 90vh;
            object-fit: contain;
            border-radius: var(--border-radius-lg);
            box-shadow: var(--shadow-elevated);
            transform: scale(0.8);
            transition: transform var(--transition-smooth);
        `;

        overlay.appendChild(zoomedImg);
        document.body.appendChild(overlay);

        // Animate in
        setTimeout(() => {
            overlay.style.opacity = '1';
            zoomedImg.style.transform = 'scale(1)';
        }, 10);

        // Close on click or escape
        overlay.addEventListener('click', () => this.closeImageZoom(overlay));
        
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                this.closeImageZoom(overlay);
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }

    closeImageZoom(overlay) {
        overlay.style.opacity = '0';
        const img = overlay.querySelector('img');
        img.style.transform = 'scale(0.8)';
        
        setTimeout(() => {
            document.body.removeChild(overlay);
        }, 300);
    }

    // ===== READING TIME CALCULATION =====
    setupReadingTime() {
        const content = document.querySelector('.article-content');
        if (!content) return;

        const text = content.innerText;
        const words = text.trim().split(/\s+/).length;
        const readingTime = Math.ceil(words / 200); // 200 WPM average

        // Update all reading time displays
        const readTimeElements = document.querySelectorAll('#estimated-read-time, .read-time');
        readTimeElements.forEach(element => {
            element.textContent = `${readingTime} min read`;
        });
    }

    // ===== SOCIAL SHARING =====
    setupSocialSharing() {
        // Enhanced sharing with more platforms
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
        const title = document.querySelector('.article-title').textContent;
        const description = document.querySelector('.article-subtitle')?.textContent || '';
        
        let shareUrl = '';
        
        switch (platform) {
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
                break;
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&summary=${encodeURIComponent(description)}`;
                break;
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
                break;
            case 'reddit':
                shareUrl = `https://reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`;
                break;
            case 'copy':
                this.copyToClipboard(url);
                return;
        }
        
        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400,scrollbars=yes,resizable=yes');
        }
    }

    // ===== ARTICLE INTERACTIONS =====
    setupArticleInteractions() {
        // Like and bookmark functionality (local storage based)
        this.setupLikeButton();
        this.setupBookmarkButton();
        this.setupCommentScroll();
    }

    setupLikeButton() {
        const likeBtn = document.querySelector('.like-btn');
        if (!likeBtn) return;

        const articleUrl = window.location.pathname;
        const isLiked = localStorage.getItem(`liked-${articleUrl}`) === 'true';
        
        if (isLiked) {
            likeBtn.classList.add('active');
            likeBtn.querySelector('svg').style.fill = 'currentColor';
        }

        likeBtn.addEventListener('click', () => {
            const currentlyLiked = likeBtn.classList.contains('active');
            
            if (currentlyLiked) {
                likeBtn.classList.remove('active');
                likeBtn.querySelector('svg').style.fill = 'none';
                localStorage.removeItem(`liked-${articleUrl}`);
                this.showToast('Removed from liked articles', 'info');
            } else {
                likeBtn.classList.add('active');
                likeBtn.querySelector('svg').style.fill = 'currentColor';
                localStorage.setItem(`liked-${articleUrl}`, 'true');
                this.showToast('Added to liked articles!', 'success');
            }
        });
    }

    setupBookmarkButton() {
        const bookmarkBtn = document.querySelector('.bookmark-btn');
        if (!bookmarkBtn) return;

        const articleUrl = window.location.pathname;
        const articleTitle = document.querySelector('.article-title').textContent;
        const isBookmarked = localStorage.getItem(`bookmarked-${articleUrl}`) === 'true';
        
        if (isBookmarked) {
            bookmarkBtn.classList.add('active');
            bookmarkBtn.querySelector('svg').style.fill = 'currentColor';
        }

        bookmarkBtn.addEventListener('click', () => {
            const currentlyBookmarked = bookmarkBtn.classList.contains('active');
            
            if (currentlyBookmarked) {
                bookmarkBtn.classList.remove('active');
                bookmarkBtn.querySelector('svg').style.fill = 'none';
                localStorage.removeItem(`bookmarked-${articleUrl}`);
                this.showToast('Removed from bookmarks', 'info');
            } else {
                bookmarkBtn.classList.add('active');
                bookmarkBtn.querySelector('svg').style.fill = 'currentColor';
                localStorage.setItem(`bookmarked-${articleUrl}`, 'true');
                
                // Store bookmark data
                const bookmarkData = {
                    url: articleUrl,
                    title: articleTitle,
                    date: new Date().toISOString()
                };
                localStorage.setItem(`bookmark-data-${articleUrl}`, JSON.stringify(bookmarkData));
                
                this.showToast('Added to bookmarks!', 'success');
            }
        });
    }

    setupCommentScroll() {
        // If there are comments section, add smooth scroll
        const commentsSection = document.querySelector('#comments');
        if (commentsSection) {
            const commentLinks = document.querySelectorAll('a[href="#comments"]');
            commentLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    commentsSection.scrollIntoView({ behavior: 'smooth' });
                });
            });
        }
    }

    // ===== KEYBOARD NAVIGATION =====
    setupArticleKeyboardNav() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            switch (e.key.toLowerCase()) {
                case 'l':
                    if (!e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        document.querySelector('.like-btn')?.click();
                    }
                    break;
                case 'b':
                    if (!e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        document.querySelector('.bookmark-btn')?.click();
                    }
                    break;
                case 's':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        document.querySelector('[data-share="copy"]')?.click();
                    }
                    break;
            }
        });
    }

    // ===== UTILITY FUNCTIONS =====
    copyToClipboard(text, button = null) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                if (button) {
                    const originalText = button.innerHTML;
                    button.innerHTML = `
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <polyline points="20,6 9,17 4,12" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        Copied!
                    `;
                    button.style.color = 'var(--color-accent)';
                    setTimeout(() => {
                        button.innerHTML = originalText;
                        button.style.color = '';
                    }, 2000);
                }
                this.showToast('Copied to clipboard!', 'success');
            });
        } else {
            // Fallback
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('Copied to clipboard!', 'success');
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 100);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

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
}

// Initialize article page functionality
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new ArticlePage();
    });
} else {
    new ArticlePage();
}