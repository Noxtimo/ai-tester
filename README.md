# 🤖 AI Auto-Tester (Zero-Touch Unit Testing)

An autonomous testing loop that writes, executes, and fixes its own unit tests using Google's Gemini Flash AI. 

As seen on YouTube: *"I haven't written a Unit Test in 6 months."*

## 🧠 How it works
This isn't just a wrapper for an LLM. It's an **agentic loop**.
1. It reads your target JavaScript file.
2. It asks Gemini to write a comprehensive Jest test suite.
3. It saves the file and runs `jest` in a hidden subprocess.
4. **The Magic:** If the test fails, it captures the exact terminal error, feeds it *back* to Gemini, and forces the AI to fix its own mistakes until the test passes.

## 🚀 Quick Start

**1. Clone the repo and install dependencies**
\`\`\`bash
git clone https://github.com/YOUR_USERNAME/ai-unit-tester.git
cd ai-unit-tester
npm install
\`\`\`

**2. Add your API Key**
Create a `.env` file in the root directory and add your free Gemini API key (get one at [Google AI Studio](https://aistudio.google.com/)):
\`\`\`env
GEMINI_API_KEY=your_api_key_here
\`\`\`

**3. Run the Auto-Tester**
Pass any JavaScript file to the script:
\`\`\`bash
node ai_tester.js target_code.js
\`\`\`

## 🛠️ Configuration
Open `ai_tester.js` to tweak:
* `MAX_RETRIES`: Default is 3. Prevents infinite loops if your source code is fundamentally broken.
* `currentPrompt`: Modify the system prompt to enforce your specific testing standards (e.g., forcing 100% coverage, requiring specific mock data).

## 📄 License
MIT License. Free to use, modify, and distribute.