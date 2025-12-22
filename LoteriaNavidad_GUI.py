#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Interfaz Gráfica para el Comprobador de Lotería de Navidad
"""

import tkinter as tk
from tkinter import ttk, scrolledtext, messagebox
import threading
from datetime import datetime
import sys

# Importar funciones del script principal
from LoteriaNavidad import (
    comprobar_numero_navidad,
    obtener_resultados_completos,
    reproducir_sonido_notificacion
)

class LoteriaNavidadGUI:
    def __init__(self, root):
        self.root = root
        self.root.title("🎄 Comprobador de Lotería de Navidad")
        self.root.geometry("800x600")
        self.root.resizable(True, True)

        # Variable para controlar el monitoreo
        self.monitoreando = False
        self.hilo_monitoreo = None

        # Configurar estilo
        self.configurar_estilo()

        # Crear la interfaz
        self.crear_interfaz()

    def configurar_estilo(self):
        """Configura el estilo visual de la aplicación"""
        style = ttk.Style()
        style.theme_use('clam')  # Tema moderno

        # Colores navideños
        style.configure('TNotebook', background='#f0f0f0')
        style.configure('TFrame', background='#f0f0f0')
        style.configure('TLabel', background='#f0f0f0', font=('Arial', 10))
        style.configure('Title.TLabel', font=('Arial', 14, 'bold'), foreground='#c41e3a')
        style.configure('TButton', font=('Arial', 10, 'bold'))

    def crear_interfaz(self):
        """Crea la interfaz principal con pestañas"""
        # Título principal
        titulo = ttk.Label(
            self.root,
            text="🎄 Comprobador de Lotería de Navidad 🎄",
            style='Title.TLabel'
        )
        titulo.pack(pady=10)

        # Notebook (pestañas)
        self.notebook = ttk.Notebook(self.root)
        self.notebook.pack(fill='both', expand=True, padx=10, pady=5)

        # Crear pestañas
        self.crear_pestana_individual()
        self.crear_pestana_multiple()
        self.crear_pestana_monitoreo()

        # Barra de estado
        self.barra_estado = ttk.Label(
            self.root,
            text="Listo",
            relief=tk.SUNKEN,
            anchor=tk.W
        )
        self.barra_estado.pack(side=tk.BOTTOM, fill=tk.X)

    def crear_pestana_individual(self):
        """Crea la pestaña de comprobación individual"""
        frame = ttk.Frame(self.notebook)
        self.notebook.add(frame, text=" Comprobar Uno ")

        # Instrucciones
        ttk.Label(
            frame,
            text="Introduce el número a comprobar (5 dígitos):",
            font=('Arial', 11)
        ).pack(pady=10)

        # Campo de entrada
        self.entrada_individual = ttk.Entry(frame, font=('Arial', 14), width=20, justify='center')
        self.entrada_individual.pack(pady=5)
        self.entrada_individual.bind('<Return>', lambda e: self.comprobar_individual())

        # Botón
        ttk.Button(
            frame,
            text="🔍 Comprobar",
            command=self.comprobar_individual
        ).pack(pady=10)

        # Área de resultados
        ttk.Label(frame, text="Resultado:", font=('Arial', 10, 'bold')).pack(pady=(20, 5))
        self.resultado_individual = scrolledtext.ScrolledText(
            frame,
            height=15,
            font=('Consolas', 10),
            wrap=tk.WORD
        )
        self.resultado_individual.pack(fill='both', expand=True, padx=10, pady=5)

    def crear_pestana_multiple(self):
        """Crea la pestaña de comprobación múltiple"""
        frame = ttk.Frame(self.notebook)
        self.notebook.add(frame, text=" Comprobar Varios ")

        # Instrucciones
        ttk.Label(
            frame,
            text="Introduce los números separados por comas:",
            font=('Arial', 11)
        ).pack(pady=10)

        # Campo de entrada
        self.entrada_multiple = ttk.Entry(frame, font=('Arial', 12), width=40)
        self.entrada_multiple.pack(pady=5)
        self.entrada_multiple.bind('<Return>', lambda e: self.comprobar_multiple())

        # Ejemplo
        ttk.Label(
            frame,
            text="Ejemplo: 12345, 67890, 00048",
            font=('Arial', 9),
            foreground='gray'
        ).pack()

        # Botón
        ttk.Button(
            frame,
            text="🔍 Comprobar Todos",
            command=self.comprobar_multiple
        ).pack(pady=10)

        # Área de resultados
        ttk.Label(frame, text="Resultados:", font=('Arial', 10, 'bold')).pack(pady=(20, 5))
        self.resultado_multiple = scrolledtext.ScrolledText(
            frame,
            height=15,
            font=('Consolas', 9),
            wrap=tk.WORD
        )
        self.resultado_multiple.pack(fill='both', expand=True, padx=10, pady=5)

    def crear_pestana_monitoreo(self):
        """Crea la pestaña de monitoreo automático"""
        frame = ttk.Frame(self.notebook)
        self.notebook.add(frame, text=" Monitoreo Automático ")

        # Frame superior para configuración
        config_frame = ttk.LabelFrame(frame, text="Configuración", padding=10)
        config_frame.pack(fill='x', padx=10, pady=10)

        # Números a monitorear
        ttk.Label(config_frame, text="Números (separados por comas):").grid(row=0, column=0, sticky='w', pady=5)
        self.entrada_monitoreo = ttk.Entry(config_frame, font=('Arial', 11), width=30)
        self.entrada_monitoreo.grid(row=0, column=1, padx=5, pady=5)

        # Intervalo
        ttk.Label(config_frame, text="Intervalo (segundos):").grid(row=1, column=0, sticky='w', pady=5)
        self.intervalo_var = tk.StringVar(value="60")
        ttk.Entry(
            config_frame,
            textvariable=self.intervalo_var,
            font=('Arial', 11),
            width=10
        ).grid(row=1, column=1, sticky='w', padx=5, pady=5)

        # Sonido
        self.sonido_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(
            config_frame,
            text="🔊 Activar notificaciones sonoras",
            variable=self.sonido_var
        ).grid(row=2, column=0, columnspan=2, sticky='w', pady=5)

        # Botones
        botones_frame = ttk.Frame(frame)
        botones_frame.pack(fill='x', padx=10, pady=5)

        self.btn_iniciar_monitoreo = ttk.Button(
            botones_frame,
            text="▶ Iniciar Monitoreo",
            command=self.iniciar_monitoreo
        )
        self.btn_iniciar_monitoreo.pack(side='left', padx=5)

        self.btn_detener_monitoreo = ttk.Button(
            botones_frame,
            text="⏹ Detener Monitoreo",
            command=self.detener_monitoreo,
            state='disabled'
        )
        self.btn_detener_monitoreo.pack(side='left', padx=5)

        # Área de resultados
        ttk.Label(frame, text="Progreso:", font=('Arial', 10, 'bold')).pack(padx=10, pady=(10, 5))
        self.resultado_monitoreo = scrolledtext.ScrolledText(
            frame,
            height=18,
            font=('Consolas', 9),
            wrap=tk.WORD
        )
        self.resultado_monitoreo.pack(fill='both', expand=True, padx=10, pady=5)

    def actualizar_barra_estado(self, mensaje):
        """Actualiza el texto de la barra de estado"""
        self.barra_estado.config(text=mensaje)

    def agregar_texto(self, widget, texto):
        """Agrega texto a un widget de texto"""
        widget.insert(tk.END, texto + '\n')
        widget.see(tk.END)
        widget.update()

    def limpiar_texto(self, widget):
        """Limpia un widget de texto"""
        widget.delete('1.0', tk.END)

    def comprobar_individual(self):
        """Comprueba un número individual"""
        numero = self.entrada_individual.get().strip()

        if not numero:
            messagebox.showwarning("Advertencia", "Por favor, introduce un número")
            return

        if len(numero) > 5:
            messagebox.showerror("Error", "El número debe tener máximo 5 dígitos")
            return

        self.limpiar_texto(self.resultado_individual)
        self.actualizar_barra_estado(f"Comprobando número {numero}...")

        # Ejecutar en hilo separado para no bloquear la GUI
        def tarea():
            try:
                # Capturar la salida
                import io
                from contextlib import redirect_stdout

                f = io.StringIO()
                with redirect_stdout(f):
                    resultado = comprobar_numero_navidad(numero)

                salida = f.getvalue()
                self.agregar_texto(self.resultado_individual, salida)

                if resultado:
                    self.actualizar_barra_estado(f"✅ Número {numero} comprobado - ¡PREMIADO!")
                else:
                    self.actualizar_barra_estado(f"Número {numero} comprobado - Sin premio")

            except Exception as e:
                self.agregar_texto(self.resultado_individual, f"❌ Error: {str(e)}")
                self.actualizar_barra_estado("Error al comprobar número")

        threading.Thread(target=tarea, daemon=True).start()

    def comprobar_multiple(self):
        """Comprueba múltiples números"""
        numeros_texto = self.entrada_multiple.get().strip()

        if not numeros_texto:
            messagebox.showwarning("Advertencia", "Por favor, introduce al menos un número")
            return

        try:
            numeros = [n.strip() for n in numeros_texto.split(",")]
            if not numeros:
                raise ValueError("No se pudieron procesar los números")

        except Exception as e:
            messagebox.showerror("Error", f"Error al procesar los números: {str(e)}")
            return

        self.limpiar_texto(self.resultado_multiple)
        self.actualizar_barra_estado(f"Comprobando {len(numeros)} números...")

        def tarea():
            try:
                premiados = 0
                for i, numero in enumerate(numeros, 1):
                    self.agregar_texto(
                        self.resultado_multiple,
                        f"\n{'='*60}\nNúmero {i}/{len(numeros)}: {numero.zfill(5)}\n{'='*60}"
                    )

                    # Capturar la salida
                    import io
                    from contextlib import redirect_stdout

                    f = io.StringIO()
                    with redirect_stdout(f):
                        resultado = comprobar_numero_navidad(numero)

                    salida = f.getvalue()
                    self.agregar_texto(self.resultado_multiple, salida)

                    if resultado:
                        premiados += 1

                # Resumen final
                self.agregar_texto(
                    self.resultado_multiple,
                    f"\n{'='*60}\n📊 RESUMEN FINAL\n{'='*60}"
                )
                self.agregar_texto(
                    self.resultado_multiple,
                    f"Total comprobados: {len(numeros)}"
                )
                self.agregar_texto(
                    self.resultado_multiple,
                    f"Premiados: {premiados}"
                )
                self.agregar_texto(
                    self.resultado_multiple,
                    f"Sin premio: {len(numeros) - premiados}"
                )

                self.actualizar_barra_estado(
                    f"✅ Comprobación completada: {premiados}/{len(numeros)} premiados"
                )

            except Exception as e:
                self.agregar_texto(self.resultado_multiple, f"\n❌ Error: {str(e)}")
                self.actualizar_barra_estado("Error al comprobar números")

        threading.Thread(target=tarea, daemon=True).start()

    def iniciar_monitoreo(self):
        """Inicia el monitoreo automático"""
        numeros_texto = self.entrada_monitoreo.get().strip()

        if not numeros_texto:
            messagebox.showwarning("Advertencia", "Por favor, introduce números a monitorear")
            return

        try:
            numeros = [n.strip() for n in numeros_texto.split(",")]
            intervalo = int(self.intervalo_var.get())
            if intervalo < 1:
                raise ValueError("El intervalo debe ser mayor a 0")

        except ValueError as e:
            messagebox.showerror("Error", f"Intervalo no válido: {str(e)}")
            return

        self.monitoreando = True
        self.btn_iniciar_monitoreo.config(state='disabled')
        self.btn_detener_monitoreo.config(state='normal')
        self.limpiar_texto(self.resultado_monitoreo)

        sonido = self.sonido_var.get()

        self.agregar_texto(self.resultado_monitoreo, "="*60)
        self.agregar_texto(self.resultado_monitoreo, "🔄 MODO MONITOREO AUTOMÁTICO")
        self.agregar_texto(self.resultado_monitoreo, "="*60)
        self.agregar_texto(
            self.resultado_monitoreo,
            f"📋 Números: {', '.join([n.zfill(5) for n in numeros])}"
        )
        self.agregar_texto(self.resultado_monitoreo, f"⏱️  Intervalo: {intervalo} segundos")
        self.agregar_texto(self.resultado_monitoreo, f"🔊 Sonido: {'Activado' if sonido else 'Desactivado'}")
        self.agregar_texto(self.resultado_monitoreo, "="*60)

        def tarea_monitoreo():
            import time
            iteracion = 1
            numeros_premiados_encontrados = set()

            while self.monitoreando:
                try:
                    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    self.agregar_texto(
                        self.resultado_monitoreo,
                        f"\n🔍 Comprobación #{iteracion} - {timestamp}"
                    )
                    self.agregar_texto(self.resultado_monitoreo, "-" * 60)

                    resultados = obtener_resultados_completos()

                    if resultados is None:
                        self.agregar_texto(
                            self.resultado_monitoreo,
                            f"⚠️  Error al obtener resultados. Reintentando en {intervalo}s..."
                        )
                    else:
                        for numero in numeros:
                            numero_formateado = numero.strip().zfill(5)
                            numero_sin_ceros = str(int(numero_formateado))
                            premio = resultados.get(numero_sin_ceros, 0)

                            if isinstance(premio, str):
                                premio = int(premio)

                            if premio > 0 and numero_formateado not in numeros_premiados_encontrados:
                                # ¡Premio encontrado!
                                numeros_premiados_encontrados.add(numero_formateado)

                                if sonido:
                                    reproducir_sonido_notificacion('premio')

                                self.agregar_texto(self.resultado_monitoreo, "\n" + "="*60)
                                self.agregar_texto(
                                    self.resultado_monitoreo,
                                    "🎉 ¡¡¡PREMIO ENCONTRADO!!!"
                                )
                                self.agregar_texto(self.resultado_monitoreo, "="*60)
                                self.agregar_texto(
                                    self.resultado_monitoreo,
                                    f"🎫 Número: {numero_formateado}"
                                )
                                self.agregar_texto(
                                    self.resultado_monitoreo,
                                    f"💰 Premio: {premio:,} € por décimo".replace(',', '.')
                                )
                                self.agregar_texto(self.resultado_monitoreo, "="*60 + "\n")

                            elif premio > 0:
                                self.agregar_texto(
                                    self.resultado_monitoreo,
                                    f"✓ {numero_formateado}: Ya registrado - {premio:,} €".replace(',', '.')
                                )
                            else:
                                self.agregar_texto(
                                    self.resultado_monitoreo,
                                    f"○ {numero_formateado}: Sin premio (aún)"
                                )

                        if numeros_premiados_encontrados:
                            self.agregar_texto(
                                self.resultado_monitoreo,
                                f"\n📊 Premios encontrados: {len(numeros_premiados_encontrados)}/{len(numeros)}"
                            )

                    if self.monitoreando:
                        self.agregar_texto(
                            self.resultado_monitoreo,
                            f"\n⏳ Esperando {intervalo} segundos..."
                        )
                        self.actualizar_barra_estado(
                            f"Monitoreo activo - Iteración {iteracion} - Próxima en {intervalo}s"
                        )

                        # Esperar con chequeo para permitir cancelación
                        for _ in range(intervalo):
                            if not self.monitoreando:
                                break
                            time.sleep(1)

                        iteracion += 1

                except Exception as e:
                    self.agregar_texto(self.resultado_monitoreo, f"\n❌ Error: {str(e)}")
                    break

            # Monitoreo detenido
            self.agregar_texto(self.resultado_monitoreo, "\n" + "="*60)
            self.agregar_texto(self.resultado_monitoreo, "🛑 Monitoreo detenido")
            self.agregar_texto(self.resultado_monitoreo, "="*60)

            if numeros_premiados_encontrados:
                self.agregar_texto(
                    self.resultado_monitoreo,
                    "\n🎉 Números premiados encontrados:"
                )
                for num in numeros_premiados_encontrados:
                    self.agregar_texto(self.resultado_monitoreo, f"  • {num}")

            self.actualizar_barra_estado("Monitoreo detenido")
            self.btn_iniciar_monitoreo.config(state='normal')
            self.btn_detener_monitoreo.config(state='disabled')

        self.hilo_monitoreo = threading.Thread(target=tarea_monitoreo, daemon=True)
        self.hilo_monitoreo.start()

    def detener_monitoreo(self):
        """Detiene el monitoreo automático"""
        self.monitoreando = False
        self.actualizar_barra_estado("Deteniendo monitoreo...")


def main():
    """Función principal para ejecutar la GUI"""
    root = tk.Tk()
    app = LoteriaNavidadGUI(root)
    root.mainloop()


if __name__ == "__main__":
    main()
