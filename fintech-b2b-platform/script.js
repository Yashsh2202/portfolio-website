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

    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuIcon = document.getElementById('mobile-menu-icon');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            const isHidden = mobileMenu.classList.contains('hidden');

            if (isHidden) {
                mobileMenu.classList.remove('hidden');
                mobileMenuIcon.classList.remove('ri-menu-3-line');
                mobileMenuIcon.classList.add('ri-close-line');
            } else {
                mobileMenu.classList.add('hidden');
                mobileMenuIcon.classList.remove('ri-close-line');
                mobileMenuIcon.classList.add('ri-menu-3-line');
            }
        });
    }

    // Backend API Form Submission Handlers
    // Mobile Recharge Form
    const rechargeForm = document.querySelector('#tab-recharge form');
    if (rechargeForm) {
        rechargeForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = rechargeForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = 'Processing...';
            btn.disabled = true;

            const msgContainer = document.getElementById('recharge-message');
            msgContainer.classList.add('hidden');
            msgContainer.className = 'hidden mt-4 p-4 rounded-xl text-sm font-medium'; // Reset classes

            const payload = {
                mobileNumber: document.getElementById('recharge-mobile').value,
                operator: document.getElementById('recharge-operator').value,
                circle: document.getElementById('recharge-circle').value,
                amount: document.getElementById('recharge-amount').value
            };

            try {
                // Actual API Call to local backend
                const response = await fetch('http://localhost:3000/api/recharge/process', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();

                msgContainer.classList.remove('hidden');

                if (response.ok) {
                    if (data.status === 'Success') {
                        msgContainer.classList.add('bg-emerald-100', 'text-emerald-800', 'border', 'border-emerald-200');
                    } else if (data.status === 'Pending') {
                        msgContainer.classList.add('bg-amber-100', 'text-amber-800', 'border', 'border-amber-200');
                    } else {
                        msgContainer.classList.add('bg-red-100', 'text-red-800', 'border', 'border-red-200');
                    }
                    msgContainer.innerHTML = `<strong>${data.status}:</strong> ${data.message} <br> Ref: ${data.data?.transaction_id || 'N/A'}`;
                    rechargeForm.reset();
                } else {
                    msgContainer.classList.add('bg-red-100', 'text-red-800', 'border', 'border-red-200');
                    msgContainer.innerHTML = `<strong>Error:</strong> ${data.message || 'Transaction failed'}`;
                }

            } catch (error) {
                console.error('Fetch error:', error);
                msgContainer.classList.remove('hidden');
                msgContainer.classList.add('bg-red-100', 'text-red-800', 'border', 'border-red-200');
                msgContainer.innerHTML = `<strong>Network Error:</strong> Cannot connect to server. Ensure backend is running.`;
            } finally {
                btn.innerText = originalText;
                btn.disabled = false;
            }
        });
    }

    // DTH Form
    const dthForm = document.querySelector('#tab-dth form');
    if (dthForm) {
        dthForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = dthForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = 'Fetching...';

            // Simulating API Call: POST /api/dth/info
            setTimeout(() => {
                alert('Success: DTH Info API endpoint (/api/dth/info) called successfully!');
                btn.innerText = originalText;
                dthForm.reset();
            }, 1000);
        });
        const dthBtn = dthForm.querySelector('button');
        if(dthBtn) dthBtn.type = 'submit';
    }

    // Bill Payment Form
    const billForm = document.querySelector('#tab-bill form');
    if (billForm) {
        billForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = billForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = 'Connecting...';

            // Simulating API Call: POST /api/bbps/fetch
            setTimeout(() => {
                alert('Success: BBPS Fetch API endpoint (/api/bbps/fetch) called successfully!');
                btn.innerText = originalText;
                billForm.reset();
            }, 1000);
        });
        const billBtn = billForm.querySelector('button');
        if(billBtn) billBtn.type = 'submit';
    }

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
