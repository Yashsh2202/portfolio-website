// DOM Elements
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const htmlTag = document.documentElement;

// --- Mobile Navigation Toggle ---
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    // Change icon based on state
    const icon = mobileMenuBtn.querySelector('i');
    if (mobileMenu.classList.contains('hidden')) {
        icon.classList.remove('ri-close-line');
        icon.classList.add('ri-menu-3-line');
    } else {
        icon.classList.remove('ri-menu-3-line');
        icon.classList.add('ri-close-line');
    }
});

// Close mobile menu when clicking a link
const mobileLinks = mobileMenu.querySelectorAll('a, button:not(.bg-primary)');
mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        const icon = mobileMenuBtn.querySelector('i');
        icon.classList.remove('ri-close-line');
        icon.classList.add('ri-menu-3-line');
    });
});

// --- Dark Mode Toggle ---
// Check for saved theme preference or use system preference
if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    htmlTag.classList.add('dark');
    themeIcon.classList.replace('ri-moon-line', 'ri-sun-line');
} else {
    htmlTag.classList.remove('dark');
    themeIcon.classList.replace('ri-sun-line', 'ri-moon-line');
}

themeToggle.addEventListener('click', () => {
    htmlTag.classList.toggle('dark');
    if (htmlTag.classList.contains('dark')) {
        localStorage.setItem('theme', 'dark');
        themeIcon.classList.replace('ri-moon-line', 'ri-sun-line');
    } else {
        localStorage.setItem('theme', 'light');
        themeIcon.classList.replace('ri-sun-line', 'ri-moon-line');
    }
});

// --- Modal Functions ---
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.remove('hidden');
        // Prevent body scrolling
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.add('hidden');
        // Restore body scrolling
        document.body.style.overflow = '';
    }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const modals = document.querySelectorAll('.fixed.inset-0');
    modals.forEach(modal => {
        if (e.target === modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    });
});

// --- Hero Section Tabs (Quick-action Widget) ---
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active state from all buttons
        tabBtns.forEach(b => {
            b.classList.remove('text-accent', 'border-b-2', 'border-accent');
            b.classList.add('text-slate-500', 'dark:text-slate-400');
        });

        // Add active state to clicked button
        btn.classList.remove('text-slate-500', 'dark:text-slate-400');
        btn.classList.add('text-accent', 'border-b-2', 'border-accent');

        // Hide all contents
        tabContents.forEach(content => {
            content.classList.remove('block');
            content.classList.add('hidden');
        });

        // Show target content
        const targetId = `tab-${btn.dataset.tab}`;
        const targetContent = document.getElementById(targetId);
        if(targetContent) {
            targetContent.classList.remove('hidden');
            targetContent.classList.add('block');
        }
    });
});

// --- FAQ Accordion ---
const faqBtns = document.querySelectorAll('.faq-btn');

faqBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const content = btn.nextElementSibling;
        const icon = btn.querySelector('i');

        // Toggle current content
        content.classList.toggle('hidden');

        // Rotate icon
        if (content.classList.contains('hidden')) {
            icon.style.transform = 'rotate(0deg)';
        } else {
            icon.style.transform = 'rotate(180deg)';
        }

        // Optional: Close other accordions
        // faqBtns.forEach(otherBtn => {
        //     if (otherBtn !== btn) {
        //         otherBtn.nextElementSibling.classList.add('hidden');
        //         otherBtn.querySelector('i').style.transform = 'rotate(0deg)';
        //     }
        // });
    });
});

// --- Number Counter Animation (Simple implementation) ---
const counters = document.querySelectorAll('.counter');
const speed = 200; // The lower the slower

const animateCounters = () => {
    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText;
            const inc = target / speed;

            if (count < target) {
                // Determine precision based on target
                if(target % 1 !== 0) {
                     counter.innerText = (count + inc).toFixed(1);
                } else {
                     counter.innerText = Math.ceil(count + inc);
                }
                setTimeout(updateCount, 1);
            } else {
                counter.innerText = target;
            }
        };
        updateCount();
    });
}

// Trigger animation when counters are in view
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            observer.unobserve(entry.target); // Only animate once
        }
    });
}, observerOptions);

const heroSection = document.getElementById('home');
if(heroSection) {
    observer.observe(heroSection);
}


/*
===================================================
API INTEGRATION PLACEHOLDERS
===================================================
Below are examples of how you would connect the frontend
forms to your backend PHP (Laravel/Core) or Node.js API.
*/

const API_BASE_URL = '/api/v1';

const apiEndpoints = {
    auth: {
        login: `${API_BASE_URL}/auth/login`,
        register: `${API_BASE_URL}/auth/register`,
    },
    recharge: {
        process: `${API_BASE_URL}/recharge/process`,
        status: `${API_BASE_URL}/recharge/status`,
        plans: `${API_BASE_URL}/recharge/plans`,
    },
    wallet: {
        balance: `${API_BASE_URL}/wallet/balance`,
        history: `${API_BASE_URL}/wallet/history`,
    }
};

// Example function to handle form submission
async function handleRechargeSubmit(formData) {
    try {
        const response = await fetch(apiEndpoints.recharge.process, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // Include auth token if using JWT
                // 'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
            // Handle success (show success modal, update wallet balance)
            console.log('Recharge Successful:', data);
        } else {
            // Handle error (show error message)
            console.error('Recharge Failed:', data.message);
        }
    } catch (error) {
        console.error('Network Error:', error);
    }
}
