# Guía de Contribución

¡Gracias por tu interés en contribuir al proyecto Lotería de Navidad! 🎄

## Código de Conducta

Este proyecto se adhiere a un código de conducta. Al participar, se espera que mantengas un comportamiento respetuoso y constructivo.

## ¿Cómo puedo contribuir?

### Reportar Bugs

Si encuentras un bug, por favor crea un issue incluyendo:

- Descripción clara del problema
- Pasos para reproducir el bug
- Comportamiento esperado vs. comportamiento actual
- Versión de Python que estás usando
- Sistema operativo
- Logs o mensajes de error (si aplica)

### Sugerir Mejoras

Las sugerencias de nuevas características son bienvenidas. Por favor:

1. Verifica que la funcionalidad no exista ya
2. Crea un issue describiendo:
   - La funcionalidad propuesta
   - Por qué sería útil
   - Ejemplos de uso

### Pull Requests

1. **Fork el repositorio** y crea tu rama desde `main`:
   ```bash
   git checkout -b feature/mi-nueva-caracteristica
   ```

2. **Realiza tus cambios** siguiendo las guías de estilo:
   - Usa nombres de variables descriptivos en español
   - Comenta el código donde sea necesario
   - Sigue PEP 8 para el estilo de código Python
   - Añade docstrings a las funciones

3. **Prueba tu código**:
   - Asegúrate de que el script funciona correctamente
   - Prueba en diferentes escenarios
   - Verifica que no rompe funcionalidad existente

4. **Commit tus cambios**:
   ```bash
   git commit -m "feat: añadir nueva funcionalidad X"
   ```

   Tipos de commit:
   - `feat`: Nueva funcionalidad
   - `fix`: Corrección de bug
   - `docs`: Cambios en documentación
   - `style`: Cambios de formato (sin cambios de código)
   - `refactor`: Refactorización de código
   - `test`: Añadir tests
   - `chore`: Tareas de mantenimiento

5. **Push a tu fork**:
   ```bash
   git push origin feature/mi-nueva-caracteristica
   ```

6. **Abre un Pull Request** describiendo:
   - Qué cambia el PR
   - Por qué es necesario
   - Cómo probarlo

## Guías de Estilo

### Python

- Sigue [PEP 8](https://www.python.org/dev/peps/pep-0008/)
- Usa 4 espacios para indentación (no tabs)
- Longitud máxima de línea: 100 caracteres
- Usa comillas dobles para strings
- Nombres de funciones en `snake_case`
- Nombres de constantes en `MAYUSCULAS_CON_GUION_BAJO`

### Documentación

- Usa Markdown para documentación
- Incluye ejemplos de código cuando sea apropiado
- Mantén el README actualizado

### Commits

- Escribe mensajes de commit claros y descriptivos
- Usa el formato: `tipo: descripción corta`
- La primera línea debe tener máximo 72 caracteres
- Incluye contexto adicional en el cuerpo si es necesario

## Estructura del Proyecto

```
loteria-navidad/
├── LoteriaNavidad.py      # Script principal
├── README.md              # Documentación principal
├── requirements.txt       # Dependencias
├── LICENSE               # Licencia MIT
├── CONTRIBUTING.md       # Esta guía
├── CODEOWNERS           # Propietarios del código
└── .gitignore           # Archivos ignorados
```

## Proceso de Revisión

1. Un mantenedor revisará tu PR
2. Puede haber solicitud de cambios
3. Una vez aprobado, se fusionará a `main`
4. Tu contribución será reconocida en el README

## Configuración del Entorno de Desarrollo

1. Fork y clona el repositorio:
   ```bash
   git clone https://github.com/TU_USUARIO/loteria-navidad.git
   cd loteria-navidad
   ```

2. Crea un entorno virtual:
   ```bash
   python -m venv venv
   source venv/bin/activate  # En Windows: venv\Scripts\activate
   ```

3. Instala dependencias:
   ```bash
   pip install -r requirements.txt
   ```

4. Crea una rama para tu trabajo:
   ```bash
   git checkout -b feature/mi-caracteristica
   ```

## Ideas para Contribuir

Si buscas ideas de qué contribuir:

- [ ] Añadir tests unitarios
- [ ] Mejorar manejo de errores
- [ ] Añadir soporte para otros sorteos (El Niño, Primitiva, etc.)
- [ ] Crear interfaz gráfica (GUI)
- [ ] Añadir notificaciones (sonido, email, Telegram)
- [ ] Dockerizar la aplicación
- [ ] Crear CI/CD pipeline
- [ ] Mejorar documentación
- [ ] Traducir a otros idiomas

## Preguntas

Si tienes preguntas, puedes:

- Abrir un issue con la etiqueta `question`
- Contactar al mantenedor principal

## Licencia

Al contribuir, aceptas que tus contribuciones estarán bajo la misma licencia MIT del proyecto.

---

¡Gracias por contribuir! 🙏
