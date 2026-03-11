const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'AMG STUDIO WEB-visuales');
const htmlFile = path.join(__dirname, 'index.html');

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

        // Ensure iOS formats or weird mov videos play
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

let htmlContent = fs.readFileSync(htmlFile, 'utf8');

// Replace the portfolio grid items with galleryHtml
const regex = /<div class="portfolio-grid">[\s\S]*?<\/div>[\s]*<div class="portfolio-footer reveal-up">/;

htmlContent = htmlContent.replace(
    regex,
    '<div class="portfolio-grid">' + galleryHtml + '\n                </div>\n                <div class="portfolio-footer reveal-up">'
);

fs.writeFileSync(htmlFile, htmlContent);
console.log('Fixed gallery injection successfully!');
