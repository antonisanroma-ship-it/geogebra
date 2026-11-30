# GeoGebra Mates (PWA)

Estructura:
- `index.html` — pàgina principal (login + alumne + admin)
- `manifest.webmanifest`, `sw.js`, `icons/` — instal·lable (Android/iPhone)
- `js/firebase.js` (config), `js/app.js` (login + problemes), `js/admin.js` (panell admin)
- `css/style.css` — estil mòbil
- `firestore.rules` — regles de seguretat (cal enganxar-les a Firebase)
- `vercel.json`

## Posada en marxa
1. **GitHub**: crea un repo i puja'n tot el contingut d'aquesta carpeta.
2. **Vercel**: Add New → Project → importa el repo. Framework: *Other*. Sense build. Deploy.
3. **Firebase → Authentication → Settings → Authorized domains**: afegeix el domini de Vercel (p. ex. `el-teu-projecte.vercel.app`).
4. **Firebase → Firestore Database**: crea la base de dades i, a *Rules*, enganxa `firestore.rules` i publica.
5. Entra com a `antoni.sanroma@institutmatadepera.cat` → pestanya **Admin**: posa l'ID del material GeoGebra i afegeix problemes.

## Com es comprova un problema
A l'applet GeoGebra crea un objecte (p. ex. un booleà `ok = Distance(A,B)==5`). Al problema, posa'n el nom a «Objecte a comprovar».
Si el camp «Resposta numèrica» està buit, es considera resolt quan l'objecte val `true`; si no, quan el seu valor coincideix amb la resposta (±0,01).

## Instal·lar al mòbil
- Android (Chrome): menú → «Instal·la l'aplicació».
- iPhone (Safari): Compartir → «Afegeix a la pantalla d'inici».

## Limitació
La comprovació es fa al navegador; un alumne tècnic podria falsejar el resultat. Per a ús de classe és suficient.
