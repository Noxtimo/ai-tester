import fs from 'fs';
import { execSync } from 'child_process';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite-preview' }); 

const targetFile = process.argv[2] || 'target_code.js';
const testFile = targetFile.replace('.js', '.test.js');
const MAX_RETRIES = 3;

/**
 * Extracts code block content from the AI's markdown response
 */
async function generateTestCode(prompt) {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    
    // This regex looks for code inside ```javascript or ``` blocks
    const match = text.match(/```(?:javascript|js)?\n([\s\S]*?)```/);
    
    if (match) {
        return match[1].trim();
    }
    
    // Fallback: If no markdown blocks, try to clean the text manually
    return text.replace(/```javascript/g, '').replace(/```/g, '').trim();
}

/**
 * Executes Jest and captures output
 */
function runTests() {
    try {
        // Using --experimental-vm-modules for ESM support
        execSync(`NODE_OPTIONS=--experimental-vm-modules npx jest ${testFile}`, { stdio: 'pipe' });
        return { success: true, output: "Tests passed!" };
    } catch (error) {
        const stderr = error.stderr ? error.stderr.toString() : "";
        const stdout = error.stdout ? error.stdout.toString() : "";
        return { success: false, output: stderr || stdout };
    }
}

async function main() {
    if (!fs.existsSync(targetFile)) {
        console.error(`Error: ${targetFile} not found.`);
        process.exit(1);
    }

    const codeToTest = fs.readFileSync(targetFile, 'utf8');
    
    let currentPrompt = `Write Jest unit tests for this ES Module. 
    CRITICAL INSTRUCTION: Respond ONLY with raw, valid JavaScript code. NO conversational text. NO explanations. Do not apologize.
    
    Code to test:
    ${codeToTest}`;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        console.log(`\n🚀 Attempt ${attempt} to generate tests...`);
        
        const generatedCode = await generateTestCode(currentPrompt);
        fs.writeFileSync(testFile, generatedCode);
        
        const testResult = runTests();
        
        if (testResult.success) {
            console.log("✅ SUCCESS: All tests passed!");
            break;
        } else {
            console.log("❌ FAILED: Tests did not pass.");
            
            if (attempt === MAX_RETRIES) {
                console.log("Max retries reached. Check the test file for errors.");
                break;
            }
            
            console.log("Feeding errors back to AI for correction...");
            
            // Refined retry prompt
            currentPrompt = `Your previous test code for this module failed. 
            
            ERROR OUTPUT:
            ${testResult.output}

            ORIGINAL CODE:
            ${codeToTest}

            CRITICAL INSTRUCTION: Fix the tests. Respond ONLY with raw JavaScript code. Do NOT explain the fix. Do NOT apologize.`;
        }
    }
}

main().catch(console.error);