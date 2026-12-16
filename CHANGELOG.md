# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [1.3.0] - 2026-12-16

### Añadido
- **Aplicación web** en `web/` (Next.js, lista para Vercel) con los mismos tres modos: comprobar un décimo, varios décimos y seguimiento en directo
- Avisos en directo con campanas sintetizadas, notificación del sistema opcional y registro de comprobaciones
- Animaciones navideñas: nieve, guirnalda de luces, décimo ilustrado con bombo y sello de premio, confeti y celebración a pantalla completa
- Detección del año del sorteo: los resultados de un sorteo anterior se indican como tales y el modo en directo los ignora

### Corregido
- El script solo aceptaba datos con el sorteo en curso (`status == '1'`): con el sorteo terminado decía que aún no se había celebrado
- Los importes de la API son por billete (10 décimos) y se mostraban como si fueran por décimo, multiplicados por 10
- La caché de resultados no caducaba: el monitoreo de la GUI nunca descargaba datos nuevos (ahora caduca a los 30 s)

## [1.2.0] - 2025-12-22

### Añadido
- **Interfaz Gráfica (GUI)** completa con Tkinter
- Archivo `LoteriaNavidad_GUI.py` con aplicación de escritorio
- Lanzador `Lanzar_GUI.bat` para Windows
- Sistema de pestañas para organizar los tres modos de operación
- Threading para evitar bloqueo de la interfaz durante operaciones
- Diseño moderno con colores navideños
- Área de texto scrolleable para mostrar resultados
- Barra de estado con información en tiempo real
- Botones de control para iniciar/detener monitoreo

### Características GUI
- ✅ Pestaña "Comprobar Uno" - Comprobación individual con resultados en tiempo real
- ✅ Pestaña "Comprobar Varios" - Comprobación múltiple con resumen
- ✅ Pestaña "Monitoreo Automático" - Modo de monitoreo con controles interactivos
- ✅ Configuración de intervalo y sonido desde la interfaz
- ✅ Operaciones no bloqueantes usando threading
- ✅ Captura de salida del script original para mostrar en GUI

### Mejoras de UX
- Validación de entrada con mensajes de error claros
- Tecla Enter para ejecutar comprobaciones rápidas
- Estados visuales de botones (activado/desactivado)
- Actualización automática de resultados
- Scroll automático al final de los resultados

### Documentación
- Actualizado README.md con instrucciones de uso de la GUI
- Añadida sección de GUI en estructura del proyecto
- Marcado roadmap de GUI como completado

## [1.1.0] - 2025-12-22

### Añadido
- **Notificaciones sonoras** cuando se encuentra un premio en modo monitoreo
- Función `reproducir_sonido_notificacion()` con soporte multiplataforma
- Opción para activar/desactivar sonido en modo monitoreo
- Secuencia de tonos alegre en Windows cuando se encuentra un premio
- Soporte para beep del sistema en Linux/Mac

### Características
- ✅ Sonido configurable (activar/desactivar)
- ✅ Diferentes tonos según el tipo de notificación (premio, error, info)
- ✅ Funciona sin dependencias externas (usa winsound en Windows)
- ✅ Indicador visual en modo monitoreo del estado del sonido

### Documentación
- Actualizado README.md con información de notificaciones sonoras
- Actualizado ejemplo de modo monitoreo
- Marcado roadmap de notificaciones sonoras como completado

## [1.0.0] - 2025-12-22

### Añadido
- Script principal `LoteriaNavidad.py` con tres modos de operación
- Modo de comprobación individual de números
- Modo de comprobación múltiple de números
- **Modo de monitoreo automático** con comprobaciones cada X segundos
- Soporte completo para UTF-8 en Windows
- Sistema de caché para optimizar peticiones a la API
- Interfaz de línea de comandos intuitiva
- Documentación completa en README.md
- Guía de contribución (CONTRIBUTING.md)
- Licencia MIT
- Archivo CODEOWNERS
- Templates para Issues y Pull Requests
- Archivo .gitignore para Python
- Dependencias en requirements.txt

### Características
- ✅ Comprobación de números premiados en tiempo real
- ✅ Alertas destacadas cuando se encuentran premios
- ✅ Evita notificaciones duplicadas en modo monitoreo
- ✅ Muestra timestamps en cada comprobación
- ✅ Manejo robusto de errores
- ✅ Soporte para emojis multiplataforma
- ✅ Flush automático de buffer para salida en tiempo real

### API
- Integración con API pública de Pablo Clemente Pérez
- URL: https://api-loteria.pabloclementeperez.com/output/LoteriaNavidad.json

---

## Formato

Los tipos de cambios son:
- **Añadido** para nuevas funcionalidades.
- **Cambiado** para cambios en funcionalidad existente.
- **Obsoleto** para funcionalidades que serán eliminadas.
- **Eliminado** para funcionalidades eliminadas.
- **Corregido** para corrección de bugs.
- **Seguridad** para vulnerabilidades.
