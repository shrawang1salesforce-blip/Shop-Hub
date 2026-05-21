const fs = require('fs');
const path = require('path');

const dir = './';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

const targetPattern = "localStorage.setItem('myShopCart', JSON.stringify(cart));\n                updateCartDisplay();";
const altPattern = "localStorage.setItem('myShopCart', JSON.stringify(cart));\r\n                updateCartDisplay();";
const targetPattern3 = "localStorage.setItem('myShopCart', JSON.stringify(cart));\n            updateCartDisplay();";
const altPattern4 = "localStorage.setItem('myShopCart', JSON.stringify(cart));\r\n            updateCartDisplay();";

const replacementCode = `localStorage.setItem('myShopCart', JSON.stringify(cart));
                updateCartDisplay();
                
                const _token = localStorage.getItem('token');
                if (_token) {
                    fetch('/api/cart', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': \`Bearer \${_token}\` },
                        body: JSON.stringify({ cart: cart })
                    }).catch(e => console.error("Sync error", e));
                }`;

const replacementCodeAlt = `localStorage.setItem('myShopCart', JSON.stringify(cart));
            updateCartDisplay();
            
            const _token = localStorage.getItem('token');
            if (_token) {
                fetch('/api/cart', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': \`Bearer \${_token}\` },
                    body: JSON.stringify({ cart: cart })
                }).catch(e => console.error("Sync error", e));
            }`;

files.forEach(file => {
    // skip login, signup, cart, index, home
    if (['login.html', 'signup.html', 'cart.html', 'index.html', 'home.html'].includes(file)) return;
    
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;

    content = content.replace(targetPattern, replacementCode);
    content = content.replace(altPattern, replacementCode);
    content = content.replace(targetPattern3, replacementCodeAlt);
    content = content.replace(altPattern4, replacementCodeAlt);

    if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${file}`);
    }
});
