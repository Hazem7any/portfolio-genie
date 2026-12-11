# System architecture & modeling — current implementation

## Architectural boundaries
- Browser: React editor, React Router, theme and language contexts, IndexedDB/localStorage, preview iframe, HTML download.
- Vercel: built static site and `api/` Node functions wrapping same Express app.
- External: Google Gemini via backend, public GitHub API via browser.
- No centralized SQL/NoSQL hosted database. IndexedDB stores a single document-like aggregate in `PortfolioGenieDrafts`, object store `drafts`, key `portfolio`. Browser storage is not a shared database.

## Use case diagram (Mermaid flow)
```mermaid
flowchart LR
    User((Portfolio creator)) --> A[Choose theme]
    User --> B[Edit profile and skills]
    User --> C[Add or import projects]
    User --> D[Ask AI for suggestions]
    User --> E[Preview and export HTML]
    C --> GitHub[(Public GitHub API)]
    D --> Backend[Express API]
    Backend --> Gemini[(Gemini)]
```

## Logical ER diagram for document-like local data (not SQL tables)
```mermaid
erDiagram
    DRAFT ||--|| PROFILE : contains
    DRAFT ||--o{ PROJECT : has
    DRAFT ||--o{ EXPERIENCE_ENTRY : has
    DRAFT {
      string theme
      string about
      string experience
    }
    PROFILE {
      string name
      string title
      string email
      string github
      string skills
      string headline
      string intro
      string specialty
    }
    PROJECT {
      string id
      string title
      string description
      string tech
      string link
      string github
      string images
    }
    EXPERIENCE_ENTRY {
      string id
      string title
      string company
      string period
      string description
    }
```
Physical schema: IndexedDB database `PortfolioGenieDrafts`, version 1, object store `drafts` (no autoIncrement), key `'portfolio'`, value JSON-like `PortfolioData`. Fallback localStorage key `'portfolio-data'` for smaller drafts (<1,400,000 characters). IDs are generated locally; there are no SQL joins or server-side normalized tables. Data is deserialized to the typed `PortfolioData` shape in `src/types/portfolio.ts`; schema validation on legacy drafts is limited and should be strengthened before a long-lived public release.

## Data flow context-level
```mermaid
flowchart LR
    Person((User)) --> Editor[Portfolio Genie client]
    Editor <--> Draft[(IndexedDB browser draft)]
    Editor --> Api[Express JSON API]
    Api --> Gemini[Gemini service]
    Gemini --> Api
    Api --> Editor
    Editor --> Github[GitHub public API]
    Github --> Editor
    Editor --> Export[Standalone HTML download]
```

## Data flow detailed: AI text
```mermaid
flowchart TD
    A[User enters real details] --> B[Client validates basic inputs]
    B --> C[POST /api/ai/description,about,hero,skills]
    C --> D[Express trims and validates]
    D --> E{Key configured?}
    E -- No --> X[503 AI_NOT_CONFIGURED]
    E -- Yes --> F[Server prompts Gemini]
    F --> G{Valid provider result?}
    G -- No --> Y[Controlled 4xx/5xx error]
    G -- Yes --> H[Return candidate suggestions]
    H --> I[User reviews and explicitly applies]
```

## Sequence diagram: AI generation
```mermaid
sequenceDiagram
    actor User
    participant UI as React UI
    participant API as Express API
    participant G as Gemini
    User->>UI: Request copy suggestion
    UI->>API: POST /api/ai/hero + supplied facts
    API->>API: Validate lengths, key, rate guard
    API->>G: generateContent via server secret
    alt provider success and valid format
      G-->>API: candidate text
      API-->>UI: AI suggestion JSON
      UI-->>User: Show selectable suggestion
      User->>UI: Apply selected text
    else failure
      G-->>API: error / empty / timeout
      API-->>UI: controlled error code
      UI-->>User: Explanation; preserve existing text
    end
```

## Activity diagram: build a portfolio
```mermaid
flowchart TD
    A[Open site] --> B[Select theme]
    B --> C[Edit profile]
    C --> D[Add projects + optional public import]
    D --> E[Write about + experiences]
    E --> F[Review live preview]
    F --> G{Need edits?}
    G -- Yes --> C
    G -- No --> H[Download standalone HTML]
    H --> I[Open file in browser]
```

## State diagram: AI request
```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Loading: Generate
    Loading --> Suggested: Valid AI response
    Loading --> Error: Network/provider/format failure
    Suggested --> Applied: User accepts
    Suggested --> Idle: Discard
    Error --> Idle: Retry/edit
    Applied --> Idle: Edit again
```

## Class/domain type diagram (TypeScript interfaces, not OO runtime classes)
```mermaid
classDiagram
    class PortfolioData {
      Profile profile
      Project[] projects
      ExperienceEntry[] experienceItems
      string about
      ThemeName theme
    }
    class Profile { string name; string title; string skills; string headline; string intro }
    class Project { string id; string title; string description; string tech; string images }
    class ExperienceEntry { string id; string title; string company; string period }
    PortfolioData "1" *-- "1" Profile
    PortfolioData "1" *-- "0..*" Project
    PortfolioData "1" *-- "0..*" ExperienceEntry
```

## Component diagram
```mermaid
flowchart TD
    App[React App] --> Builder[Builder steps]
    App --> Context[Theme + Language Contexts]
    Builder --> Hook[usePortfolio]
    Builder --> Preview[Live iframe Preview]
    Builder --> Client[AI Service]
    Hook --> Browser[(IndexedDB)]
    Client --> API[Express routes]
    API --> Gemini[(Gemini)]
    Builder --> Export[HTML renderer/exportHtml]
```

## Deployment diagram
```mermaid
flowchart LR
    Device[Visitor browser] --> Edge[Vercel static deployment]
    Device --> Functions[Vercel Node serverless functions + Express]
    Functions --> Google[(Gemini API)]
    Device --> GitHub[(GitHub public REST API)]
    Device <--> Data[(Browser IndexedDB)]
    Device --> Download[Standalone portfolio.html]
```

Do not label Vercel API functions as a long-running local server. Docker is an excluded deployment choice; no container runtime is asserted. Mermaid diagrams should be rendered/exported as evidence for the final PDF/slide pack and reviewed against the actual code before academic signoff.
