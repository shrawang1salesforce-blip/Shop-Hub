const fs = require('fs');
const path = require('path');

const dir = './';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

const badSearch = String.fromCharCode(0xf0, 0x178, 0x201d, 0x8d);
const badCart = String.fromCharCode(0xf0, 0x178, 0x203a, 0x2019);

files.forEach(file => {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;

    content = content.split(badSearch).join('🔍');
    content = content.split(badCart).join('🛒');
    content = content.replace(/â‚¹/g, '₹');
    content = content.replace(/Ã¢â€šÂ¹/g, '₹');
    content = content.replace(/Ã¢â€ Â/g, '←');
    content = content.replace(/Ã¢â‚¬Â¢/g, '•');
    content = content.replace(/â† /g, '←');

    if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Fixed ${file}`);
    }
});
