# Lotería de Navidad - Comprobador Automático

Script en Python para comprobar números de la Lotería de Navidad española en tiempo real usando la API pública de resultados.

🎄 **Pruébalo online:** [comprueba-tu-decimo.vercel.app](https://comprueba-tu-decimo.vercel.app)

## Características

- ✅ **Interfaz Gráfica (GUI)** - Aplicación de escritorio moderna y fácil de usar
- ✅ Comprobación individual de números
- ✅ Comprobación múltiple de varios números
- ✅ **Modo monitoreo automático** - Comprueba tus números cada minuto durante el sorteo
- ✅ **Notificaciones sonoras** - Alerta con sonido cuando encuentra un premio
- ✅ Alertas destacadas cuando encuentra premios
- ✅ Caché inteligente para reducir peticiones a la API
- ✅ Soporte completo para emojis en Windows
- ✅ Interfaz de línea de comandos (CLI) también disponible

## Requisitos

- Python 3.7 o superior
- Conexión a Internet

## Instalación

1. Clona este repositorio:
```bash
git clone https://github.com/maarexp/Comprobar-Loteria-Navidad.git
cd Comprobar-Loteria-Navidad
```

2. Instala las dependencias:
```bash
pip install -r requirements.txt
```

## Uso

### 🖥️ Interfaz Gráfica (GUI) - **¡NUEVO!**

La forma más fácil de usar el comprobador es con la interfaz gráfica:

```bash
python LoteriaNavidad_GUI.py
```

O en Windows, simplemente haz doble clic en `Lanzar_GUI.bat`

La GUI incluye:
- ✅ **Pestañas intuitivas** para cada modo de comprobación
- ✅ **Diseño moderno** con colores navideños
- ✅ **Threading** - La interfaz no se bloquea durante las comprobaciones
- ✅ **Monitoreo en tiempo real** con actualización automática
- ✅ **Control de sonido** activable desde la interfaz

### 💻 Línea de Comandos (CLI)

También puedes usar la versión de línea de comandos:

```bash
python LoteriaNavidad.py
```

### Opciones disponibles (CLI)

El script CLI presenta un menú con 3 opciones:

#### 1. Comprobar un número una vez
Verifica un número específico y muestra si está premiado.

```
Opción (1/2/3): 1
Introduce el número a comprobar (5 dígitos): 12345
```

#### 2. Comprobar múltiples números una vez
Verifica varios números simultáneamente y muestra un resumen.

```
Opción (1/2/3): 2
Introduce los números separados por comas: 12345, 67890, 00048
```

#### 3. Monitorear números automáticamente
**¡La característica estrella!** Monitorea tus números en tiempo real durante el sorteo.

```
Opción (1/2/3): 3
Introduce los números a monitorear (separados por comas): 12345, 67890
Intervalo en segundos (por defecto 60): 60
¿Activar notificaciones sonoras? (S/n): S
```

El modo monitoreo:
- Comprueba automáticamente tus números cada X segundos
- Te alerta cuando encuentra un premio nuevo
- **Notificaciones sonoras** cuando encuentra un premio (opcional)
- Evita notificaciones duplicadas
- Muestra timestamp de cada comprobación
- Se detiene con `Ctrl+C`

## Ejemplo de salida

### Número premiado
```
============================================================
🎄 RESULTADO SORTEO DE NAVIDAD
============================================================
Número comprobado: 00048
------------------------------------------------------------
✅ ¡NÚMERO PREMIADO!

💰 Premio: 1.000 € por décimo
============================================================
```

### Modo monitoreo
```
🔄 MODO MONITOREO AUTOMÁTICO
============================================================
📋 Números a monitorear: 12345, 67890
⏱️  Intervalo: cada 60 segundos
🔊 Sonido: Activado
ℹ️  Presiona Ctrl+C para detener el monitoreo
============================================================

🔍 Comprobación #1 - 2025-12-22 09:00:00
------------------------------------------------------------
○ 12345: Sin premio (aún)
○ 67890: Sin premio (aún)

⏳ Esperando 60 segundos para la próxima comprobación...
```

## 🌐 Aplicación web

La carpeta `web/` contiene una versión web (Next.js) con los mismos tres modos, animaciones navideñas y avisos sonoros. Está publicada en **https://comprueba-tu-decimo.vercel.app** y se despliega sola con cada push a `main`.

```bash
cd web
npm install
npm run dev        # http://localhost:3000
```

Para desplegarla en [Vercel](https://vercel.com/), importa el repositorio y en **Root Directory** indica `web`. No necesita variables de entorno.

## API utilizada

Este proyecto utiliza la API pública de Pablo Clemente Pérez para obtener los resultados:
- URL: `https://api-loteria.pabloclementeperez.com/output/LoteriaNavidad.json`
- Formato: JSON
- Actualización: En tiempo real durante el sorteo

## Estructura del proyecto

```
Comprobar-Loteria-Navidad/
├── LoteriaNavidad.py       # Script principal (CLI)
├── LoteriaNavidad_GUI.py   # Interfaz gráfica
├── Lanzar_GUI.bat          # Lanzador para Windows
├── README.md               # Este archivo
├── requirements.txt        # Dependencias
├── LICENSE                 # Licencia MIT
├── CONTRIBUTING.md         # Guía para contribuir
├── CODEOWNERS              # Propietarios del código
└── .gitignore              # Archivos a ignorar
```

## Contribuir

Las contribuciones son bienvenidas. Por favor, lee [CONTRIBUTING.md](CONTRIBUTING.md) para más detalles sobre el proceso de contribución.

## Problemas conocidos

- Los emojis pueden no mostrarse correctamente en algunas consolas antiguas de Windows (se incluye fix automático)
- La API puede tener límites de tasa durante picos de tráfico el día del sorteo

## Solución de problemas

### Los emojis no se muestran correctamente
El script incluye configuración automática de UTF-8 para Windows. Si persiste el problema, ejecuta:
```bash
chcp 65001
python LoteriaNavidad.py
```

### Error de conexión a la API
- Verifica tu conexión a Internet
- La API puede estar temporalmente no disponible
- Durante el sorteo, puede haber alta carga

## Roadmap

- [x] Notificaciones sonoras cuando se encuentra un premio ✅
- [x] Interfaz gráfica (GUI) ✅
- [ ] Soporte para otros sorteos (El Niño, etc.)
- [x] Aplicación web ✅
- [ ] Notificaciones por email/Telegram

## Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## Agradecimientos

- API de resultados: [Pablo Clemente Pérez](https://pabloclementeperez.wordpress.com/)
- Inspiración: Comunidad de desarrolladores españoles

## Autor

Eduard Martinez - [@maarexp](https://github.com/maarexp)

## Disclaimer

Este proyecto es únicamente para fines educativos e informativos. Los resultados mostrados provienen de APIs públicas de terceros. Para resultados oficiales, consulta siempre la página oficial de [Loterías y Apuestas del Estado](https://www.loteriasyapuestas.es/).

---

⭐ Si te ha resultado útil, ¡dale una estrella al proyecto!
