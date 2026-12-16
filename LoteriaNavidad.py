#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script para comprobar números del Sorteo de Navidad de la Lotería Nacional
"""

import requests
import json
from datetime import datetime
import sys
import io
import time

# Importar módulo de sonido según el sistema operativo
try:
    if sys.platform == 'win32':
        import winsound
    else:
        # Para Linux/Mac, intentar importar os para usar beep del sistema
        import os
except ImportError:
    pass

# Configurar UTF-8 para la salida en Windows
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# Cache global para los resultados (evita múltiples peticiones)
_cache_resultados = None
_cache_instante = 0.0
CACHE_SEGUNDOS = 30  # tras este tiempo se vuelve a descargar (resultados en directo)

# Estados de la API: 0 = no ha comenzado, 1 = en curso, 2 = terminado (lista provisional),
# 3 = terminado (hay lista oficial en PDF), 4 = terminado (lista basada en la oficial)
ESTADOS_CON_DATOS = {'1', '2', '3', '4'}

def reproducir_sonido_notificacion(tipo='premio'):
    """
    Reproduce un sonido de notificación

    Args:
        tipo: Tipo de notificación ('premio', 'error', 'info')
    """
    try:
        if sys.platform == 'win32':
            # Sonidos en Windows usando winsound
            if tipo == 'premio':
                # Secuencia de tonos alegre para premio
                winsound.Beep(1000, 200)  # Do
                winsound.Beep(1200, 200)  # Re
                winsound.Beep(1400, 200)  # Mi
                winsound.Beep(1600, 300)  # Fa (más largo)
            elif tipo == 'error':
                # Tono bajo para error
                winsound.Beep(400, 500)
            else:
                # Tono simple para info
                winsound.Beep(800, 200)
        else:
            # En Linux/Mac, usar el beep del sistema
            if tipo == 'premio':
                # Múltiples beeps para premio
                for _ in range(3):
                    print('\a', end='', flush=True)
                    time.sleep(0.2)
            else:
                # Un solo beep
                print('\a', end='', flush=True)
    except Exception:
        # Si falla el sonido, continuar sin él
        pass

def obtener_resultados_completos():
    """
    Descarga todos los resultados del sorteo de Navidad (se cachea)

    Returns:
        Diccionario con todos los números premiados o None si hay error
    """
    global _cache_resultados, _cache_instante

    if _cache_resultados is not None and time.time() - _cache_instante < CACHE_SEGUNDOS:
        return _cache_resultados

    # URL de la API de Pablo Clemente Pérez
    url = "https://api-loteria.pabloclementeperez.com/output/LoteriaNavidad.json"

    # Headers para evitar bloqueos
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
    }

    try:
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()

        data = response.json()

        # Verificar que el sorteo esté disponible (en curso o terminado)
        if str(data.get('status')) not in ESTADOS_CON_DATOS:
            print("ℹ️  El sorteo aún no se ha celebrado o no hay datos disponibles")
            return None

        # La API da el premio por billete (10 décimos): se convierte a euros por décimo
        premios = {k: int(v) // 10 for k, v in data.items() if k.isdigit()}

        _cache_resultados = premios
        _cache_instante = time.time()
        return premios

    except requests.exceptions.RequestException as e:
        print(f"❌ Error al conectar con la API: {e}")
        return None
    except json.JSONDecodeError:
        print("❌ Error al procesar la respuesta de la API")
        return None

def comprobar_numero_navidad(numero, año=2025):
    """
    Comprueba un número del Sorteo de Navidad

    Args:
        numero: Número de lotería a comprobar (5 dígitos)
        año: Año del sorteo (no se usa, mantenido por compatibilidad)

    Returns:
        Diccionario con el resultado o None si no hay premio
    """
    # Formatear el número con ceros a la izquierda si es necesario
    numero_formateado = str(numero).zfill(5)

    print(f"🔍 Comprobando número {numero_formateado}...")

    # Obtener todos los resultados
    resultados = obtener_resultados_completos()

    if resultados is None:
        return None

    # Buscar el número (puede estar sin ceros a la izquierda en el JSON)
    numero_sin_ceros = str(int(numero_formateado))
    premio = resultados.get(numero_sin_ceros, 0)

    if isinstance(premio, str):
        premio = int(premio)

    # Crear diccionario de respuesta
    data = {
        'numero': numero_formateado,
        'premio': premio
    }

    # Mostrar resultados
    mostrar_resultado(numero_formateado, data)

    return data if premio > 0 else None

def mostrar_resultado(numero, data):
    """
    Muestra el resultado de forma legible (formato API El País)
    """
    print("\n" + "="*60)
    print(f"🎄 RESULTADO SORTEO DE NAVIDAD")
    print("="*60)
    print(f"Número comprobado: {numero}")
    print("-"*60)

    # La API de El País devuelve el premio directamente
    premio = data.get('premio')

    if not premio or premio == 0:
        print("❌ Este número NO ha sido premiado")
    else:
        print("✅ ¡NÚMERO PREMIADO!")
        print(f"\n💰 Premio: {premio:,} € por décimo".replace(',', '.'))

        # Información adicional si está disponible
        if 'fraccion' in data:
            print(f"📋 Fracción: {data['fraccion']}")
        if 'serie' in data:
            print(f"🎫 Serie: {data['serie']}")

    print("="*60 + "\n")

def comprobar_multiples_numeros(numeros, año=2025):
    """
    Comprueba múltiples números

    Args:
        numeros: Lista de números a comprobar
        año: Año del sorteo (no se usa con la API de El País)
    """
    print(f"\n🎅 Comprobando {len(numeros)} números del Sorteo de Navidad...\n")

    resultados = []
    for numero in numeros:
        resultado = comprobar_numero_navidad(numero, año)
        premiado = resultado is not None and resultado.get('premio', 0) > 0
        resultados.append({
            'numero': str(numero).zfill(5),
            'premiado': premiado,
            'premio': resultado.get('premio', 0) if resultado else 0
        })
        print()  # Línea en blanco entre números

    # Resumen
    print("\n" + "="*60)
    print("📊 RESUMEN")
    print("="*60)
    premiados = [r for r in resultados if r['premiado']]
    print(f"Total números comprobados: {len(numeros)}")
    print(f"Números premiados: {len(premiados)}")
    print(f"Números sin premio: {len(numeros) - len(premiados)}")

    if premiados:
        print("\n🎉 Números premiados:")
        for r in premiados:
            premio_fmt = f"{r['premio']:,}".replace(',', '.')
            print(f"  • {r['numero']} - {premio_fmt} €")
    print("="*60 + "\n")

def monitorear_numeros(numeros, intervalo=60, sonido=True):
    """
    Monitorea números automáticamente cada cierto intervalo de tiempo

    Args:
        numeros: Lista de números a monitorear
        intervalo: Segundos entre cada comprobación (por defecto 60)
        sonido: Activar notificaciones sonoras (por defecto True)
    """
    print("\n" + "="*60)
    print("🔄 MODO MONITOREO AUTOMÁTICO")
    print("="*60)
    print(f"📋 Números a monitorear: {', '.join([str(n).zfill(5) for n in numeros])}")
    print(f"⏱️  Intervalo: cada {intervalo} segundos")
    print(f"🔊 Sonido: {'Activado' if sonido else 'Desactivado'}")
    print(f"ℹ️  Presiona Ctrl+C para detener el monitoreo")
    print("="*60)
    print("\n⚡ Iniciando monitoreo... Por favor espera.\n")
    sys.stdout.flush()

    iteracion = 1
    numeros_premiados_encontrados = set()

    try:
        while True:
            # Limpiar caché para obtener datos actualizados
            global _cache_resultados
            _cache_resultados = None

            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            print(f"\n🔍 Comprobación #{iteracion} - {timestamp}")
            print("-" * 60)
            sys.stdout.flush()  # Forzar salida inmediata

            # Comprobar cada número
            for numero in numeros:
                numero_formateado = str(numero).zfill(5)
                resultados = obtener_resultados_completos()

                if resultados is None:
                    print(f"⚠️  No se pudieron obtener resultados. Reintentando en {intervalo}s...")
                    sys.stdout.flush()
                    break

                numero_sin_ceros = str(int(numero_formateado))
                premio = resultados.get(numero_sin_ceros, 0)

                if isinstance(premio, str):
                    premio = int(premio)

                if premio > 0 and numero_formateado not in numeros_premiados_encontrados:
                    # ¡Número premiado encontrado!
                    numeros_premiados_encontrados.add(numero_formateado)

                    # Reproducir sonido de notificación si está activado
                    if sonido:
                        reproducir_sonido_notificacion('premio')

                    print(f"\n{'='*60}")
                    print(f"🎉 ¡¡¡PREMIO ENCONTRADO!!!")
                    print(f"{'='*60}")
                    print(f"🎫 Número: {numero_formateado}")
                    premio_fmt = f"{premio:,}".replace(',', '.')
                    print(f"💰 Premio: {premio_fmt} € por décimo")
                    print(f"{'='*60}\n")
                    sys.stdout.flush()
                elif premio > 0:
                    print(f"✓ {numero_formateado}: Ya registrado - {premio:,} €".replace(',', '.'))
                    sys.stdout.flush()
                else:
                    print(f"○ {numero_formateado}: Sin premio (aún)")
                    sys.stdout.flush()

            # Resumen de la iteración
            if numeros_premiados_encontrados:
                print(f"\n📊 Premios encontrados hasta ahora: {len(numeros_premiados_encontrados)}/{len(numeros)}")
                sys.stdout.flush()

            print(f"\n⏳ Esperando {intervalo} segundos para la próxima comprobación...")
            sys.stdout.flush()
            time.sleep(intervalo)
            iteracion += 1

    except KeyboardInterrupt:
        print("\n\n" + "="*60)
        print("🛑 Monitoreo detenido por el usuario")
        print("="*60)

        if numeros_premiados_encontrados:
            print("\n🎉 Resumen de números premiados encontrados:")
            for num in numeros_premiados_encontrados:
                print(f"  • {num}")
        else:
            print("\n❌ No se encontraron premios durante el monitoreo")

        print("="*60 + "\n")

if __name__ == "__main__":
    print("🎄 COMPROBADOR DE LOTERÍA DE NAVIDAD 🎄\n")

    print("Selecciona una opción:")
    print("  1. Comprobar un número una vez")
    print("  2. Comprobar múltiples números una vez")
    print("  3. Monitorear números automáticamente (cada minuto)")
    print()

    opcion = input("Opción (1/2/3): ").strip()

    if opcion == "1":
        # Comprobar un solo número
        numero = input("\nIntroduce el número a comprobar (5 dígitos): ").strip()
        if numero:
            comprobar_numero_navidad(numero)
        else:
            print("❌ Número no válido")

    elif opcion == "2":
        # Comprobar múltiples números
        numeros_input = input("\nIntroduce los números separados por comas: ").strip()
        if numeros_input:
            try:
                numeros = [n.strip() for n in numeros_input.split(",")]
                comprobar_multiples_numeros(numeros)
            except Exception as e:
                print(f"❌ Error al procesar los números: {e}")
        else:
            print("❌ No se introdujeron números")

    elif opcion == "3":
        # Monitorear números automáticamente
        numeros_input = input("\nIntroduce los números a monitorear (separados por comas): ").strip()
        if numeros_input:
            try:
                numeros = [n.strip() for n in numeros_input.split(",")]
                intervalo_input = input("Intervalo en segundos (por defecto 60): ").strip()
                intervalo = int(intervalo_input) if intervalo_input else 60

                sonido_input = input("¿Activar notificaciones sonoras? (S/n): ").strip().lower()
                sonido = sonido_input != 'n'

                monitorear_numeros(numeros, intervalo, sonido)
            except ValueError:
                print("❌ Intervalo no válido, usando 60 segundos por defecto")
                sonido_input = input("¿Activar notificaciones sonoras? (S/n): ").strip().lower()
                sonido = sonido_input != 'n'
                monitorear_numeros(numeros, 60, sonido)
            except Exception as e:
                print(f"❌ Error: {e}")
        else:
            print("❌ No se introdujeron números")

    else:
        print("❌ Opción no válida")