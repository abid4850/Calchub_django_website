document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const navbar = document.querySelector('.navbar');
    const heroSection = document.querySelector('.hero-section');
    const cards = document.querySelectorAll('.card');
    const formControls = document.querySelectorAll('.form-control');
    const footer = document.querySelector('footer');

    // Check for saved theme preference
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme === 'dark') {
        body.classList.add('dark-mode');
        navbar.classList.add('dark-mode');
        if (heroSection) heroSection.classList.add('dark-mode');
        cards.forEach(card => card.classList.add('dark-mode'));
        formControls.forEach(control => control.classList.add('dark-mode'));
        footer.classList.add('dark-mode');
    }

    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        navbar.classList.toggle('dark-mode');
        if (heroSection) heroSection.classList.toggle('dark-mode');
        cards.forEach(card => card.classList.toggle('dark-mode'));
        formControls.forEach(control => control.classList.toggle('dark-mode'));
        footer.classList.toggle('dark-mode');

        // Save theme preference
        if (body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });
});

