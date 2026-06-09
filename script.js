// Sample Product Database
const products = [
    { id: 1, name: "iPhone 11 - UK Used", brand: "Apple", category: "used", price: "₦240,000", condition: "used", specs: ["128GB", "Black", "Face ID"], image: "iphone 11.jpg" },
    { id: 2, name: "iPhone 12 - UK Used", brand: "Apple", category: "used", price: "₦307,000", condition: "used", specs: ["64GB", "Blue", "Face ID"], image: "iphone 12.jpg" },
    { id: 3, name: "iPhone 13 - UK Used", brand: "Apple", category: "used", price: "₦395,000", condition: "used", specs: ["128GB", "Starlight", "Face ID"], image: "iphone 13.jpg" },
    { id: 4, name: "iPhone XR - UK Used", brand: "Apple", category: "used", price: "₦215,000", condition: "used", specs: ["128GB", "Yellow", "Face ID"], image: "iphone xr.jpg" },
    { id: 5, name: "iPhone XR - UK Used", brand: "Apple", category: "used", price: "₦215,000", condition: "used", specs: ["128GB", "White", "Face ID"], image: "iphone xr.jpg" },
    { id: 6, name: "iPhone XR - UK Used", brand: "Apple", category: "used", price: "₦196,000", condition: "used", specs: ["64GB", "Black", "Face ID"], image: "iphone xr.jpg" },
    { id: 7, name: "iPhone XR - UK Used", brand: "Apple", category: "used", price: "₦196,000", condition: "used", specs: ["64GB", "(PRODUCT)RED", "Face ID"], image: "iphone xr.jpg" },
    { id: 8, name: "Samsung Galaxy S9 - UK Used", brand: "Samsung", category: "used", price: "₦165,000", condition: "used", specs: ["64GB", "Midnight Black", "Infinity Display"], image: "samsung s9.jpg" },
    { id: 9, name: "iPhone 12 Pro - UK Used", brand: "Apple", category: "used", price: "₦375,000", condition: "used", specs: ["128GB", "Pacific Blue", "Face ID"], image: "iphone 12 pro.jpg" },
    { id: 10, name: "iPhone 12 Pro Max - UK Used", brand: "Apple", category: "used", price: "₦375,000", condition: "used", specs: ["128GB", "Graphite", "Face ID"], image: "iphone 12 pro max.jpg" },
    { id: 11, name: "iPhone 13 Pro - UK Used", brand: "Apple", category: "used", price: "₦500,000", condition: "used", specs: ["128GB", "Sierra Blue", "Face ID"], image: "iphone 13 pro.jpg" },
    { id: 12, name: "iPhone 14 Pro - UK Used", brand: "Apple", category: "used", price: "₦685,000", condition: "used", specs: ["128GB", "Deep Purple", "Non LLA P+E"], image: "iphone 14 pro.jpg" },
    { id: 13, name: "iPhone 16 - Brand New", brand: "Apple", category: "new", price: "₦920,000", condition: "new", specs: ["128GB", "Ultramarine", "P+E"], image: "iphone 16.jpg" },
    { id: 14, name: "iPhone 16 Pro - Brand New", brand: "Apple", category: "new", price: "₦920,000", condition: "new", specs: ["128GB", "Desert Titanium", "P+E"], image: "iphone 16 pro.jpg" },
    { id: 15, name: "iPhone 16 (Pink/White) - Brand New", brand: "Apple", category: "new", price: "₦920,000", condition: "new", specs: ["128GB", "Pink/White", "P+E"], image: "iphone 16 pink and white.jpg" },
    { id: 16, name: "iPhone 17 (Active) - Brand New", brand: "Apple", category: "new", price: "₦1,340,000", condition: "new", specs: ["128GB", "Titanium", "Active"], image: "iphone 17(new).jpg" },
    { id: 17, name: "iPhone 17 (None Active) - Brand New", brand: "Apple", category: "new", price: "₦1,400,000", condition: "new", specs: ["128GB", "Silver", "None Active"], image: "iphone 17(new).jpg" },
    { id: 18, name: "iPhone 17 Air - Brand New", brand: "Apple", category: "new", price: "₦1,600,000", condition: "new", specs: ["256GB", "Graphite", "Face ID"], image: "iphone 17 air (new).jpg" },
    { id: 19, name: "Samsung Galaxy S22 Plus", brand: "Samsung", category: "used", price: "₦580,000", condition: "used", specs: ["256GB", "Phantom Black", "Snapdragon"], image: "samsung s22 plus.jpg" }
];

