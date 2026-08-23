// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {

    // Setup Dark Mode
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const themeIcon = document.getElementById('theme-icon');

    // Check for saved theme preference or system preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        htmlElement.classList.add('dark');
        if(themeIcon) {
            themeIcon.classList.remove('ri-moon-line');
            themeIcon.classList.add('ri-sun-line');
        }
    } else {
        htmlElement.classList.remove('dark');
        if(themeIcon) {
            themeIcon.classList.remove('ri-sun-line');
            themeIcon.classList.add('ri-moon-line');
        }
    }

    // Toggle theme
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            htmlElement.classList.toggle('dark');
            const isDark = htmlElement.classList.contains('dark');

            // Update icon
            if (isDark) {
                themeIcon.classList.remove('ri-moon-line');
                themeIcon.classList.add('ri-sun-line');
                localStorage.setItem('theme', 'dark');
            } else {
                themeIcon.classList.remove('ri-sun-line');
                themeIcon.classList.add('ri-moon-line');
                localStorage.setItem('theme', 'light');
            }
        });
    }

    // Hero Widget Tabs
    const heroTabs = document.querySelectorAll('.hero-tab');
    const heroTabContents = document.querySelectorAll('.hero-tab-content');

    heroTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active classes from all tabs
            heroTabs.forEach(t => {
                t.classList.remove('active', 'text-accent', 'border-accent');
                t.classList.add('text-slate-500', 'dark:text-slate-400', 'border-transparent');
            });

            // Add active class to clicked tab
            tab.classList.add('active', 'text-accent', 'border-accent');
            tab.classList.remove('text-slate-500', 'dark:text-slate-400', 'border-transparent');

            // Hide all contents
            heroTabContents.forEach(content => {
                content.classList.add('hidden');
            });

            // Show selected content
            const targetId = tab.getAttribute('data-target');
            document.getElementById(targetId).classList.remove('hidden');
        });
    });

    // FAQ Accordion
    const faqToggles = document.querySelectorAll('.faq-toggle');

    faqToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const content = toggle.nextElementSibling;
            const icon = toggle.querySelector('.faq-icon');

            // Toggle current content
            content.classList.toggle('hidden');

            // Toggle icon rotation
            if (content.classList.contains('hidden')) {
                icon.style.transform = 'rotate(0deg)';
            } else {
                icon.style.transform = 'rotate(45deg)';
            }
        });
    });

});
