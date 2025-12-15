// Configuración de Stripe
// IMPORTANTE: Reemplaza 'pk_test_...' con tu clave pública de Stripe
let stripe = null;
let elements = null;

// Inicializar Stripe solo si está disponible
try {
    if (typeof Stripe !== 'undefined') {
        const stripeKey = 'pk_test_TU_CLAVE_PUBLICA_AQUI';
        // Solo inicializar si la clave no es el placeholder
        if (stripeKey && !stripeKey.includes('TU_CLAVE')) {
            stripe = Stripe(stripeKey);
            elements = stripe.elements();
        }
    }
} catch (error) {
    console.warn('Stripe no está configurado correctamente:', error);
}

// Estado de la aplicación
let productos = [];
let carrito = [];

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
    cargarCarrito();
    inicializarProductoInicial();
    renderizarProductos();
    renderizarCarrito();
    
    // Event listeners
    document.getElementById('cart-link').addEventListener('click', abrirCarrito);
    document.getElementById('checkout-btn').addEventListener('click', abrirPago);
    document.getElementById('payment-form').addEventListener('submit', procesarPago);
    
    // Cerrar modales
    document.querySelector('.close').addEventListener('click', cerrarCarrito);
    document.querySelector('.close-payment').addEventListener('click', cerrarPago);
    
    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (e) => {
        const cartModal = document.getElementById('cart-modal');
        const paymentModal = document.getElementById('payment-modal');
        if (e.target === cartModal) cerrarCarrito();
        if (e.target === paymentModal) cerrarPago();
    });
});

// Inicializar producto inicial si no existe
function inicializarProductoInicial() {
    const productosGuardados = localStorage.getItem('productos');
    if (!productosGuardados || JSON.parse(productosGuardados).length === 0) {
        // Imagen de la camiseta - debe estar en la carpeta raíz del proyecto
        const imagenReal = 'camiseta-mexicana.jpg';
        
        const productoInicial = {
            id: Date.now(),
            nombre: 'Camiseta de Jugador Manga Corta',
            precio: 750,
            descripcion: 'Camiseta oficial de la Selección Mexicana con diseño inspirado en el calendario azteca. Manga corta, tallas disponibles desde XS hasta XXXL para caballero y XS hasta XL para dama.',
            imagen: imagenReal
        };
        productos = [productoInicial];
        guardarProductos();
    }
}

// Crear SVG mejorado de la camiseta (placeholder)
function crearImagenCamisetaSVG() {
    const svg = `<svg width="400" height="500" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="500" fill="#006847"/>
        <circle cx="200" cy="200" r="80" fill="none" stroke="#004d33" stroke-width="2" opacity="0.6"/>
        <circle cx="200" cy="200" r="50" fill="none" stroke="#004d33" stroke-width="1.5" opacity="0.5"/>
        <rect x="100" y="150" width="200" height="100" fill="none" stroke="#004d33" stroke-width="2" opacity="0.4"/>
        <line x1="50" y1="80" x2="150" y2="80" stroke="white" stroke-width="8"/>
        <line x1="50" y1="95" x2="150" y2="95" stroke="white" stroke-width="8"/>
        <line x1="50" y1="110" x2="150" y2="110" stroke="white" stroke-width="8"/>
        <line x1="250" y1="80" x2="350" y2="80" stroke="white" stroke-width="8"/>
        <line x1="250" y1="95" x2="350" y2="95" stroke="white" stroke-width="8"/>
        <line x1="250" y1="110" x2="350" y2="110" stroke="white" stroke-width="8"/>
        <path d="M 180 50 L 200 80 L 220 50 Z" fill="white" stroke="#ce1126" stroke-width="2"/>
        <rect x="20" y="80" width="80" height="120" fill="#006847" stroke="white" stroke-width="3"/>
        <line x1="25" y1="85" x2="95" y2="85" stroke="#ce1126" stroke-width="2"/>
        <rect x="300" y="80" width="80" height="120" fill="#006847" stroke="white" stroke-width="3"/>
        <line x1="305" y1="85" x2="375" y2="85" stroke="#ce1126" stroke-width="2"/>
        <g transform="translate(120, 120)"><path d="M 0 0 L 15 0 L 10 20 L 0 20 Z" fill="white"/><path d="M 5 0 L 20 0 L 15 20 L 0 20 Z" fill="white" opacity="0.8"/><path d="M 10 0 L 25 0 L 20 20 L 5 20 Z" fill="white" opacity="0.6"/></g>
        <circle cx="280" cy="130" r="25" fill="white" stroke="#ce1126" stroke-width="2"/>
        <text x="280" y="135" font-family="Arial" font-size="8" font-weight="bold" fill="#006847" text-anchor="middle">MÉXICO</text>
        <text x="200" y="450" font-family="Arial" font-size="16" font-weight="bold" fill="white" text-anchor="middle">Camiseta Selección Mexicana</text>
        <text x="200" y="470" font-family="Arial" font-size="12" fill="white" text-anchor="middle">Edición Jugador</text>
    </svg>`;
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}