// ==========================================================================
// Shopping Cart Logic & UI Functions
// ==========================================================================
let cart = [];
try {
    const savedCart = localStorage.getItem('seyi_cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
} catch (e) {
    console.error("Failed to load cart", e);
}

function saveCart() {
    localStorage.setItem('seyi_cart', JSON.stringify(cart));
}

function parsePrice(priceStr) {
    return parseInt(priceStr.replace(/[₦,]/g, ''), 10);
}

function formatPrice(number) {
    return '₦' + number.toLocaleString('en-US');
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    showToast(`🛒 ${product.name} added to cart!`);
}

function buyNow(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (chatState.greetTimeout) {
        clearTimeout(chatState.greetTimeout);
        chatState.greetTimeout = null;
    }

    if (!chatState.isOpen) {
        chatState.checkoutPending = true;
        toggleChat();
    }

    chatState.selectedProduct = product;
    chatState.currentFlow = 'awaiting_address';

    const specSummary = product.specs && product.specs.length > 0
        ? product.specs.map(spec => `<br>&nbsp;&nbsp;&bull; ${spec}`).join('')
        : '';

    addMessage(`🛒 <b>Buy Now Summary:</b><br>• <b>${product.name}</b>${specSummary}<br><br><b>Total Amount:</b> ${product.price}`, 'bot');

    if (chatState.userName) {
        addMessage(`Great, ${chatState.userName}! Please enter your delivery address to proceed with WhatsApp checkout:`, 'bot');
    } else {
        addMessage("Before we proceed, what is your name?", 'bot');
        chatState.currentFlow = 'awaiting_single_name';
    }
}

function changeQuantity(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
        showToast("Item removed from cart");
    }

    saveCart();
    updateCartUI();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
    showToast("Item removed from cart");
}

function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle" style="color: var(--primary);"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideDownFade 0.4s cubic-bezier(0.4, 0, 0.2, 1) reverse';
        setTimeout(() => {
            toast.remove();
        }, 400);
    }, 3000);
}

