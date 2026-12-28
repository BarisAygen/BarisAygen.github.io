// Image optimization utilities
function optimizeImages() {
    // Add lazy loading to all images that don't have it
    const images = document.querySelectorAll('img:not([loading])');
    images.forEach(img => {
        if (!img.classList.contains('hero-image')) { // Keep hero image eager
            img.setAttribute('loading', 'lazy');
        }
    });

    // Add intersection observer for better lazy loading control
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                }
            });
        });

        // Observe all lazy images
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Preload critical images
function preloadCriticalImages() {
    const criticalImages = [
        'img/hero.png',
        'img/headerImage.png',
        'img/aboutss.png'
    ];
    
    criticalImages.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = src;
        document.head.appendChild(link);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize image optimizations
    optimizeImages();
    preloadCriticalImages();
    
    const screenshots = document.querySelectorAll('.screenshot');
    screenshots.forEach(screenshot => {
        screenshot.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });

    const projectRows = document.querySelectorAll('.project-row');
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    projectRows.forEach((row, index) => {
        row.style.opacity = '0';
        row.style.transform = 'translateY(30px)';
        row.style.transition = `opacity 0.6s ease ${index * 0.2}s, transform 0.6s ease ${index * 0.2}s`;
        observer.observe(row);
    });

    const interactiveElements = document.querySelectorAll('.contact-link, .tech-tag, .screenshot');
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            this.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        });
    });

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

    window.addEventListener('load', function() {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.5s ease';
        
        setTimeout(() => {
            document.body.style.opacity = '1';
        }, 100);
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-navigation');
        }
    });

    document.addEventListener('mousedown', function() {
        document.body.classList.remove('keyboard-navigation');
    });

    const contactLinks = document.querySelectorAll('.contact-link');
    contactLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // Navigate to projects with filter from index buttons
    const filterButtons = document.querySelectorAll('.filter-button');
    console.log('Found filter buttons:', filterButtons.length);
    if (filterButtons.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.dataset.href) {
                    window.location.href = btn.dataset.href;
                    return;
                }
                const filter = btn.getAttribute('data-filter');
                console.log('Button clicked, filter:', filter);
                const url = 'projects.html?category=' + encodeURIComponent(filter);
                console.log('Navigating to:', url);
                window.location.href = url;
            });
        });
    }

    // If on projects page, filter by ?category=
    const isProjects = /\/projects\.html?$/.test(window.location.pathname) || document.title.toLowerCase().includes('projects');
    if (isProjects) {
        const params = new URLSearchParams(window.location.search);
        const category = (params.get('category') || '').toLowerCase();
        const rows = document.querySelectorAll('.project-row');
        if (category && rows.length > 0) {
            const filterCategories = category.split(',').map(s => s.trim()).filter(Boolean);
            
            rows.forEach(row => {
                const projectCategories = (row.getAttribute('data-categories') || '').toLowerCase()
                    .split(',').map(s => s.trim()).filter(Boolean);
                
                const show = filterCategories.some(filterCat => 
                    projectCategories.includes(filterCat)
                );
                
                row.style.display = show ? '' : 'none';
            });
        }
    }
});

const style = document.createElement('style');
style.textContent = `
    .contact-link {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .keyboard-navigation *:focus {
        outline: 2px solid #3b82f6;
        outline-offset: 2px;
    }
`;
document.head.appendChild(style); 