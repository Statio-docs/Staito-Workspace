# Docs Admin MVP

A Notion-style documentation authoring system with hierarchical page management and markdown support.

## Features

✅ **Hierarchical Page Management**

- Create, edit, delete, and move pages
- Unlimited nesting depth
- Parent-child relationships
- Automatic cascading deletion

✅ **Markdown Editor**

- Live preview
- Notion-style slash commands (/, ##, etc.)
- Support for headings, lists, code blocks, links, and formatting
- Keyboard navigation in command menu

✅ **Data Persistence**

- Auto-save to LocalStorage
- Loads previous state on refresh
- Maintains page tree structure

✅ **Validation**

- Prevents empty titles
- Prevents duplicate sibling titles
- Circular reference prevention
- Timestamps for all pages

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Vitest** - Testing framework
- **marked** - Markdown parsing
- **LocalStorage** - Data persistence

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

### Run Tests

```bash
npm test
```

### Build for Production

```bash
npm run build
```

## Project Structure

```
client/
├── src/
│   ├── components/          # React UI components
│   │   ├── PageTreeView.tsx    # Hierarchical page tree
│   │   ├── MarkdownEditor.tsx  # Editor with slash commands
│   │   └── Navigation.tsx      # Breadcrumbs and child pages
│   ├── lib/                 # Business logic
│   │   ├── PageManager.ts      # Page CRUD operations
│   │   ├── LocalStorageAdapter.ts  # Persistence layer
│   │   ├── MarkdownParser.ts   # Markdown rendering
│   │   └── SlashCommands.ts    # Command definitions
│   ├── types/               # TypeScript definitions
│   │   └── page.ts
│   ├── test/                # Test utilities
│   │   └── utils.ts
│   └── App.tsx              # Main application
└── tests/                   # Test files (110 tests)
```

## Usage

### Creating Pages

1. Click "New Page" to create a root-level page
2. Select a page and click "New Page" to create a child page
3. Enter a title when prompted

### Editing Content

1. Select a page from the tree
2. Type in the editor (left pane)
3. See live preview (right pane)
4. Changes auto-save

### Slash Commands

Type `/` at the start of a line to open the command menu:

- `/h1`, `/h2`, `/h3` - Headings
- `/bullet-list`, `/numbered-list`, `/todo-list` - Lists
- `/code-block`, `/quote`, `/divider` - Blocks
- `/bold`, `/italic`, `/inline-code`, `/link` - Formatting

Use arrow keys to navigate, Enter to select, Escape to close.

### Managing Pages

- **Rename**: Select page → Click "Rename"
- **Delete**: Select page → Click "Delete" (deletes children too)
- **Navigate**: Click page in tree or breadcrumbs

## Testing

The project has comprehensive test coverage:

- **110 tests** across 5 test suites
- Unit tests for all business logic
- Integration tests for storage
- Edge case coverage

Run tests with:

```bash
npm test          # Run once
npm run test:watch  # Watch mode
npm run test:ui     # UI mode
```

## Architecture

### Core Components

**PageManager** - Manages page CRUD operations, validation, and tree structure

- Create, read, update, delete pages
- Move pages between parents
- Prevent circular references
- Validate titles and prevent duplicates

**LocalStorageAdapter** - Handles data persistence

- Save/load page tree
- Error handling for storage failures
- JSON serialization

**MarkdownParser** - Renders markdown to HTML

- Uses `marked` library
- Graceful error handling
- Supports all standard markdown

**SlashCommands** - Command system for quick formatting

- 14 predefined commands
- Filtering and keyboard navigation
- Smart cursor positioning

### Data Flow

```
User Action → App Component → PageManager → LocalStorage
                    ↓
            UI Components (PageTree, Editor, Navigation)
```

All state changes trigger:

1. PageManager operation
2. Persistence to LocalStorage
3. UI refresh

## License

MIT
