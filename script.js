// Google Sheets Configuration
const GOOGLE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbzQLzCMT8468q5vr2tySdRM5fpdPeeyYorYUf-gxXayKm3v84seFktIXCrAd_rHoIoTFQ/exec'; // Reemplaza con tu URL real del nuevo despliegue

// DOM Elements
let orderForm, orderModal, successModal, loadingSpinner, orderSummary;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    orderForm = document.getElementById('orderForm');
    orderModal = document.getElementById('orderModal');
    successModal = document.getElementById('successModal');
    loadingSpinner = document.getElementById('loadingSpinner');
    orderSummary = document.getElementById('orderSummary');

    // Form submission handler
    orderForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Show loading spinner
    showLoadingSpinner();
    
    try {
        // Get form data
        const formData = new FormData(orderForm);
        const cantidadField = document.getElementById('cantidad');
        const selectedPrice = parseFloat(cantidadField.dataset.price) || 140.00;
        const selectedQuantity = cantidadField.dataset.quantity || '1';
        
        const orderData = {
            timestamp: new Date().toLocaleString('es-PE'),
            nombre: formData.get('nombre'),
            departamento: formData.get('departamento'),
            provincia: formData.get('provincia'),
            distrito: formData.get('distrito'),
            direccion: formData.get('direccion'),
            telefono: formData.get('telefono'),
            cantidad: selectedQuantity,
            total: selectedPrice.toFixed(2)
        };
        
        // Log para debugging
        console.log('Datos del pedido a enviar:', orderData);
        console.log('URL de Google Sheets:', GOOGLE_SHEETS_URL);
        
        // Validar que todos los campos requeridos estén presentes
        const requiredFields = ['nombre', 'departamento', 'provincia', 'distrito', 'direccion', 'telefono'];
        const missingFields = requiredFields.filter(field => !orderData[field]);
        
        if (missingFields.length > 0) {
            throw new Error(`Campos faltantes: ${missingFields.join(', ')}`);
        }
        
        // Send to Google Sheets
        const response = await sendToGoogleSheets(orderData);
        
        if (response.success) {
            // Hide loading spinner
            hideLoadingSpinner();
            
            // Close order modal
            closeOrderModal();
            
            // Show success modal with order summary
            showOrderSummary(orderData);
            showSuccessModal();
            
            // Reset form
            orderForm.reset();
            
                    // Reset location combos
        resetLocationCombos();
    } else {
        throw new Error(response.message || 'Error al enviar el pedido');
    }
    
} catch (error) {
    console.error('Error:', error);
    hideLoadingSpinner();
    showError('Error al enviar el pedido. Por favor, inténtalo de nuevo.');
}
});

    // Initialize other functions
    setupLocationCombos();
    setupFloatingButton();
    setupStickyHeader();
    setupFormValidation();
    setupPhoneFormatting();
});

