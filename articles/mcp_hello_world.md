# Mastering Hello World with MCP: Build Your First AI "USB-C" Port in 5 Minutes

This guide provides a step-by-step approach to building your first Model Context Protocol (MCP) server, enabling your AI to interact with the real world securely.

## Summary

Imagine if every time you bought a new electronic device, you had to buy a brand-new, proprietary power cable. That was the state of AI integration—until **Model Context Protocol (MCP)** arrived. MCP acts like the **USB-C port for AI models**. It provides a universal standard to connect Large Language Models (LLMs) to your local files, databases, and APIs without rewriting integration logic for every different AI provider.

In this guide, we will build a "Hello World" MCP server that allows an AI assistant to fetch mocked stock prices for symbols like **SPY** or **AAPL**.

📣 This guide is part of the [SkillHunt User Guides](https://skillhunt.codrixtech.com/) series — your go-to collection of practical, beginner-friendly tutorials.

## 🧠 Core Concepts: The MCP Architecture

- **MCP Host:** The AI application (like Claude Desktop or an IDE) that wants to use the tool.
- **MCP Server:** A small program (which we will write) that exposes specific tools or data.
- **Tools:** The actual functions the AI can call (e.g., `get_stock_price`).

## ⚙️ Setting Up Your Environment

We will use version 2 of the official **MCP Python SDK**. Its `MCPServer` class is the quickest way to get a server running.

**Before you start, make sure you have:**

- **Python 3.11 or newer** – check with `python3 --version` (`python --version` on Windows).
- **A current LTS release of [Node.js](https://nodejs.org/)** – check with `node --version`. The MCP Inspector, which we use for testing, runs on Node.js and needs a recent version (22.23.4+ or 24.22.1+ at the time of writing).

1. **Create a project directory:**
   ```bash
   mkdir mcp-hello-world
   cd mcp-hello-world
   ```

2. **Set up a virtual environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

   On Windows, use these commands instead:
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Install the MCP SDK:**
   ```bash
   pip install "mcp[cli]>=2,<3" uv
   ```

   - `mcp[cli]` installs the SDK together with the `mcp` command we use for testing. Plain `mcp` leaves that command unusable.
   - `>=2,<3` keeps you on version 2, which this guide is written for.
   - `uv` is a Python package runner that the `mcp dev` command uses to start your server.

> **Following an older tutorial?** In version 1 this class was called `FastMCP` and was imported from `mcp.server.fastmcp`. That import fails in version 2.

## 💻 Writing the MCP Server

Create a file named `server.py`. We will build a tool that takes a stock symbol and returns a mocked price: a fixed one for the four symbols listed, and a random one for anything else. This aligns with our standard practice of using financial utility examples.

```python
import random

from mcp.server import MCPServer

# 1. Initialize the MCP server
mcp = MCPServer("TechSpark-Finance-Tool")

# 2. Register the function below as a tool the AI can call
@mcp.tool()
def get_stock_price(symbol: str) -> str:
    """
    Retrieves the current market price for a given stock symbol.
    """
    symbol = symbol.upper()
    # Simulating a price lookup for our favorite ETF: SPY
    mock_prices = {
        "SPY": 520.45,
        "AAPL": 189.30,
        "MSFT": 415.22,
        "NVDA": 890.11
    }

    price = mock_prices.get(symbol, round(random.uniform(10, 1000), 2))
    return f"The current price of {symbol} is ${price:.2f}"

# 3. Start the server
if __name__ == "__main__":
    mcp.run()
```

## 🚀 Running and Testing

To see your "USB-C" port in action, run the server using the MCP Inspector, which provides a web interface to test your tools. Run this in the same terminal, with the virtual environment still active:

```bash
mcp dev server.py
```

The first time, `npx` may ask to install `@modelcontextprotocol/inspector`. Type `y` and press Enter.

The Inspector should open in your browser. If it doesn't, copy the full `http://127.0.0.1:6274?MCP_INSPECTOR_API_TOKEN=...` address from the terminal, including the token, and open it yourself.

Then, in the Inspector:

1. On the **Servers** page, turn on the switch on the `uv` card and wait for it to say **Connected**. The card is named after the command that starts your server.
2. Open the **Tools** tab at the top and select `get_stock_price`.
3. Type `SPY` into the `symbol` field and click **Execute Tool**.

✅ **Validation:** You should see this result:

```text
The current price of SPY is $520.45
```

The Inspector is updated often, so button names may differ slightly in your version. When you are done, press `Ctrl+C` in the terminal to stop it.

💡 Running `python server.py` directly prints nothing and appears to hang. That is normal: the server is waiting for an MCP host to talk to it.

## 💡 Pro Tips for MCP Development

- **Be Descriptive:** The docstring inside your `@mcp.tool()` function is what the AI uses to understand *when* to call the tool. Make it clear!
- **Statelessness:** Keep your MCP tools stateless. The AI should provide the necessary context in the arguments.
- **Security:** Never hardcode API keys. Use environment variables within your `venv`.

---
*Built with ❤️ by Codrix Technologies. Part of the SkillHunt Knowledge Base.*
