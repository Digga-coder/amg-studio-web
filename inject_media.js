const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'AMG STUDIO WEB-visuales');
const htmlFile = path.join(__dirname, 'index.html');
const cssFile = path.join(__dirname, 'style.css');

// 1. Get Logos
const logosDir = path.join(baseDir, 'PROYECTOS AMG');
const logos = fs.readdirSync(logosDir).filter(f => f.match(/\.(png|jpe?g|webp|svg)$/i));

let logosHtml = `
        <!-- Clientes / Marcas -->
        <section class="clients section">
            <div class="container text-center">
                <h2 class="section-title reveal-up" style="margin-bottom: 2rem;">Marcas que confían en nosotros</h2>
                <div class="clients-grid reveal-up">
                    ${logos.map(logo => `<div class="client-logo"><img src="AMG STUDIO WEB-visuales/PROYECTOS AMG/${encodeURIComponent(logo)}" alt="${logo.split('.')[0]}" loading="lazy"></div>`).join('\n                    ')}
                </div>
            </div>
        </section>
`;

// 2. Get Gallery Media
const galleryDir = path.join(baseDir, 'IMAGENES-VIDEOS PARA LA GALERIA');
const categories = fs.readdirSync(galleryDir).filter(f => fs.statSync(path.join(galleryDir, f)).isDirectory());

let galleryHtml = '';
categories.forEach(cat => {
    const catPath = path.join(galleryDir, cat);
    const files = fs.readdirSync(catPath).filter(f => f.match(/\.(jpg|jpeg|png|webp|heic|mov|mp4)$/i));

    files.forEach(file => {
        const filePath = `AMG STUDIO WEB-visuales/IMAGENES-VIDEOS PARA LA GALERIA/${encodeURIComponent(cat)}/${encodeURIComponent(file)}`;
        const ext = path.extname(file).toLowerCase();

        let mediaTag;
        if (ext === '.mov' || ext === '.mp4') {
            mediaTag = `<video src="${filePath}" autoplay muted loop playsinline></video>`;
        } else {
            mediaTag = `<img src="${filePath}" alt="${cat} - AMG Studio" loading="lazy">`;
        }

        galleryHtml += `
                    <div class="project-item reveal-up" data-category="${cat}">
                        ${mediaTag}
                        <div class="project-overlay">
                            <span>${cat}</span>
                        </div>
                    </div>`;
    });
});

// Update index.html
let htmlContent = fs.readFileSync(htmlFile, 'utf8');

// Insert the clients section before Nuestra Historia
htmlContent = htmlContent.replace('<!-- Nuestra Historia -->', logosHtml + '\n        <!-- Nuestra Historia -->');

// Replace the portfolio grid items with galleryHtml
const portfolioStartPattern = '<div class="portfolio-grid">';
const portfolioEndPattern = '</div>\n                <div class="portfolio-footer reveal-up">';
const startIdx = htmlContent.indexOf(portfolioStartPattern);
const endIdx = htmlContent.indexOf(portfolioEndPattern);

if (startIdx !== -1 && endIdx !== -1) {
    const before = htmlContent.substring(0, startIdx + portfolioStartPattern.length);
    const after = htmlContent.substring(endIdx);
    htmlContent = before + galleryHtml + '\n                ' + after;
}

// Modify Fotografía section to use one of the images
const photoSectionImg = `AMG STUDIO WEB-visuales/IMAGENES-VIDEOS PARA LA GALERIA/Fotos%20para%20empresas/0554ECD8-0727-4A90-B60C-E2006CA48ACF.jpg`;
htmlContent = htmlContent.replace(
    '<div class="placeholder-img" style="background: #222; aspect-ratio: 16/9; border-radius: 8px;"></div>',
    `<img src="${photoSectionImg}" alt="Fotografía Corporativa" style="width: 100%; height: auto; border-radius: 8px; object-fit: cover; aspect-ratio: 16/9;">`
);


fs.writeFileSync(htmlFile, htmlContent);
console.log('HTML updated successfully!');

// Add CSS for the new grid
let cssContent = fs.readFileSync(cssFile, 'utf8');
if (!cssContent.includes('.clients-grid')) {
    cssContent += `
/* Dynamic Visuals Additions */
.clients-grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 3rem;
    margin-top: 2rem;
}

.client-logo img {
    max-width: 150px;
    max-height: 80px;
    object-fit: contain;
    filter: grayscale(100%) brightness(200%);
    opacity: 0.7;
    transition: var(--transition);
}

.client-logo img:hover {
    filter: grayscale(0%) brightness(100%);
    opacity: 1;
}

/* Portfolio Masonry */
.portfolio-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
    grid-auto-flow: dense;
}

.project-item {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    aspect-ratio: auto !important; /* Override inline styles if any */
    background: transparent !important;
}

.project-item img,
.project-item video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.5s ease;
}

.project-item:hover img,
.project-item:hover video {
    transform: scale(1.05);
}

.project-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    padding: 2rem 1rem 1rem;
    background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
    color: #fff;
    opacity: 0;
    transition: opacity 0.3s ease;
    display: flex;
    align-items: flex-end;
}

.project-item:hover .project-overlay {
    opacity: 1;
}

.project-overlay span {
    font-weight: 600;
    text-transform: uppercase;
    font-size: 0.9rem;
    letter-spacing: 1px;
}
`;
    // Update the hero background using one of the Amg files
    // Find .hero::after and modify the background URL
    cssContent = cssContent.replace(
        "background: url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80') center/cover;",
        "background: url('AMG STUDIO WEB-visuales/IMAGENES-VIDEOS PARA LA GALERIA/Amg/1702B7E5-93B6-4E74-8F36-3A58B6C5F9E5.jpg') center/cover;"
    );

    fs.writeFileSync(cssFile, cssContent);
    console.log('CSS updated successfully!');
}