// Function to send data to Google Sheets
async function sendToGoogleSheets(data) {
    try {
        // Intentar primero con POST directo
        const response = await fetch(GOOGLE_SHEETS_URL, {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        return result;
        
    } catch (error) {
        console.error('Error sending to Google Sheets:', error);
        
        // Si falla por CORS, intentar con método alternativo
       
    }
}
function testDoGet() {
    const testResult = document.getElementById('testResult');
    if (!testResult) {
        console.error('Elemento testResult no encontrado');
        return;
    }
    
    // Mostrar estado de carga
    testResult.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Probando conexión...';
    testResult.className = 'test-result loading';
    
    // Hacer petición GET a la URL de Google Apps Script
    fetch(GOOGLE_SHEETS_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Respuesta doGet exitosa:', data);
            testResult.innerHTML = `
                <i class="fas fa-check-circle"></i> 
                <strong>✅ Conexión Exitosa!</strong><br>
                Status: ${data.status}<br>
                Mensaje: ${data.message}<br>
                Timestamp: ${data.timestamp}
            `;
            testResult.className = 'test-result success';
        })
        .catch(error => {
            console.error('Error en test doGet:', error);
            testResult.innerHTML = `
                <i class="fas fa-exclamation-triangle"></i> 
                <strong>❌ Error de Conexión</strong><br>
                Error: ${error.message}<br>
                <small>Verifica que la URL esté correcta y el script esté desplegado</small>
            `;
            testResult.className = 'test-result error';
        });
}
// Método alternativo para CORS usando JSONP
async function sendToGoogleSheetsAlternative(data) {
    return new Promise((resolve, reject) => {
        // Crear un ID único para la respuesta
        const callbackName = 'jsonpCallback_' + Date.now();
        
        // Crear script tag
        const script = document.createElement('script');
        
        // Usar método GET con parámetros para evitar CORS
        const params = new URLSearchParams();
        params.append('callback', callbackName);
        params.append('method', 'POST');
        params.append('data', JSON.stringify(data));
        
        script.src = `${GOOGLE_SHEETS_URL}?${params.toString()}`;
        
        // Definir función de callback global
        window[callbackName] = function(result) {
            // Limpiar
            document.head.removeChild(script);
            delete window[callbackName];
            resolve(result);
        };
        
        // Manejar errores
        script.onerror = () => {
            document.head.removeChild(script);
            delete window[callbackName];
            reject(new Error('JSONP request failed'));
        };
        
        // Agregar script al DOM
        document.head.appendChild(script);
        
        // Timeout después de 15 segundos
        setTimeout(() => {
            if (window[callbackName]) {
                document.head.removeChild(script);
                delete window[callbackName];
                reject(new Error('JSONP request timeout'));
            }
        }, 15000);
    });
}

// Function to show order summary in modal
function showOrderSummary(data) {
    const summaryHTML = `
        <div class="summary-item">
            <strong>Producto:</strong> R36S Original
        </div>
        <div class="summary-item">
            <strong>Cliente:</strong> ${data.nombre}
        </div>
        <div class="summary-item">
            <strong>Ubicación:</strong> ${data.departamento}, ${data.provincia}, ${data.distrito}
        </div>
        <div class="summary-item">
            <strong>Contacto:</strong> ${data.telefono}
        </div>
        <div class="summary-item">
            <strong>Oferta:</strong> ${data.cantidad}
        </div>
        <div class="summary-item">
            <strong>Total:</strong> S/ ${data.total}
        </div>
        <div class="summary-item">
            <strong>Fecha:</strong> ${data.timestamp}
        </div>
    `;
    
    orderSummary.innerHTML = summaryHTML;
}

// Function to show success modal
function showSuccessModal() {
    successModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Function to open order modal
function openOrderModal() {
    orderModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Llenar automáticamente el formulario con datos de ejemplo
    fillFormWithExampleData();
}

// Function to close order modal
function closeOrderModal() {
    orderModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Function to close modal
function closeModal() {
    successModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Function to show loading spinner
function showLoadingSpinner() {
    loadingSpinner.style.display = 'flex';
}

// Function to hide loading spinner
function hideLoadingSpinner() {
    loadingSpinner.style.display = 'none';
}

// Function to show error message
function showError(message) {
    alert(message); // Simple alert for now, you can enhance this with a custom modal
}

// Close modals when clicking outside
window.addEventListener('click', function(e) {
    if (e.target === successModal) {
        closeModal();
    }
    if (e.target === orderModal) {
        closeOrderModal();
    }
});

// Close modals with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        if (successModal.style.display === 'block') {
            closeModal();
        }
        if (orderModal.style.display === 'block') {
            closeOrderModal();
        }
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Form validation enhancements
function validateForm() {
    const requiredFields = orderForm.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#e53e3e';
            isValid = false;
        } else {
            field.style.borderColor = '#e2e8f0';
        }
    });
    
    return isValid;
}

// Real-time form validation
function setupFormValidation() {
    if (orderForm) {
        orderForm.querySelectorAll('input, select, textarea').forEach(field => {
            field.addEventListener('blur', function() {
                if (this.hasAttribute('required') && !this.value.trim()) {
                    this.style.borderColor = '#e53e3e';
                } else {
                    this.style.borderColor = '#e2e8f0';
                }
            });
            
            field.addEventListener('input', function() {
                if (this.style.borderColor === 'rgb(229, 62, 62)') {
                    this.style.borderColor = '#e2e8f0';
                }
            });
        });
    }
}

// Phone number formatting
function setupPhoneFormatting() {
    const phoneInput = document.getElementById('telefono');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 0) {
                if (value.length <= 3) {
                    value = value;
                } else if (value.length <= 6) {
                    value = value.slice(0, 3) + ' ' + value.slice(3);
                } else {
                    value = value.slice(0, 3) + ' ' + value.slice(3, 6) + ' ' + value.slice(6, 9);
                }
            }
            e.target.value = value;
        });
    }
}

