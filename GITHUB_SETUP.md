# Guía para Subir el Proyecto a GitHub

Esta guía te ayudará a subir el proyecto Lotería de Navidad a GitHub como repositorio público.

## Requisitos Previos

1. Tener una cuenta de GitHub ([crear cuenta](https://github.com/signup))
2. Tener Git instalado en tu computadora ([descargar Git](https://git-scm.com/downloads))
3. Configurar Git con tu nombre y email:
   ```bash
   git config --global user.name "Tu Nombre"
   git config --global user.email "tu.email@example.com"
   ```

## Pasos para Subir el Proyecto

### 1. ✅ Referencias Actualizadas

Las referencias de usuario ya han sido actualizadas:
- Usuario de GitHub: **maarexp**
- Repositorio: **Comprobar-Loteria-Navidad**

Todos los archivos ya contienen la información correcta.

### 2. Crear Repositorio en GitHub

1. Ve a [GitHub](https://github.com) e inicia sesión
2. Haz clic en el botón **+** (arriba a la derecha) → **New repository**
3. Configura tu repositorio:
   - **Repository name**: `Comprobar-Loteria-Navidad`
   - **Description**: Script en Python para comprobar números de la Lotería de Navidad española
   - **Visibility**: Selecciona **Public**
   - **NO** marques "Initialize this repository with a README" (ya tienes uno)
4. Haz clic en **Create repository**

### 3. Inicializar Git Local

Abre una terminal/CMD en la carpeta del proyecto y ejecuta:

```bash
cd "c:\Users\eduard.martinez\Documents\AL\Loteria Navidad"

# Inicializar repositorio Git
git init

# Añadir todos los archivos
git add .

# Crear el primer commit
git commit -m "Initial commit: Lotería de Navidad script"

# Renombrar rama principal a 'main'
git branch -M main
```

### 4. Conectar con GitHub

```bash
git remote add origin https://github.com/maarexp/Comprobar-Loteria-Navidad.git
```

### 5. Subir el Código

```bash
git push -u origin main
```

Si te pide autenticación, usa:
- **Username**: Tu nombre de usuario de GitHub
- **Password**: Un [Personal Access Token](https://github.com/settings/tokens) (no tu contraseña)

#### Crear Personal Access Token

1. Ve a: Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click en **Generate new token (classic)**
3. Selecciona los scopes: `repo`, `workflow`
4. Copia el token generado y úsalo como contraseña

### 6. Verificar

Ve a `https://github.com/maarexp/Comprobar-Loteria-Navidad` y verifica que todo esté subido correctamente.

## Configuración Post-Subida

### Habilitar GitHub Pages (Opcional)

Si quieres que el README sea visible como página web:

1. Ve a Settings → Pages
2. Source: Deploy from a branch
3. Branch: main → /root
4. Save

### Añadir Topics

Para mejorar la visibilidad del repositorio:

1. En la página principal del repositorio, click en ⚙️ (Settings) junto a About
2. Añade topics: `python`, `loteria`, `navidad`, `spain`, `lottery`, `cli`

### Configurar Branch Protection (Opcional)

Para proyectos colaborativos:

1. Settings → Branches
2. Add rule para `main`
3. Activa: "Require a pull request before merging"

## Estructura Final del Repositorio

```
Comprobar-Loteria-Navidad/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   ├── workflows/
│   │   └── python-app.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── .gitignore
├── CHANGELOG.md
├── CODEOWNERS
├── CONTRIBUTING.md
├── GITHUB_SETUP.md (este archivo)
├── LICENSE
├── LoteriaNavidad.py
├── README.md
└── requirements.txt
```

## Comandos Git Útiles

### Actualizar el repositorio después de cambios

```bash
git add .
git commit -m "Descripción de los cambios"
git push
```

### Crear una nueva rama para desarrollo

```bash
git checkout -b develop
git push -u origin develop
```

### Ver el estado del repositorio

```bash
git status
```

### Ver el historial de commits

```bash
git log --oneline
```

## Próximos Pasos

1. ✅ Añade una descripción y website URL en la configuración del repositorio
2. ✅ Añade topics relevantes
3. ✅ Configura GitHub Actions (ya incluido)
4. ✅ Comparte el proyecto en redes sociales
5. ✅ Invita a colaboradores si es necesario

## Recursos Adicionales

- [Documentación de Git](https://git-scm.com/doc)
- [GitHub Docs](https://docs.github.com)
- [GitHub Skills](https://skills.github.com/)

## Problemas Comunes

### Error: "remote origin already exists"

```bash
git remote remove origin
git remote add origin https://github.com/maarexp/Comprobar-Loteria-Navidad.git
```

### Error de autenticación

Asegúrate de usar un Personal Access Token en lugar de tu contraseña.

### Archivos grandes ignorados

Revisa el `.gitignore` para asegurarte de que no estás ignorando archivos importantes.

---

¡Felicidades! Tu proyecto ahora está en GitHub 🎉
