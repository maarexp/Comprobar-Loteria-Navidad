# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).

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