// Product Gallery Functionality
function changeImage(thumbnail, newSrc) {
    // Update main image
    document.getElementById('mainImage').src = newSrc;
    
    // Update active thumbnail
    document.querySelectorAll('.thumbnail').forEach(thumb => {
        thumb.classList.remove('active');
    });
    thumbnail.classList.add('active');
}

// Function to handle offer selection
function selectOffer(offerIndex) {
    // Remove selected class from all offer cards
    document.querySelectorAll('.offer-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Add selected class to clicked offer card
    event.currentTarget.closest('.offer-card').classList.add('selected');
    
    // Update the cantidad field based on selected offer
    const cantidadField = document.getElementById('cantidad');
    const offerCards = document.querySelectorAll('.offer-card');
    const selectedCard = event.currentTarget.closest('.offer-card');
    const selectedIndex = Array.from(offerCards).indexOf(selectedCard);
    
    const offers = [
        { text: '1 R36S - S/ 140.00', value: '1', price: 140.00 },
        { text: '2 R36S - S/ 240.00', value: '2', price: 240.00 },
        { text: '3 R36S - S/ 315.00', value: '3', price: 315.00 }
    ];
    
    cantidadField.value = offers[selectedIndex].text;
    cantidadField.dataset.quantity = offers[selectedIndex].value;
    cantidadField.dataset.price = offers[selectedIndex].price;
}

// Add click event listeners to offer cards
document.addEventListener('DOMContentLoaded', function() {
    const offerCards = document.querySelectorAll('.offer-card');
    offerCards.forEach(card => {
        card.addEventListener('click', function() {
            selectOffer(Array.from(offerCards).indexOf(this));
        });
    });
    
    // Configurar botón flotante
    setupFloatingButton();
    
    // Configurar header sticky
    setupStickyHeader();
});

// Add some interactive effects
document.addEventListener('DOMContentLoaded', function() {
    // Animate feature cards on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.feature-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
    // Animate testimonial cards
    document.querySelectorAll('.testimonial-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
    // Add hover effect to comparison table
    const comparisonRows = document.querySelectorAll('.comparison-row');
    comparisonRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.backgroundColor = '#f7fafc';
        });
        
        row.addEventListener('mouseleave', function() {
            this.style.backgroundColor = 'transparent';
        });
    });
    
    // Add counter animation for rating
    animateCounter('.rating-text', '4.9/5 (+2,847 Opiniones)', 2000);
});

