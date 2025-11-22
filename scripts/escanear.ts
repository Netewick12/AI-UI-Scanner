// scripts/escanear.ts

import axios from 'axios';
import fs from 'fs';
import path from 'path';

// 1. Configuración: ¿Dónde está la imagen y a quién llamamos?
const RUTA_IMAGEN = path.join(process.cwd(), 'capturas', 'pruebaapp.jpg');
const URL_OLLAMA = 'http://localhost:11434/api/generate';

async function iniciarEscaneo() {
    console.log("🔵 1. Iniciando escáner de UI...");

    // Verificamos que la imagen exista
    if (!fs.existsSync(RUTA_IMAGEN)) {
        console.error(`❌ ERROR: No encuentro la imagen en: ${RUTA_IMAGEN}`);
        console.error("Asegúrate de que el archivo se llame 'juego.png' y esté en la carpeta 'capturas'.");
        return;
    }

    // 2. Preparamos la imagen (Convertir a Base64)
    // Las IAs no leen archivos directos, leen código en base64
    const archivoBuffer = fs.readFileSync(RUTA_IMAGEN);
    const imagenBase64 = archivoBuffer.toString('base64');
    console.log("🟢 2. Imagen procesada correctamente.");

    // 3. Escribimos la carta (Prompt) para la IA
    // Aquí es donde le pedimos que actúe como un QA
    const miPrompt = `
        You are a UI Automation Expert looking at a mobile casino game screenshot.
        Your goal is to identify the coordinates of the main interactive elements.
        
        Please identify the location of:
        1. The "Spin" button (circular button with arrows).
        2. The "Balance" or "Money" display.
        3. The "Bet" configuration button.

        Response format: JSON with a list of elements. 
        For each element provide: "name" and "box_2d" [ymin, xmin, ymax, xmax] (scale 0-1000).
        DO NOT add explanations. JUST THE JSON.
    `;

    console.log("🧠 3. Enviando imagen a Ollama (Llava)... Esto puede tardar unos segundos.");

    try {
        // 4. Hacemos la llamada al servidor local de Ollama
        const respuesta = await axios.post(URL_OLLAMA, {
            model: "llava",    // El modelo que descargaste
            prompt: miPrompt,  // Lo que le pedimos
            images: [imagenBase64], // La foto
            stream: false,     // Queremos la respuesta entera, no palabra por palabra
            format: "json"     // Forzamos a que nos responda en formato de datos
        });

        // 5. Mostramos el resultado
        console.log("✨ ¡Análisis Completado! ✨");
        console.log("------------------------------------------------");
        console.log(respuesta.data.response);
        console.log("------------------------------------------------");
        
        // Guardamos el resultado en un archivo para verlo mejor
        fs.writeFileSync('resultado_mapa.json', respuesta.data.response);
        console.log("📁 Guardado en 'resultado_mapa.json'");

    } catch (error) {
        console.error("❌ Ocurrió un error al hablar con la IA:");
        console.error(error);
    }
}

// Ejecutar la función
iniciarEscaneo();