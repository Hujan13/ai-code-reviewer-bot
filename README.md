# 🤖 AI Code Reviewer Bot

Telegram bot yang melakukan code review otomatis menggunakan AI. Paste code, dapat feedback instant tentang security, bugs, best practices, dan performance.

## ✨ Features

- **Multi-Language Support** - Python, JavaScript, TypeScript, Go, Rust, Java, C++, PHP, Ruby, Swift
- **Comprehensive Review** - Security, bugs, best practices, performance analysis
- **GitHub PR Integration** - Review pull requests langsung dari URL
- **Auto Language Detection** - Deteksi bahasa pemrograman otomatis
- **User Statistics** - Track review history dan languages
- **AI-Powered** - Menggunakan Hermes Agent untuk analisis mendalam

## 🚀 Quick Start

### Prerequisites

- Node.js 14+
- Telegram Bot Token (dari @BotFather)
- Hermes Agent installed

### Installation

```bash
# Clone repository
git clone https://github.com/TiusLauren/ai-code-reviewer-bot.git
cd ai-code-reviewer-bot

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env dan isi TELEGRAM_BOT_TOKEN

# Run bot
npm start
```

### PM2 Deployment

```bash
# Install PM2
npm install -g pm2

# Start bot
pm2 start index.js --name code-reviewer-bot

# Auto-restart on reboot
pm2 startup
pm2 save
```

## 📖 Usage

### Direct Code Review

Paste code langsung di chat:

```python
def calculate_total(items):
    total = 0
    for item in items:
        total += item['price']
    return total
```

Bot akan auto-detect bahasa dan review code.

### Command-Based Review

```
/review
[paste your code]
```

### GitHub PR Review

Paste GitHub PR URL:
```
https://github.com/username/repo/pull/123
```

Bot akan fetch diff dan review changes.

## 🎯 Commands

- `/start` - Start bot dan lihat intro
- `/review` - Mulai code review session
- `/help` - Panduan lengkap
- `/stats` - Lihat review statistics

## 🔧 Configuration

Edit `.env`:

```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
HERMES_PROFILE=default
```

## 🏗️ Architecture

```
User → Telegram Bot → Hermes Agent → AI Analysis → Review Response
```

Bot menggunakan:
- **node-telegram-bot-api** - Telegram integration
- **Hermes Agent** - AI-powered code analysis
- **Child Process** - Execute Hermes CLI commands

## 📊 Review Output

Bot memberikan:

1. **Security Issues** - Vulnerabilities, unsafe patterns
2. **Bugs & Logic Errors** - Runtime errors, edge cases
3. **Best Practices** - Code style, naming, structure
4. **Performance** - Optimization opportunities
5. **Overall Rating** - Score 1-10 dengan summary

## 🤝 Contributing

Contributions welcome! Open issues atau submit PRs.

## 📄 License

MIT License

## 🎖️ Credits

Built for **Xiaomi MiMo 100T Creator Program**

Powered by Hermes Agent & Claude AI

---

**Author:** TiusLauren  
**Campaign:** Xiaomi MiMo 100T Creator Program  
**Deadline:** May 28, 2026