// Counter animation function
function animateCounter(selector, finalText, duration) {
    const element = document.querySelector(selector);
    if (!element) return;
    
    const startTime = performance.now();
    const startValue = 0;
    const endValue = 2847;
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const currentValue = Math.floor(startValue + (endValue - startValue) * progress);
        element.textContent = `4.9/5 (+${currentValue} Opiniones)`;
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

// Enhanced error handling for network issues
window.addEventListener('online', function() {
    console.log('Connection restored');
});

window.addEventListener('offline', function() {
    console.log('Connection lost');
    showError('No hay conexión a internet. Por favor, verifica tu conexión e inténtalo de nuevo.');
});

// Setup location combos (departamento -> provincia -> distrito)
function setupLocationCombos() {
    const departamentoSelect = document.getElementById('departamento');
    const provinciaSelect = document.getElementById('provincia');
    const distritoSelect = document.getElementById('distrito');
    
    if (!departamentoSelect || !provinciaSelect || !distritoSelect) {
        console.error('Elementos de ubicación no encontrados');
        return;
    }
    
    // Cargar datos de ubicaciones
    if (typeof peruLocations !== 'undefined') {
        // Habilitar provincia cuando se selecciona departamento
        departamentoSelect.addEventListener('change', function() {
            const selectedDept = this.value;
            provinciaSelect.innerHTML = '<option value="">Selecciona una provincia</option>';
            distritoSelect.innerHTML = '<option value="">Primero selecciona una provincia</option>';
            
            if (selectedDept && peruLocations[selectedDept]) {
                provinciaSelect.disabled = false;
                peruLocations[selectedDept].forEach(prov => {
                    const option = document.createElement('option');
                    option.value = prov.nombre;
                    option.textContent = prov.nombre;
                    provinciaSelect.appendChild(option);
                });
            } else {
                provinciaSelect.disabled = true;
                distritoSelect.disabled = true;
            }
        });
        
        // Habilitar distrito cuando se selecciona provincia
        provinciaSelect.addEventListener('change', function() {
            const selectedDept = departamentoSelect.value;
            const selectedProv = this.value;
            distritoSelect.innerHTML = '<option value="">Selecciona un distrito</option>';
            
            if (selectedDept && selectedProv && peruLocations[selectedDept]) {
                const provincia = peruLocations[selectedDept].find(p => p.nombre === selectedProv);
                if (provincia && provincia.distritos) {
                    distritoSelect.disabled = false;
                    provincia.distritos.forEach(dist => {
                        const option = document.createElement('option');
                        option.value = dist;
                        option.textContent = dist;
                        distritoSelect.appendChild(option);
                    });
                }
            } else {
                distritoSelect.disabled = true;
            }
        });
    } else {
        console.warn('peruLocations no está definido, usando opciones estáticas');
    }
}

// Reset location combos
function resetLocationCombos() {
    const provinciaSelect = document.getElementById('provincia');
    const distritoSelect = document.getElementById('distrito');
    
    if (provinciaSelect) {
        provinciaSelect.innerHTML = '<option value="">Primero selecciona un departamento</option>';
        provinciaSelect.disabled = true;
    }
    
    if (distritoSelect) {
        distritoSelect.innerHTML = '<option value="">Primero selecciona una provincia</option>';
        distritoSelect.disabled = true;
    }
}

// Setup floating button
function setupFloatingButton() {
    const floatingBtn = document.getElementById('floatingOrderBtn');
    if (!floatingBtn) {
        console.error('Botón flotante no encontrado');
        return;
    }
    
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const scrollPercentage = (scrollTop / (documentHeight - windowHeight)) * 100;
        
        if (scrollPercentage > 50) { // Aparece después del 50% del scroll
            floatingBtn.style.display = 'block';
            console.log('Botón flotante mostrado - Scroll:', scrollPercentage.toFixed(1) + '%');
        } else {
            floatingBtn.style.display = 'none';
        }
        
        lastScrollTop = scrollTop;
    });
    
    // Ocultar botón cuando se abre el modal
    if (typeof window.openOrderModal === 'function') {
        const originalOpenModal = window.openOrderModal;
        window.openOrderModal = function() {
            floatingBtn.style.display = 'none'; // Ocultar botón cuando se abre el modal
            originalOpenModal();
        };
    }
    
    console.log('Botón flotante configurado correctamente');
}

