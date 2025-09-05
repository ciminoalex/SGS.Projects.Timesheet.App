# SGS Projects Timesheet App

Un'applicazione Angular per la gestione dei timesheet con interfaccia italiana e integrazione API.

## Caratteristiche

- **Localizzazione italiana**: Formato data DD/MM/YYYY e interfaccia in italiano
- **Gestione timesheet**: Creazione, modifica, duplicazione ed eliminazione dei timesheet
- **Riepilogo settimanale**: Visualizzazione dei timesheet organizzati per giorno della settimana
- **Styling weekend**: Sabato e domenica evidenziati con colori grigi
- **Integrazione API**: Connessione completa con l'API backend per la gestione dei dati

## Tecnologie utilizzate

- **Angular 18**: Framework frontend
- **Angular Material**: Componenti UI
- **TypeScript**: Linguaggio di programmazione
- **SCSS**: Styling
- **RxJS**: Gestione dello stato reattivo

## Struttura del progetto

```
├── api/                           # Documentazione API Swagger
├── timesheet-app/                 # Applicazione Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/               # Servizi API generati
│   │   │   ├── core/              # Servizi core dell'applicazione
│   │   │   ├── features/          # Componenti delle funzionalità
│   │   │   │   ├── timesheet-form/    # Form per timesheet
│   │   │   │   ├── weekly-summary/    # Riepilogo settimanale
│   │   │   │   └── top-bar/           # Barra superiore
│   │   │   └── shared/            # Componenti condivisi
│   │   └── styles.scss            # Stili globali
│   ├── package.json
│   └── angular.json
└── README.md
```

## Funzionalità implementate

### 1. Localizzazione italiana
- Formato data italiano (DD/MM/YYYY) nel date picker
- Interfaccia utente completamente in italiano
- Configurazione locale `it-IT` per Angular Material

### 2. Gestione timesheet
- Form completo per inserimento/modifica timesheet
- Autocompletamento clienti con ricerca
- Selezione progetti e attività in cascata
- Validazione campi obbligatori
- Gestione errori e feedback utente

### 3. Riepilogo settimanale
- Visualizzazione timesheet organizzati per giorno
- Styling differenziato per weekend (sabato/domenica in grigio)
- Azioni rapide: modifica, duplica, elimina
- Aggiornamento automatico dei dati

### 4. Integrazione API
- Servizi generati automaticamente da Swagger
- Gestione completa CRUD per timesheet
- Lookup per clienti, progetti e attività
- Gestione errori e stati di caricamento

## Installazione e avvio

```bash
# Clona il repository
git clone https://github.com/ciminoalex/SGS.Projects.Timesheet.App.git

# Naviga nella directory dell'app
cd SGS.Projects.Timesheet.App/timesheet-app

# Installa le dipendenze
npm install

# Avvia il server di sviluppo
npm run start
```

L'applicazione sarà disponibile su `http://localhost:4200`

## Configurazione API

L'applicazione è configurata per connettersi all'API backend su `https://localhost:7226`. 
La configurazione può essere modificata in `src/app/app.config.ts`.

## Contributi

Per contribuire al progetto:

1. Fork del repository
2. Crea un branch per la tua feature (`git checkout -b feature/nome-feature`)
3. Commit delle modifiche (`git commit -m 'Aggiungi nuova feature'`)
4. Push al branch (`git push origin feature/nome-feature`)
5. Apri una Pull Request

## Licenza

Questo progetto è proprietario di SGS Projects.
