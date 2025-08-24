# 🎮 R36S Original - Landing Page

Landing page responsive para la consola retro R36S Original con formulario de pedidos integrado con Google Sheets.

## ✨ Características

- **Diseño Responsive** - Optimizado para móviles y desktop
- **Formulario de Pedidos** - Integrado con Google Apps Script
- **Ubicaciones Dinámicas** - Departamentos, provincias y distritos de Perú
- **Galería de Imágenes** - Producto y contexto de uso
- **Botón Flotante** - Para dispositivos móviles
- **Header Sticky** - Navegación siempre visible

## 🚀 Tecnologías

- HTML5
- CSS3 (Flexbox, Grid, Animaciones)
- JavaScript ES6+
- Google Apps Script
- Google Sheets

## 📱 Funcionalidades

- **Formulario Inteligente** - Validación en tiempo real
- **Combos Dependientes** - Ubicación geográfica automática
- **Modal de Pedidos** - Interfaz moderna y funcional
- **Integración Google Sheets** - Registro automático de pedidos
- **Datos de Ejemplo** - Carga automática para testing

## 🔧 Configuración

### Google Apps Script
1. Copia el código de `google-apps-script.js`
2. Crea un nuevo proyecto en [script.google.com](https://script.google.com)
3. Despliega como "Aplicación web"
4. Configura acceso: "Cualquier persona"
5. Copia la URL de despliegue

### Google Sheets
1. Crea una nueva hoja de cálculo
2. El script creará automáticamente:
   - Hoja "Pedidos" con todos los campos
   - Hoja "Resumen" con estadísticas

## 📁 Estructura del Proyecto

```
landinpage/
├── index.html          # Página principal
├── styles.css          # Estilos CSS
├── script.js           # JavaScript principal
├── google-apps-script.js # Código para Google Apps Script
├── peru-locations.js   # Datos de ubicaciones de Perú
├── imagenes/           # Imágenes del producto
└── README.md           # Este archivo
```

## 🌐 Despliegue

### GitHub Pages
1. Sube el proyecto a GitHub
2. Ve a Settings → Pages
3. Selecciona la rama main
4. Tu landing page estará disponible en: `https://victoryfullpower.github.io/landinpage`

### Local
```bash
# Usar Python
python3 -m http.server 8000

# O usar Node.js
npx serve . -p 8000
```

## 📊 Campos del Formulario

- **Nombre Completo** (requerido)
- **Departamento** (requerido)
- **Provincia** (requerido)
- **Distrito** (requerido)
- **Dirección Completa** (requerido)
- **Número de Contacto** (requerido)
- **Oferta Seleccionada** (automático)

## 🔒 Seguridad

- Validación de campos en frontend y backend
- Sanitización de datos en Google Apps Script
- Acceso controlado a Google Sheets

## 📞 Soporte

Para soporte técnico o consultas sobre el proyecto, contacta a través de GitHub.

---

**Desarrollado con ❤️ para R36S Original**
