const TelegramBot = require('node-telegram-bot-api');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const hermesProfile = process.env.HERMES_PROFILE || 'default';

const bot = new TelegramBot(token, { polling: true });

// Store user sessions
const userSessions = new Map();

// Language detection
const languagePatterns = {
  python: /^(import|from|def|class|if __name__|print\()/m,
  javascript: /^(const|let|var|function|=>|require\(|import |export )/m,
  typescript: /^(interface|type |enum |const.*:.*=|import.*from)/m,
  go: /^(package|import|func|type|var|const)/m,
  rust: /^(fn|let|mut|use|impl|struct|enum)/m,
  java: /^(public|private|protected|class|interface|import java)/m,
  cpp: /^(#include|using namespace|int main\(|class |template)/m,
  php: /^(<\?php|namespace|use |function|class)/m,
  ruby: /^(require|def|class|module|end$)/m,
  swift: /^(import|func|var|let|class|struct|enum)/m,
};

function detectLanguage(code) {
  for (const [lang, pattern] of Object.entries(languagePatterns)) {
    if (pattern.test(code)) {
      return lang;
    }
  }
  return 'unknown';
}

// Review code using Hermes Agent
async function reviewCode(code, language, chatId) {
  try {
    // Create temp file for code
    const tempFile = path.join('/tmp', `code_review_${chatId}_${Date.now()}.txt`);
    fs.writeFileSync(tempFile, code);

    const prompt = `Review this ${language} code and provide:
1. **Security Issues** - vulnerabilities, unsafe patterns
2. **Bugs & Logic Errors** - potential runtime errors, edge cases
3. **Best Practices** - code style, naming, structure improvements
4. **Performance** - optimization opportunities
5. **Overall Rating** - score 1-10 with brief summary

Code to review:
\`\`\`${language}
${code}
\`\`\`

Be concise but thorough. Use markdown formatting.`;

    // Call Hermes CLI
    const result = execSync(
      `hermes chat --profile ${hermesProfile} --message "${prompt.replace(/"/g, '\\"')}"`,
      { 
        encoding: 'utf-8',
        maxBuffer: 10 * 1024 * 1024,
        timeout: 60000
      }
    );

    // Cleanup
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }

    return result.trim();
  } catch (error) {
    console.error('Review error:', error);
    return `❌ Error during review: ${error.message}`;
  }
}

// Commands
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const welcomeMsg = `🤖 **AI Code Reviewer Bot**

Paste your code and I'll review it for:
• Security vulnerabilities
• Bugs & logic errors  
• Best practices
• Performance issues
• Overall quality rating

**Commands:**
/review - Start code review
/help - Show help
/stats - View your review stats

Just paste your code directly or use /review command!`;

  bot.sendMessage(chatId, welcomeMsg, { parse_mode: 'Markdown' });
});

bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  const helpMsg = `📖 **How to Use**

**Method 1: Direct Paste**
Just paste your code directly in chat. Bot will auto-detect language and review it.

**Method 2: /review Command**
1. Send /review
2. Paste your code
3. Get instant feedback

**Supported Languages:**
Python, JavaScript, TypeScript, Go, Rust, Java, C++, PHP, Ruby, Swift, and more!

**GitHub PR Review:**
Send a GitHub PR URL and I'll review the changes.

**Tips:**
• Include context comments for better review
• Paste complete functions/classes when possible
• Ask follow-up questions about the review`;

  bot.sendMessage(chatId, helpMsg, { parse_mode: 'Markdown' });
});

bot.onText(/\/review/, (msg) => {
  const chatId = msg.chat.id;
  userSessions.set(chatId, { waitingForCode: true });
  bot.sendMessage(chatId, '📝 Paste your code below and I\'ll review it!');
});

bot.onText(/\/stats/, (msg) => {
  const chatId = msg.chat.id;
  const session = userSessions.get(chatId) || { reviewCount: 0 };
  const statsMsg = `📊 **Your Stats**

Reviews completed: ${session.reviewCount || 0}
Languages reviewed: ${session.languages ? session.languages.size : 0}

Keep coding! 🚀`;

  bot.sendMessage(chatId, statsMsg, { parse_mode: 'Markdown' });
});

// Handle GitHub PR URLs
bot.onText(/https?:\/\/github\.com\/[\w-]+\/[\w-]+\/pull\/\d+/, async (msg) => {
  const chatId = msg.chat.id;
  const prUrl = msg.text.match(/https?:\/\/github\.com\/[\w-]+\/[\w-]+\/pull\/\d+/)[0];
  
  bot.sendMessage(chatId, '🔍 Fetching PR changes...');
  
  try {
    const prompt = `Review this GitHub PR: ${prUrl}
    
Fetch the PR diff and provide a code review covering security, bugs, best practices, and performance.`;

    const result = execSync(
      `hermes chat --profile ${hermesProfile} --message "${prompt}"`,
      { 
        encoding: 'utf-8',
        maxBuffer: 10 * 1024 * 1024,
        timeout: 90000
      }
    );

    bot.sendMessage(chatId, result.trim(), { parse_mode: 'Markdown' });
  } catch (error) {
    bot.sendMessage(chatId, `❌ Error reviewing PR: ${error.message}`);
  }
});

// Handle code messages
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // Skip commands
  if (!text || text.startsWith('/')) return;

  // Skip GitHub URLs (handled separately)
  if (text.match(/https?:\/\/github\.com/)) return;

  // Check if looks like code (has common code patterns)
  const looksLikeCode = text.length > 20 && (
    text.includes('{') || 
    text.includes('function') || 
    text.includes('def ') ||
    text.includes('class ') ||
    text.includes('import ') ||
    text.includes('const ') ||
    text.includes('let ') ||
    text.includes('var ') ||
    text.includes('package ') ||
    text.includes('fn ') ||
    text.includes('func ')
  );

  const session = userSessions.get(chatId) || {};

  if (session.waitingForCode || looksLikeCode) {
    const language = detectLanguage(text);
    
    bot.sendMessage(chatId, `🔍 Reviewing your ${language} code...`);

    const review = await reviewCode(text, language, chatId);

    // Update stats
    session.reviewCount = (session.reviewCount || 0) + 1;
    session.languages = session.languages || new Set();
    session.languages.add(language);
    session.waitingForCode = false;
    userSessions.set(chatId, session);

    bot.sendMessage(chatId, review, { parse_mode: 'Markdown' });
  }
});

// Set bot commands
bot.setMyCommands([
  { command: 'start', description: 'Start the bot' },
  { command: 'review', description: 'Review code' },
  { command: 'help', description: 'Show help' },
  { command: 'stats', description: 'View your stats' }
]);

console.log('🤖 AI Code Reviewer Bot is running...');
