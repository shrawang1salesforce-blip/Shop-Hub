// auth_guard.js
(function() {
    // Check if the user is authenticated
    const token = localStorage.getItem('token');
    const path = window.location.pathname;
    const page = path.substring(path.lastIndexOf('/') + 1);

    // If the user tries to view cart.html without being logged in, redirect them to login.html
    if (page === 'cart.html' && !token) {
        alert('Please login or signup to view and manage your cart.');
        window.location.href = 'login.html';
        return;
    }

    // Intercept clicks on "Add to Cart" or similar buttons
    document.addEventListener('click', function(e) {
        let target = e.target;
        
        // Traverse up the DOM to see if the clicked element or its parent is a cart button
        while (target && target !== document.body) {
            if (target.classList && (target.classList.contains('add-cart-btn') || target.classList.contains('add-to-cart-btn'))) {
                const currentToken = localStorage.getItem('token');
                if (!currentToken) {
                    // User is not authenticated
                    e.preventDefault();
                    e.stopPropagation();
                    alert('Please login or signup to add items to your cart.');
                    window.location.href = 'login.html';
                    return;
                }
            }
            target = target.parentNode;
        }
    }, true); // capturing phase ensures this runs before page-specific event handlers!
})();