function updateCartUI() {
    const badge = document.getElementById('cartCount');
    const drawerItems = document.getElementById('cartDrawerItems');
    const totalPriceEl = document.getElementById('cartTotalPrice');

    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (badge) badge.innerText = totalCount;

    if (!drawerItems) return;

    if (cart.length === 0) {
        drawerItems.innerHTML = `
            <div class="cart-empty-message">
                <i class="fas fa-shopping-bag cart-empty-icon"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        if (totalPriceEl) totalPriceEl.innerText = '₦0';
        return;
    }

    drawerItems.innerHTML = '';
    let totalSum = 0;

    cart.forEach(item => {
        const itemSum = parsePrice(item.price) * item.quantity;
        totalSum += itemSum;

        const cartItemDiv = document.createElement('div');
        cartItemDiv.className = 'cart-item';
        cartItemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${item.price}</div>
                <div class="cart-item-qty-control">
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span class="cart-item-qty">${item.quantity}</span>
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="remove-item-btn" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;
        drawerItems.appendChild(cartItemDiv);
    });

    if (totalPriceEl) totalPriceEl.innerText = formatPrice(totalSum);
}

function checkoutCart() {
    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }

    // Close Cart drawer
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (drawer) drawer.classList.remove('active');
    if (overlay) overlay.classList.remove('active');

    // Clear any pending welcome greeting timeout
    if (chatState.greetTimeout) {
        clearTimeout(chatState.greetTimeout);
        chatState.greetTimeout = null;
    }

    // Open Chat window if closed
    if (!chatState.isOpen) {
        chatState.checkoutPending = true;
        toggleChat();
    }

    // Reset flow and selected items
    chatState.selectedProduct = null;
    chatState.currentFlow = 'awaiting_cart_address';

    // Build Cart list message with specs
    const cartSummary = cart.map(item => {
        const specSummary = item.specs && item.specs.length > 0
            ? item.specs.map(spec => `<br>&nbsp;&nbsp;&bull; ${spec}`).join('')
            : '';
        return `• <b>${item.name}</b> (${item.quantity}x)${specSummary}`;
    }).join('<br>');
    
    const total = cart.reduce((sum, item) => sum + (parsePrice(item.price) * item.quantity), 0);

    addMessage(`🛒 <b>Checkout Order Summary:</b><br>${cartSummary}<br><br><b>Total Amount:</b> ${formatPrice(total)}`, 'bot');

    if (chatState.userName) {
        addMessage(`Great, ${chatState.userName}! Please enter your delivery address to proceed with WhatsApp checkout:`, 'bot');
    } else {
        addMessage("Before we proceed, what is your name?", 'bot');
        chatState.currentFlow = 'awaiting_cart_name';
    }
}

function processCartOrder(address) {
    const total = cart.reduce((sum, item) => sum + (parsePrice(item.price) * item.quantity), 0);
    const cartSummary = cart.map(item => {
        const specSummary = item.specs && item.specs.length > 0
            ? item.specs.map(spec => `\n  - ${spec}`).join('')
            : '';
        return `${item.name} (${item.quantity}x) - ${item.price}${specSummary}`;
    }).join('\n');
    
    const alertMsg = `Cart Order Alert: ${chatState.userName} wants to buy:\n${cartSummary}\nTotal: ${formatPrice(total)}\nDelivery Address: ${address}`;

    // Send Telegram alert
    sendTelegramAlert(alertMsg);

    // Direct to WhatsApp
    const waText = `Hello, I'm ${chatState.userName}. I want to buy:\n${cartSummary}\n\nTotal: ${formatPrice(total)}\nDelivery: ${address}`;
    const _p = atob('MjM0OTExNzIwMzU1NQ==');
    const waUrl = `https://wa.me/${_p}?text=${encodeURIComponent(waText)}`;

    addMessage(`Great! I've prepared your order. Click the button below to finalize your purchase on WhatsApp.`, 'bot');
    clearOptions();
    addOption('Complete on WhatsApp', () => {
        window.open(waUrl, '_blank');
        // Clear cart after checkout
        cart = [];
        saveCart();
        updateCartUI();
    });
    addOption('Start Over / Back to Menu', showMainMenu);
}

// Render Products
function renderProducts(filteredProducts, category) {
    const grid = document.getElementById('productGrid');
    const heading = document.getElementById('sectionHeading');

    // Update Heading
    if (category === 'all') {
        heading.innerText = 'Latest Phones';
    } else {
        heading.innerText = category.charAt(0).toUpperCase() + category.slice(1);
    }

    grid.innerHTML = '';

    filteredProducts.forEach((product) => {
        const card = document.createElement('div');
        card.className = 'product-card';

        card.innerHTML = `
            <div class="image-container">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <button class="hover-btn" onclick="addToCart(${product.id})">Add to cart</button>
            </div>
            <div class="product-info">
                <div class="brand">${product.brand}</div>
                <div class="product-name">${product.name}</div>
                <div class="specs">
                    ${product.specs.map(spec => `<span class="spec-tag">${spec}</span>`).join('')}
                </div>
                <div class="price-section">
                    <div class="price">${product.price}</div>
                    <div class="condition">${product.condition === 'new' ? 'New' : 'Used'}</div>
                </div>
                <div class="buy-btn-container">
                    <button class="buy-button" onclick="buyNow(${product.id})">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                            <path d="M9 2a1 1 0 0 0-.894.553L7.382 4H4a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3.382l-.724-1.447A1 1 0 0 0 15 2H9zM4 8v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8H4z"/>
                        </svg>
                        Buy Now
                    </button>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });
}


// Filter Logic
function filterProducts(category) {
    if (category === 'all') return products;
    return products.filter(p => p.category === category || p.brand.toLowerCase() === category.toLowerCase());
}

// Hero Slideshow Logic
const heroImages = [
    'evgeny-opanasenko-H8-mb0OBx6s-unsplash.jpg',
    'https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=2070&auto=format&fit=crop'
];

let currentHeroIndex = 0;

function changeHeroBackground() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    currentHeroIndex = (currentHeroIndex + 1) % heroImages.length;
    const nextImg = `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('${heroImages[currentHeroIndex]}')`;

    // 1. Prepare the top layer with the next image
    hero.style.setProperty('--bg-top', nextImg);
    
    // 2. Start the slow fade in
    hero.style.setProperty('--bg-opacity', '1');

    // 3. After the transition (2.5s), swap them and reset
    setTimeout(() => {
        hero.style.backgroundImage = nextImg;
        hero.style.setProperty('--bg-opacity', '0');
    }, 2500);
}

// Chatbot State Manager
const chatState = {
    isOpen: false,
    userName: '',
    currentFlow: 'start',
    selectedProduct: null,
    swapData: { current: '', desired: '' },
    greetTimeout: null,
    checkoutPending: false
};

const chatMessages = document.getElementById('chatMessages');
const chatOptions = document.getElementById('chatOptions');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const chatWindow = document.getElementById('chatWindow');
const chatToggle = document.getElementById('chatToggle');
const closeChat = document.getElementById('closeChat');

// Chatbot Logic
function toggleChat() {
    chatState.isOpen = !chatState.isOpen;
    chatWindow.classList.toggle('active', chatState.isOpen);
    chatToggle.classList.toggle('active', chatState.isOpen);

    if (chatState.isOpen && chatMessages.children.length === 0) {
        startChat();
    }
}

function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    msgDiv.innerHTML = text;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function clearOptions() {
    chatOptions.innerHTML = '';
}

function addOption(text, callback) {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.innerText = text;
    btn.onclick = callback;
    chatOptions.appendChild(btn);
}

function startChat() {
    const savedName = localStorage.getItem('seyi_user_name');

    if (savedName) {
        chatState.userName = savedName;
        // Update header status for personalization
        const status = document.getElementById('chatStatus');
        if (status) status.innerHTML = `<span style="color: #4ade80;">●</span> Chatting with ${savedName}`;

        if (chatState.checkoutPending) {
            chatState.checkoutPending = false;
            return;
        }

        addMessage(`Welcome back, ${savedName}! 👋 How can I help you today?`, 'bot');
        showMainMenu();
    } else {
        if (chatState.checkoutPending) {
            chatState.checkoutPending = false;
            addMessage("Hello! 👋 Welcome to Seyi Gadget. I'm your virtual assistant.", 'bot');
            return;
        }

        addMessage("Hello! 👋 Welcome to Seyi Gadget. I'm your virtual assistant.", 'bot');
        chatState.greetTimeout = setTimeout(() => {
            addMessage("What is your name?", 'bot');
            chatState.currentFlow = 'awaiting_name';
        }, 1000);
    }
}

function handleChatInput(input) {
    if (!input.trim()) return;
    addMessage(input, 'user');
    userInput.value = '';

    if (chatState.currentFlow === 'awaiting_name') {
        chatState.userName = input;
        localStorage.setItem('seyi_user_name', input); // Remember this user!

        // Update header status for personalization
        const status = document.getElementById('chatStatus');
        if (status) status.innerHTML = `<span style="color: #4ade80;">●</span> Chatting with ${input}`;

        addMessage(`Nice to meet you, ${chatState.userName}! How can I help you today?`, 'bot');
        showMainMenu();
    } else if (chatState.currentFlow === 'awaiting_cart_name') {
        chatState.userName = input;
        localStorage.setItem('seyi_user_name', input); // Remember this user!

        // Update header status for personalization
        const status = document.getElementById('chatStatus');
        if (status) status.innerHTML = `<span style="color: #4ade80;">●</span> Chatting with ${input}`;

        addMessage(`Nice to meet you, ${chatState.userName}! Now, please enter your delivery address to proceed with checkout:`, 'bot');
        chatState.currentFlow = 'awaiting_cart_address';
    } else if (chatState.currentFlow === 'awaiting_single_name') {
        chatState.userName = input;
        localStorage.setItem('seyi_user_name', input);

        const status = document.getElementById('chatStatus');
        if (status) status.innerHTML = `<span style="color: #4ade80;">●</span> Chatting with ${input}`;

        addMessage(`Nice to meet you, ${chatState.userName}! Now, please enter your delivery address to proceed with checkout:`, 'bot');
        chatState.currentFlow = 'awaiting_address';
    } else if (chatState.currentFlow === 'awaiting_swap_current') {
        chatState.swapData.current = input;
        addMessage("Which phone would you like to swap it for?", 'bot');
        chatState.currentFlow = 'awaiting_swap_desired';
    } else if (chatState.currentFlow === 'awaiting_swap_desired') {
        chatState.swapData.desired = input;
        const msg = `Swap Lead: ${chatState.userName} wants to swap ${chatState.swapData.current} for ${chatState.swapData.desired}`;
        sendTelegramAlert(msg);

        // WhatsApp link preparation
        const _p = atob('MjM0OTExNzIwMzU1NQ==');
        const waUrl = `https://wa.me/${_p}?text=${encodeURIComponent(msg)}`;

        addMessage("Thank you! I've sent your request to our team via Telegram alert. For a faster response, you can also chat with us directly on WhatsApp.", 'bot');
        clearOptions();
        addOption('Continue on WhatsApp', () => window.open(waUrl, '_blank'));
        addOption('Back to Main Menu', showMainMenu);
    } else if (chatState.currentFlow === 'awaiting_enquiry') {
        const msg = `Enquiry from ${chatState.userName}: ${input}`;
        sendTelegramAlert(msg);

        // WhatsApp link preparation
        const _p = atob('MjM0OTExNzIwMzU1NQ==');
        const waUrl = `https://wa.me/${_p}?text=${encodeURIComponent(msg)}`;

        addMessage("Thank you for your message! Our team has been notified. You can also message us directly on WhatsApp for an immediate response.", 'bot');
        clearOptions();
        addOption('Chat on WhatsApp', () => window.open(waUrl, '_blank'));
        addOption('Back to Main Menu', showMainMenu);
    } else if (chatState.currentFlow === 'awaiting_address') {
        processOrder(input);
    } else if (chatState.currentFlow === 'awaiting_cart_address') {
        processCartOrder(input);
    }
}

function showMainMenu() {
    chatState.currentFlow = 'main_menu';
    clearOptions();
    addOption('Buy New Phone', () => showProductList('new'));
    addOption('Buy Used Phone', () => showProductList('used'));
    addOption('Swap Phone', () => startSwapFlow());
    addOption('Make an Enquiry', () => startEnquiryFlow());
}

function selectProductFromChat(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    addToCart(product.id);
    addMessage(`🛒 Added <b>${product.name}</b> to your cart! You can view it in your cart drawer or proceed to checkout.`, 'bot');
    clearOptions();
    addOption('Checkout Now 🛍️', () => checkoutCart());
    addOption('Add More Phones', () => showMainMenu());
    addOption('Back to Main Menu', showMainMenu);
}

function showProductList(category) {
    addMessage(`Here are some of our ${category} phones:`, 'bot');
    const filtered = products.filter(p => p.category === category);
    clearOptions();

    // Scroll to section and trigger category filter without closing chat
    const shopSection = document.getElementById('shop');
    if (shopSection) {
        shopSection.scrollIntoView({ behavior: 'smooth' });
    }
    const categoryBtn = document.querySelector(`.category-btn[data-category="${category}"]`);
    if (categoryBtn) {
        categoryBtn.click();
    }

    filtered.forEach(product => {
        const specSummary = product.specs && product.specs.length >= 2 
            ? ` (${product.specs[0]} | ${product.specs[1]})` 
            : '';
        const displayName = `${product.name}${specSummary}`;

        const specsHtml = product.specs && product.specs.length > 0
            ? `<div class="chat-product-specs">${product.specs.map(spec => `<span class="chat-spec-tag">${spec}</span>`).join('')}</div>`
            : '';

        const productCard = `
            <div class="chat-product-card" onclick="selectProductFromChat(${product.id})" title="Click to buy ${product.name}">
                <img src="${product.image}" alt="${product.name}">
                <h5>${product.name}</h5>
                ${specsHtml}
                <div class="chat-card-footer">
                    <span class="chat-price">${product.price}</span>
                </div>
            </div>
        `;
        addMessage(productCard, 'bot');
        addOption(displayName, () => selectProductFromChat(product.id));
    });
    addOption('Back to Main Menu', showMainMenu);
}

function startSwapFlow() {
    addMessage("Sure! What phone are you currently using?", 'bot');
    chatState.currentFlow = 'awaiting_swap_current';
    clearOptions();
}

function startEnquiryFlow() {
    addMessage("Please type your suggestion or enquiry below:", 'bot');
    chatState.currentFlow = 'awaiting_enquiry';
    clearOptions();
}

function processOrder(address) {
    const p = chatState.selectedProduct;
    const specSummary = p.specs && p.specs.length > 0
        ? p.specs.map(spec => `\n  - ${spec}`).join('')
        : '';
    const alertMsg = `Order Alert: ${chatState.userName} wants to buy ${p.name}${specSummary} (${p.price}). Delivery Address: ${address}`;

    // Still keep the Telegram alert
    sendTelegramAlert(alertMsg);

    // Direct to WhatsApp
    const waText = `Hello, I'm ${chatState.userName}. I want to buy: ${p.name}${specSummary}\nPrice: ${p.price}\nDelivery: ${address}`;
    const _p = atob('MjM0OTExNzIwMzU1NQ==');
    const waUrl = `https://wa.me/${_p}?text=${encodeURIComponent(waText)}`;

    addMessage(`Great! I've notified our team about your order. Click the button below to finalize your purchase on WhatsApp.`, 'bot');
    clearOptions();
    addOption('Complete on WhatsApp', () => window.open(waUrl, '_blank'));
    addOption('Start Over', showMainMenu);
}

function sendTelegramAlert(message) {
    // We now call our secure Netlify function instead of the public Telegram API
    // This keeps your BOT_TOKEN and CHAT_ID hidden from the public
    fetch('/.netlify/functions/send-telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message })
    })
    .then(response => {
        if (response.ok) {
            console.log('Secure Notification Sent Successfully');
        } else {
            console.error('Failed to send secure notification');
        }
    })
    .catch(error => console.error('Error sending secure notification:', error));
}


// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Category filtering logic
    const categoryButtons = document.querySelectorAll('.category-btn');
    categoryButtons.forEach(button => {
        button.addEventListener('click', () => {
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const category = button.getAttribute('data-category');
            renderProducts(filterProducts(category), category);
        });
    });

    renderProducts(products, 'all');
    setInterval(changeHeroBackground, 10000);

    // Chat Listeners
    chatToggle.onclick = toggleChat;
    closeChat.onclick = toggleChat;
    sendBtn.onclick = () => handleChatInput(userInput.value);
    userInput.onkeypress = (e) => { if (e.key === 'Enter') handleChatInput(userInput.value); };

    // Cart DOM Event Listeners
    const cartTrigger = document.getElementById('cartTrigger');
    const closeCartDrawer = document.getElementById('closeCartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    const clearCartBtn = document.getElementById('clearCartBtn');
    const checkoutBtn = document.getElementById('checkoutBtn');

    if (cartTrigger) {
        cartTrigger.onclick = () => {
            document.getElementById('cartDrawer').classList.add('active');
            if (cartOverlay) cartOverlay.classList.add('active');
        };
    }
    if (closeCartDrawer) {
        closeCartDrawer.onclick = () => {
            document.getElementById('cartDrawer').classList.remove('active');
            if (cartOverlay) cartOverlay.classList.remove('active');
        };
    }
    if (cartOverlay) {
        cartOverlay.onclick = () => {
            document.getElementById('cartDrawer').classList.remove('active');
            cartOverlay.classList.remove('active');
        };
    }
    if (clearCartBtn) {
        clearCartBtn.onclick = () => {
            cart = [];
            saveCart();
            updateCartUI();
            showToast("Cart cleared");
        };
    }
    if (checkoutBtn) {
        checkoutBtn.onclick = () => {
            checkoutCart();
        };
    }



    // Initialize cart UI on load
    updateCartUI();

    // Auto-open after 60 seconds
    setTimeout(() => {
        if (!chatState.isOpen) toggleChat();
    }, 60000);
});

// Handle Buy (Main Grid alias for backwards compatibility)
function handleBuy(productId) {
    buyNow(productId);
}
