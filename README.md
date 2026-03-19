# Brave Search MCP Server

A Model Context Protocol (MCP) server that provides a web search tool using the Brave Search API. This server is designed to be used with MCP-compatible clients (like Cursor, Claude Desktop, or custom AI agents) to give them real-time web search capabilities.

## Features

- **Web Search**: Exposes a `brave_web_search` tool to search the web.
- **Auto-Authentication**: Reads the Brave API key from a `.env` file, so you don't need to configure environment variables in your IDE or MCP client globally.
- **Configurable Search**: Supports search parameters like result count, region filters (`country`), language filters (`search_lang`, `ui_lang`), and time-based filtering (`freshness`).

## Prerequisites

- Node.js installed
- A Brave Search API Key (Data for Search plan)

## Setup and Installation

1. **Navigate to the directory:**
   ```bash
   cd /mnt/merged_ssd/MCP/brave-search
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure the API Key:**
   The server expects a `.env` file in the root directory (`/mnt/merged_ssd/MCP/brave-search/.env`) with your API key:
   ```env
   BRAVE_API_KEY=your_api_key_here
   ```
   *(Note: This file is ignored by git to protect your credentials.)*

4. **Build the server:**
   ```bash
   npm run build
   ```

## Usage in MCP Clients

To use this server in an MCP-compatible client (like Cursor or VS Code), add it to your MCP configuration. 

Because the server handles its own environment variables via `dotenv`, you only need to provide the execution command.

**Configuration:**
- **Command**: `node`
- **Arguments**: `/mnt/merged_ssd/MCP/brave-search/build/index.js`
- **Type**: `stdio`

## Available Tools

### `brave_web_search`
Searches the web and returns a JSON array of results.

**Arguments:**
- `query` (string, required): The search query.
- `count` (number, optional): Number of results to return (1-10, default is 5).
- `country` (string, optional): 2-letter country code (e.g., 'US', 'GB').
- `search_lang` (string, optional): ISO language code.
- `freshness` (string, optional): Filter by age of discovery. Supports shortcuts like `pd` (past day), `pw` (past week), `pm` (past month), `py` (past year).

**Returns:**
An array of objects containing `title`, `url`, `description`, `age` (if available), and `siteName`.