// Cargar productos desde localStorage
function cargarProductos() {
    const productosGuardados = localStorage.getItem('productos');
    if (productosGuardados) {
        productos = JSON.parse(productosGuardados);
    }
}

// Guardar productos en localStorage
function guardarProductos() {
    localStorage.setItem('productos', JSON.stringify(productos));
}

// Cargar carrito desde localStorage
function cargarCarrito() {
    const carritoGuardado = localStorage.getItem('carrito');
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
    }
}

// Guardar carrito en localStorage
function guardarCarrito() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
    actualizarContadorCarrito();
}

// Actualizar contador del carrito
function actualizarContadorCarrito() {
    const total = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    document.getElementById('cart-count').textContent = total;
}

// Renderizar productos
function renderizarProductos() {
    const container = document.getElementById('productos-container');
    container.innerHTML = '';
    
    productos.forEach(producto => {
        const card = document.createElement('div');
        card.className = 'producto-card';
        card.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}" class="producto-imagen">
            <div class="producto-info">
                <h3 class="producto-nombre">${producto.nombre}</h3>
                <p class="producto-descripcion">${producto.descripcion || ''}</p>
                <div class="producto-precio">
                    <div class="precio-tag">
                        <div class="precio-monto">MXN $${producto.precio.toFixed(0)}</div>
                        <div class="precio-envio">ENVIO A DOMICILIO NO INCLUIDO</div>
                    </div>
                </div>
                <button class="btn btn-primary" onclick="añadirAlCarrito(${producto.id})">
                    ¡CON ESTE SUPER PRECIO ESPECIAL!
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Añadir producto al carrito
function añadirAlCarrito(productoId) {
    const producto = productos.find(p => p.id === productoId);
    if (!producto) return;
    
    const itemExistente = carrito.find(item => item.id === productoId);
    
    if (itemExistente) {
        itemExistente.cantidad++;
    } else {
        carrito.push({
            ...producto,
            cantidad: 1
        });
    }
    
    guardarCarrito();
    renderizarCarrito();
    
    // Mostrar notificación
    mostrarNotificacion(`${producto.nombre} añadido al carrito`);
}

// Renderizar carrito
function renderizarCarrito() {
    const container = document.getElementById('cart-items');
    const totalElement = document.getElementById('cart-total');
    
    if (carrito.length === 0) {
        container.innerHTML = '<p>Tu carrito está vacío</p>';
        totalElement.textContent = '$0.00 MXN';
        document.getElementById('checkout-btn').disabled = true;
        return;
    }
    
    document.getElementById('checkout-btn').disabled = false;
    
    container.innerHTML = '';
    let total = 0;
    
    carrito.forEach(item => {
        const itemTotal = item.precio * item.cantidad;
        total += itemTotal;
        
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <img src="${item.imagen}" alt="${item.nombre}" class="cart-item-image">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.nombre}</div>
                <div class="cart-item-price">$${item.precio.toFixed(2)} MXN</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="cambiarCantidad(${item.id}, -1)">-</button>
                    <span>${item.cantidad}</span>
                    <button class="quantity-btn" onclick="cambiarCantidad(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="eliminarDelCarrito(${item.id})">Eliminar</button>
        `;
        container.appendChild(itemElement);
    });
    
    totalElement.textContent = `$${total.toFixed(2)} MXN`;
}

// Cambiar cantidad de un item
function cambiarCantidad(productoId, cambio) {
    const item = carrito.find(item => item.id === productoId);
    if (!item) return;
    
    item.cantidad += cambio;
    
    if (item.cantidad <= 0) {
        eliminarDelCarrito(productoId);
    } else {
        guardarCarrito();
        renderizarCarrito();
    }
}

// Eliminar del carrito
function eliminarDelCarrito(productoId) {
    carrito = carrito.filter(item => item.id !== productoId);
    guardarCarrito();
    renderizarCarrito();
    mostrarNotificacion('Producto eliminado del carrito');
}

// Abrir modal del carrito
function abrirCarrito(e) {
    e.preventDefault();
    document.getElementById('cart-modal').classList.add('show');
    renderizarCarrito();
}

// Cerrar modal del carrito
function cerrarCarrito() {
    document.getElementById('cart-modal').classList.remove('show');
}

// Abrir modal de pago
function abrirPago() {
    if (carrito.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }
    
    if (!stripe || !elements) {
        alert('Stripe no está configurado. Por favor configura tu clave pública de Stripe en app.js para procesar pagos.');
        return;
    }
    
    cerrarCarrito();
    
    // Calcular total
    const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    document.getElementById('payment-amount').textContent = `$${total.toFixed(2)} MXN`;
    
    // Inicializar Stripe Elements si no está inicializado
    if (!window.cardElement) {
        const cardElement = elements.create('card', {
            style: {
                base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                        color: '#aab7c4',
                    },
                },
                invalid: {
                    color: '#9e2146',
                },
            },
        });
        
        cardElement.mount('#card-element');
        window.cardElement = cardElement;
        
        cardElement.on('change', ({error}) => {
            const displayError = document.getElementById('card-errors');
            if (error) {
                displayError.textContent = error.message;
            } else {
                displayError.textContent = '';
            }
        });
    }
    
    document.getElementById('payment-modal').classList.add('show');
}

// Cerrar modal de pago
function cerrarPago() {
    document.getElementById('payment-modal').classList.remove('show');
}

// Procesar pago
async function procesarPago(e) {
    e.preventDefault();
    
    const submitButton = document.getElementById('submit-payment');
    submitButton.disabled = true;
    submitButton.textContent = 'Procesando...';
    
    const nombre = document.getElementById('customer-name').value;
    const email = document.getElementById('customer-email').value;
    const direccion = document.getElementById('customer-address').value;
    
    // Validar que Stripe esté configurado
    if (!stripe) {
        alert('Por favor configura tu clave pública de Stripe en app.js para procesar pagos.');
        submitButton.disabled = false;
        submitButton.innerHTML = `Pagar <span id="payment-amount">$${calcularTotal().toFixed(2)} MXN</span>`;
        return;
    }
    
    // Calcular total
    const total = calcularTotal();
    
    try {
        // Crear PaymentIntent en el servidor
        const response = await fetch('/api/create-payment-intent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                amount: Math.round(total * 100), // Convertir a centavos
                currency: 'mxn',
                productos: carrito,
                customer: {
                    name: nombre,
                    email: email,
                    address: direccion
                }
            }),
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || 'Error al crear el pago. Asegúrate de que el servidor esté corriendo.');
        }
        
        const { clientSecret } = await response.json();
        
        if (!clientSecret) {
            throw new Error('No se recibió el clientSecret del servidor');
        }
        
        // Confirmar el pago con Stripe
        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: window.cardElement,
                billing_details: {
                    name: nombre,
                    email: email,
                    address: {
                        line1: direccion
                    }
                },
            },
        });
        
        if (error) {
            throw error;
        }
        
        if (paymentIntent.status === 'succeeded') {
            // Pago exitoso
            mostrarNotificacion('¡Pago exitoso! Gracias por tu compra.');
            carrito = [];
            guardarCarrito();
            renderizarCarrito();
            cerrarPago();
            document.getElementById('payment-form').reset();
        }
        
    } catch (error) {
        console.error('Error:', error);
        let mensajeError = 'Error al procesar el pago. ';
        
        if (error.message.includes('fetch')) {
            mensajeError += 'Asegúrate de que el servidor esté corriendo (npm start)';
        } else {
            mensajeError += error.message;
        }
        
        alert(mensajeError);
    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = `Pagar <span id="payment-amount">$${total.toFixed(2)} MXN</span>`;
    }
}

// Función auxiliar para calcular total
function calcularTotal() {
    return carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
}

// Mostrar notificación
function mostrarNotificacion(mensaje) {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #006847;
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideIn 0.3s;
    `;
    notificacion.textContent = mensaje;
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.style.animation = 'slideOut 0.3s';
        setTimeout(() => {
            document.body.removeChild(notificacion);
        }, 300);
    }, 3000);
}

// Añadir estilos de animación para notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

