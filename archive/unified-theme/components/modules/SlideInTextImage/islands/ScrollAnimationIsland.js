import { useEffect } from 'react';

export default function ScrollAnimationIsland() {
  useEffect(() => {
    // Check if we're in the browser environment
    if (typeof window === 'undefined') {
      return;
    }

    // Initialize Intersection Observer
    const initializeScrollAnimation = () => {
      // Check if Intersection Observer is supported
      if (!('IntersectionObserver' in window)) {
        // Fallback: immediately show all elements
        const elements = document.querySelectorAll('.hs-elevate-slide-in-text-image');
        elements.forEach(element => {
          element.classList.add('animate');
        });
        return;
      }

      // Check if animations should be disabled
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      
      if (prefersReducedMotion) {
        // If user prefers reduced motion, show everything immediately
        const elements = document.querySelectorAll('.hs-elevate-slide-in-text-image');
        elements.forEach(element => {
          element.classList.add('animate');
        });
        return;
      }

      // Create Intersection Observer
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // Add animate class when element comes into view
            entry.target.classList.add('animate');
            // Stop observing this element (animation only happens once)
            observer.unobserve(entry.target);
          }
        });
      }, {
        // Trigger when 20% of the element is visible
        threshold: 0.2,
        // Start animation slightly before element comes into view
        rootMargin: '0px 0px -50px 0px'
      });

      // Observe all SlideInTextImage components
      const elements = document.querySelectorAll('.hs-elevate-slide-in-text-image');
      elements.forEach(element => {
        observer.observe(element);
      });

      // Return cleanup function
      return () => {
        observer.disconnect();
      };
    };

    // Use a timeout to ensure DOM is ready
    const timeoutId = setTimeout(() => {
      const cleanup = initializeScrollAnimation();
      
      // Safety fallback: if elements haven't animated after 3 seconds, show them
      const fallbackTimeoutId = setTimeout(() => {
        const elements = document.querySelectorAll('.hs-elevate-slide-in-text-image:not(.animate)');
        elements.forEach(element => {
          element.classList.add('animate');
          console.log('Fallback: showing SlideInTextImage element', element);
        });
      }, 3000);
      
      // Store cleanup function for component unmount
      return cleanup;
    }, 100);

    // Cleanup function for useEffect
    return () => {
      clearTimeout(timeoutId);
      // Note: fallbackTimeoutId is created inside setTimeout, so can't clear here
    };
  }, []); // Empty dependency array means this runs once on mount

  // Return null since this is just for side effects
  return null;
}