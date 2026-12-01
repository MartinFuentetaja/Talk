# Fisikatik sendagaietara · De la física a los medicamentos

Web de las dos charlas (3º ESO y 2º Bachillerato) con participación en directo de los alumnos.

| Archivo | Qué es |
|---|---|
| `index.html` | La presentación (tú la proyectas) |
| `jokoa.html?r=eso` / `?r=bach` | Juego de docking en el móvil, con clasificación en directo |
| `lehiaketa.html?r=eso` | Concurso por equipos desde el móvil |
| `galderak.html?r=bach` | Preguntas anónimas para la ronda final |
| `js/firebase-config.js` | Datos de tu proyecto de Firebase (paso 2) |
| `database.rules.json` | Reglas de seguridad de la base de datos (paso 2) |
| `img/` | Fotos (ver paso 5) |

---

## 1. Ensayar en casa (sin configurar nada)

En esta carpeta:

```bash
python3 -m http.server 8000
```

Abre http://localhost:8000. Sin Firebase la web va en **modo ensayo**: todo funciona en directo, pero solo entre pestañas de tu navegador. Abre `index.html` en una pestaña y `jokoa.html`, `lehiaketa.html` o `galderak.html` en otras para hacer de alumno.

Teclas: `→`/`←` avanzar y retroceder · `N` notas · `G` guion · `F` pantalla completa · `Esc` inicio.

## 2. Firebase: el directo de verdad (≈15 min, gratis)

1. Entra en https://console.firebase.google.com y crea un proyecto (Analytics no hace falta).
2. **Build → Realtime Database → Create database.** Ubicación: Europa (`europe-west1`). Empieza en *locked mode*.
3. **Build → Authentication → Get started → Sign-in method.** Activa **Anonymous** y **Email/Password**.
4. **Authentication → Users → Add user**: tu email y una contraseña. Es la cuenta de ponente.
5. **Realtime Database → Rules**: pega el contenido de `database.rules.json`, cambia `CAMBIA_ESTO@ejemplo.com` por el email del paso 4 y pulsa **Publish**. La regla admite varios ponentes: cambia `OTRA_PERSONA@ejemplo.com` por el email de otra persona (y créale su usuario en el paso 4), o borra `|| auth.token.email === 'OTRA_PERSONA@ejemplo.com'` si solo vas a ser tú. Para añadir más, repite `|| auth.token.email === '...'`. Escribe los emails en minúsculas.
6. **Project settings (⚙) → General → Your apps → Web (`</>`)**: registra una app y copia el objeto `firebaseConfig` en `js/firebase-config.js`. Comprueba que incluye `databaseURL`.
7. **Authentication → Settings → Authorized domains**: añade el dominio donde publiques (por ejemplo `tuusuario.github.io` o tu dominio propio).

La `apiKey` de Firebase no es secreta: se publica en todas las webs que usan Firebase. La seguridad la ponen las reglas del paso 5:
- Los alumnos solo pueden escribir su propia respuesta, su propia puntuación y preguntas nuevas, con longitud limitada.
- Solo tu cuenta puede cambiar de pregunta, sumar puntos o borrar.

**Las charlas son privadas:** la portada (`index.html`) es pública, pero al abrir una charla (`#eso-…`, `#bach-…`) se pide entrar con una cuenta cuyo email esté en la regla del paso 5. Las páginas de los alumnos (`jokoa`, `lehiaketa`, `galderak`) siguen abiertas para que entren con el QR. El navegador recuerda la sesión. Arriba a la derecha, un indicador muestra **PONENTE** (verde) o **ANÓNIMO** (amarillo).

Ojo: esto impide que los alumnos vean las diapositivas desde la web, pero el código sigue siendo público en el repositorio de GitHub. Para ocultarlo del todo habría que hacer privado el repositorio, y GitHub Pages con repositorio privado es de pago.

Si el centro bloquea Firebase, la pantalla de acceso ofrece «Continuar sin directo» al cabo de unos segundos.

## 3. Publicar en GitHub Pages (gratis)

1. Crea un repositorio **público** en GitHub, por ejemplo `charlas`.
2. Sube el contenido de esta carpeta (no la carpeta en sí):

```bash
git init && git add . && git commit -m "Charlas"
```

```bash
git branch -M main && git remote add origin https://github.com/TU_USUARIO/charlas.git && git push -u origin main
```

3. En GitHub: **Settings → Pages → Deploy from a branch → `main` / `(root)`**. En un minuto estará en `https://TU_USUARIO.github.io/charlas/`.

## 4. Dominio propio (opcional)

Cómpralo en cualquier registrador (`.eus`, `.com`…). Después:
- En GitHub: **Settings → Pages → Custom domain**, escribe el dominio y activa **Enforce HTTPS**.
- En tu registrador, sigue las instrucciones de GitHub: registros `A` a las IP de GitHub Pages para el dominio raíz, o un `CNAME` a `TU_USUARIO.github.io` para un subdominio.
- Añade el dominio en Firebase (paso 2.7).

La propagación DNS y el certificado HTTPS pueden tardar horas. **Si no está listo el jueves, usa la dirección de github.io para el viernes**: los QR se generan solos con la dirección desde la que abras la presentación.

## 5. Fotos (`img/`)

| Archivo | Contenido | Crédito |
|---|---|---|
| `dipc.jpg` | Edificio del DIPC | Luistxo, CC BY-SA 3.0 (Wikimedia Commons) |
| `ibm-quantum.jpg` | IBM Quantum System Two, Donostia | Íñigo Sierra, Irekia / Eusko Jaurlaritza, CC BY 4.0 |
| `hawking.jpg` | Stephen Hawking en gravedad cero (2007) | Jim Campbell/Aero-News Network (via NASA), CC BY 3.0 |
| `unzue.jpg` | Juan Carlos Unzué | Xavier Rondón Medina, CC BY-SA 2.0 |
| `bidea-1.jpg` … `bidea-5.jpg` | Tus fotos: bachillerato, grado, máster, doctorado y una de «¿y después?» | — |
| `sim/` | Tus imágenes y vídeo de la simulación (ya convertidos: JPG 16:9 y MP4 de 8 MB) | — |

Los originales de `img/Simulation_Images/` (incluido el vídeo de 60 MB) no se suben a GitHub: están en `.gitignore`.

Si falta una foto, la diapositiva muestra un recuadro con el nombre del archivo que falta. Los créditos se editan en `js/talk.js` (constante `CREDITS`). El horario de «Un día normal» está en la constante `DAY` del mismo archivo.

## 6. El día de la charla

1. Abre la presentación desde la dirección pública, no desde `localhost`, para que los QR apunten bien.
2. Inicia sesión como ponente (barra inferior).
3. Pulsa **Borrar** en la clasificación, el concurso y las preguntas para vaciar los ensayos.
4. Pregunta al profesor si los alumnos pueden usar el móvil o los portátiles del centro, y comprueba la wifi.
5. Plan B: todo funciona también sin dispositivos (mano alzada, papelitos y la ruleta de preguntas).
