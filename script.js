// Sayfa açılış animasyonu
window.addEventListener("load", () => {
    const loader = document.querySelector(".loader");

    setTimeout(() => {
        loader.classList.add("hide");
    }, 500);
});


// Scroll animasyonları
const revealElements = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

revealElements.forEach((element) => {
    observer.observe(element);
});


// Mobil menü
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
});


// Menüden bağlantıya tıklanınca menüyü kapat
document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
    });
});


// Sayfa kaydırma efekti
window.addEventListener("scroll", () => {
    const heroImage = document.querySelector(".hero-image");
    const scrollPosition = window.scrollY;

    if (heroImage && scrollPosition < 700 && window.innerWidth > 700) {
        heroImage.style.transform = `translateY(${scrollPosition * 0.12}px) scale(1.05)`;
    }
});
