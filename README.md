# Mario Auletta, player one

Il mio profilo personale in versione giocabile, pubblicato su **[marioauletta.it](https://marioauletta.it)**.

- **`/`** un livello platform in pixel art (Sarno al tramonto, il Vesuvio sullo sfondo) dove ogni cartello è una tappa della mia carriera, con bug da schiacciare, skill da raccogliere e un boss finale. Sotto, la scheda personaggio: missioni, inventario, trofei e contatti.
- **`/classic`** la versione classica: una tessera personale con fronte e retro, QR code e percorso.

Fatto con **Angular 22** (componenti standalone, signals, zoneless), **TypeScript** e **SCSS**. Nessun backend: è un sito statico.

## Avvio

Serve Node 22 o più recente.

```bash
npm install
npm start          # http://localhost:4200
npm run build      # build di produzione in dist/mario-auletta-angular/browser
npm test           # test con Vitest (in watch; una sola volta: npm test -- --watch=false)
```

A ogni push su `main` e a ogni pull request GitHub Actions (`.github/workflows/ci.yml`) controlla formattazione, test e build.

## Struttura

```
src/
  index.html                 meta tag, anteprima social (Open Graph)
  styles.scss                token di colore, tipografia, finestre RPG
  app/
    app.routes.ts            / e /classic (caricata solo quando serve)
    data/profile.ts          TUTTI i contenuti: esperienze, skill, trofei, contatti
    home/home.ts             pagina principale: gioco + scheda
    game/
      game.ts|html|scss      schermo di gioco, HUD, menu, scelta personaggio, comandi
      game.store.ts          stato condiviso (signals) tra motore e interfaccia
      engine/
        game-engine.ts       fisica, nemici, boss, disegno sul canvas 320x180
        level.ts             cartelli, piattaforme, buche, skill, nemici
        characters.ts        i tre personaggi pixel 16x24 e le loro pose
        sfx.ts               effetti sonori chiptune con Web Audio
        pixel-font.ts        font 3x5 per le scritte nel gioco
    sheet/                   scheda personaggio, missioni, inventario, trofei, contatti
    shared/hero-sprite.ts    personaggio animato riutilizzabile (scelta e ritratto)
    classic/                 versione classica con tessera, guilloche e QR
public/                      immagine social, favicon, _redirects per Netlify
```

## Aggiornare i contenuti

Quasi sempre basta modificare **`src/app/data/profile.ts`**: le sezioni della scheda si generano da lì.
Le tappe del gioco (testi dei cartelli) stanno in **`src/app/game/engine/level.ts`**.

## Il gioco

| Comando | Tastiera | Tasti a schermo |
|---|---|---|
| Muoversi | ← → oppure A D | ◀ ▶ |
| Saltare | Spazio, ↑ oppure W | ▲ |
| Scegliere il personaggio | ← → e Invio | ◀ ▶ e ▲ |

Personaggi: **normale** (4 vite), **programmatore** (doppio salto da subito), **sportivo** (più veloce, salta più in alto).
Skill: TypeScript (doppio salto), C (vita extra), RxJS (invincibile per 8 s), Angular (velocità).
Il record resta salvato nel browser. C'è anche un codice segreto.

## Deploy

Il file `netlify.toml` dice a Netlify come fare la build. Due strade:

1. **Da GitHub (consigliata):** su Netlify, *Project configuration → Build & deploy → Link repository*, scegli questo repo. Ogni `git push` su `main` pubblica il sito da solo.
2. **A mano:** `npm run build`, poi trascina la cartella `dist/mario-auletta-angular/browser` nella pagina *Deploys* del progetto.

Il dominio `marioauletta.it` è su Register.it: record `A @ 75.2.60.5` e `CNAME www → marioauletta.netlify.app`.