// Fill form with example data
function fillFormWithExampleData() {
    // Datos de ejemplo realistas para Perú
    const exampleData = {
        nombre: 'Juan Carlos Pérez García',
        departamento: 'Lima',
        provincia: 'Lima',
        distrito: 'Miraflores',
        direccion: 'Av. Arequipa 123, Oficina 456, Miraflores',
        telefono: '999 888 777'
    };
    
    // Llenar campos básicos
    document.getElementById('nombre').value = exampleData.nombre;
    document.getElementById('direccion').value = exampleData.direccion;
    document.getElementById('telefono').value = exampleData.telefono;
    
    // Llenar y configurar los combos de ubicación
    const departamentoSelect = document.getElementById('departamento');
    const provinciaSelect = document.getElementById('provincia');
    const distritoSelect = document.getElementById('distrito');
    
    // 1. Seleccionar departamento
    departamentoSelect.value = exampleData.departamento;
    
    // 2. Habilitar y llenar provincia
    provinciaSelect.disabled = false;
    provinciaSelect.innerHTML = '<option value="">Selecciona una provincia</option>';
    
    // Agregar opciones de provincia para Lima
    if (typeof peruLocations !== 'undefined' && peruLocations['Lima']) {
        peruLocations['Lima'].forEach(prov => {
            const option = document.createElement('option');
            option.value = prov.nombre;
            option.textContent = prov.nombre;
            provinciaSelect.appendChild(option);
        });
        
        // 3. Habilitar y llenar distrito
        distritoSelect.disabled = false;
        distritoSelect.innerHTML = '<option value="">Selecciona un distrito</option>';
        
        // Buscar la provincia Lima en los datos
        const provincia = peruLocations['Lima'].find(p => p.nombre === 'Lima');
        if (provincia && provincia.distritos) {
            provincia.distritos.forEach(dist => {
                const option = document.createElement('option');
                option.value = dist;
                option.textContent = dist;
                distritoSelect.appendChild(option);
            });
        }
        
        // Usar setTimeout para asegurar que las opciones estén cargadas antes de seleccionar
        setTimeout(() => {
            // Seleccionar provincia
            provinciaSelect.value = exampleData.provincia;
            console.log('Provincia seleccionada:', provinciaSelect.value);
            
            // Seleccionar distrito
            distritoSelect.value = exampleData.distrito;
            console.log('Distrito seleccionado:', distritoSelect.value);
            
            // Verificar que todos los campos estén llenos
            console.log('Estado final del formulario:');
            console.log('Departamento:', departamentoSelect.value);
            console.log('Provincia:', provinciaSelect.value);
            console.log('Distrito:', distritoSelect.value);
            console.log('Nombre:', document.getElementById('nombre').value);
            console.log('Dirección:', document.getElementById('direccion').value);
            console.log('Teléfono:', document.getElementById('telefono').value);
        }, 100); // Pequeño delay para asegurar que las opciones estén cargadas
    }
    
    // Mostrar mensaje de confirmación
    const testResult = document.getElementById('testResult');
    if (testResult) {
        testResult.innerHTML = `
            <i class="fas fa-check-circle"></i> 
            <strong>✅ Formulario Llenado Automáticamente!</strong><br>
            <small>Datos de ejemplo cargados. Ahora puedes enviar el formulario.</small>
        `;
        testResult.className = 'test-result success';
        
        // Limpiar mensaje después de 3 segundos
        setTimeout(() => {
            testResult.innerHTML = '';
            testResult.className = 'test-result';
        }, 3000);
    }
    
    console.log('Formulario llenado con datos de ejemplo:', exampleData);
}

// Test doGet function


// Setup sticky header
function setupStickyHeader() {
    const header = document.querySelector('.header');
    if (!header) {
        console.error('Header no encontrado');
        return;
    }
    
    let isStickyWorking = false;
    
    // Detectar si sticky funciona
    function checkStickySupport() {
        const testElement = document.createElement('div');
        testElement.style.position = 'sticky';
        testElement.style.top = '0';
        document.body.appendChild(testElement);
        
        const computedStyle = window.getComputedStyle(testElement);
        isStickyWorking = computedStyle.position === 'sticky';
        
        document.body.removeChild(testElement);
        console.log('Sticky support:', isStickyWorking);
        
        return isStickyWorking;
    }
    
    // Aplicar fallback si sticky no funciona
    function applyStickyFallback() {
        if (!isStickyWorking) {
            header.classList.add('fixed');
            console.log('Aplicando fallback de header fijo');
        }
    }
    
    // Verificar sticky al cargar
    checkStickySupport();
    applyStickyFallback();
    
    // Verificar en cada scroll
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (!isStickyWorking) {
            // Si sticky no funciona, usar JavaScript para simular el comportamiento
            if (scrollTop > 0) {
                header.classList.add('fixed');
            } else {
                header.classList.remove('fixed');
            }
        }
    });
    
    console.log('Header sticky configurado correctamente');
}

// Add scroll-based animations (disabled parallax to prevent overlapping)
// window.addEventListener('scroll', function() {
//     const scrolled = window.pageYOffset;
//     const parallax = document.querySelector('.hero');
//     if (parallax) {
//         const speed = scrolled * 0.5;
//         parallax.style.transform = `translateY(${speed}px)`;
//     }
// });

// Add smooth reveal animations for sections
const revealSections = document.querySelectorAll('.features, .comparison-section, .testimonials, .faq-section');

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
});

revealSections.forEach(section => {
    revealObserver.observe(section);
});

// Add CSS class for revealed sections
document.head.insertAdjacentHTML('beforeend', `
<style>
.features, .comparison-section, .testimonials, .faq-section {
    opacity: 0;
    transform: translateY(30px);
    transition: all 0.8s ease;
}

.features.revealed, .comparison-section.revealed, .testimonials.revealed, .faq-section.revealed {
    opacity: 1;
    transform: translateY(0);
}
</style>
`);
