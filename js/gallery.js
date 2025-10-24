// ===================================
// Gallery & Lightbox JavaScript
// ===================================

document.addEventListener('DOMContentLoaded', function() {

    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const lightboxCounter = document.getElementById('lightboxCounter');

    let currentImageIndex = 0;
    const images = [];

    // Collect all gallery images
    galleryItems.forEach((item, index) => {
        const img = item.querySelector('img');
        images.push({
            src: img.src,
            alt: img.alt,
            index: index
        });

        // Click handler for gallery items
        item.addEventListener('click', function() {
            openLightbox(index);
        });

        // Keyboard navigation on gallery items
        item.setAttribute('tabindex', '0');
        item.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index);
            }
        });
    });

    // Open lightbox
    function openLightbox(index) {
        currentImageIndex = index;
        updateLightboxImage();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Add animation class
        lightboxImage.style.opacity = '0';
        setTimeout(() => {
            lightboxImage.style.opacity = '1';
        }, 50);
    }

    // Close lightbox
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Update lightbox image
    function updateLightboxImage() {
        const currentImage = images[currentImageIndex];
        lightboxImage.src = currentImage.src;
        lightboxImage.alt = currentImage.alt;
        updateCounter();

        // Preload adjacent images for better performance
        preloadAdjacentImages();
    }

    // Update counter display
    function updateCounter() {
        lightboxCounter.textContent = `${currentImageIndex + 1} / ${images.length}`;
    }

    // Navigate to next image
    function nextImage() {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        fadeTransition();
    }

    // Navigate to previous image
    function prevImage() {
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        fadeTransition();
    }

    // Fade transition effect
    function fadeTransition() {
        lightboxImage.style.opacity = '0';
        setTimeout(() => {
            updateLightboxImage();
            lightboxImage.style.opacity = '1';
        }, 200);
    }

    // Preload adjacent images for smoother navigation
    function preloadAdjacentImages() {
        const prevIndex = (currentImageIndex - 1 + images.length) % images.length;
        const nextIndex = (currentImageIndex + 1) % images.length;

        const preloadPrev = new Image();
        const preloadNext = new Image();

        preloadPrev.src = images[prevIndex].src;
        preloadNext.src = images[nextIndex].src;
    }

    // Event Listeners
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxNext.addEventListener('click', nextImage);
    lightboxPrev.addEventListener('click', prevImage);

    // Click outside image to close
    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowRight':
                nextImage();
                break;
            case 'ArrowLeft':
                prevImage();
                break;
        }
    });

    // Touch/Swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                nextImage();
            } else {
                // Swipe right - previous image
                prevImage();
            }
        }
    }

    // Prevent image dragging in lightbox
    lightboxImage.addEventListener('dragstart', function(e) {
        e.preventDefault();
    });

    // Accessibility improvements
    lightboxClose.setAttribute('aria-label', 'Close lightbox');
    lightboxPrev.setAttribute('aria-label', 'Previous image');
    lightboxNext.setAttribute('aria-label', 'Next image');

    // Gallery loading animation
    galleryItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';

        setTimeout(() => {
            item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        }, index * 50);
    });

    // Lazy load gallery images when in viewport
    const galleryObserverOptions = {
        root: null,
        rootMargin: '50px',
        threshold: 0.01
    };

    const galleryObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target.querySelector('img');
                if (img && img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                galleryObserver.unobserve(entry.target);
            }
        });
    }, galleryObserverOptions);

    galleryItems.forEach(item => {
        galleryObserver.observe(item);
    });

    // Handle window resize
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            if (lightbox.classList.contains('active')) {
                updateLightboxImage();
            }
        }, 250);
    });

    // Prevent scrolling when lightbox is open
    lightbox.addEventListener('wheel', function(e) {
        e.preventDefault();
    }, { passive: false });

    // Add loading state
    lightboxImage.addEventListener('load', function() {
        this.classList.add('loaded');
    });

    lightboxImage.addEventListener('loadstart', function() {
        this.classList.remove('loaded');
    });

    console.log(`📸 Gallery initialized with ${images.length} images`);

});

// ===================================
// Gallery Utility Functions
// ===================================

// Create a grid layout based on image count
function optimizeGalleryLayout() {
    const galleryGrid = document.querySelector('.gallery-grid');
    const itemCount = galleryGrid.children.length;

    if (itemCount <= 4) {
        galleryGrid.style.gridTemplateColumns = `repeat(${itemCount}, 1fr)`;
    }
}

// Export if using modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        optimizeGalleryLayout
    };
}
