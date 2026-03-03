/**
 * ASSESSMENT TASK - MULTI-TURN CODING ASSISTANT CHATBOT
 * 
 * This file serves as the main assignment for creating a sophisticated coding assistant
 * chatbot using the GPT-4o model through GitHub's AI inference API.
 * 
 * OBJECTIVE:
 * Create a multi-turn conversational chatbot that provides meaningful coding guidance
 * and assistance to developers. The chatbot should maintain conversation context
 * across multiple exchanges and provide helpful, accurate coding advice.
 * 
 * REQUIREMENTS TO IMPLEMENT:
 * 1. Environment Setup:
 *    - Load environment variables using the `dotenv` package
 *    - Initialize the OpenAI API client with GitHub token authentication
 *    - Configure the endpoint to use GitHub's AI inference service
 * 
 * 2. Multi-turn Conversation Logic:
 *    - Implement a conversation loop that maintains context
 *    - Store conversation history to preserve context across exchanges
 *    - Handle user input and AI responses in a continuous dialogue
 * 
 * 3. Coding Assistance Features:
 *    - Provide meaningful coding guidance based on user queries
 *    - Support various programming languages and concepts
 *    - Offer code examples, explanations, and best practices
 *    - Handle debugging help and code review suggestions
 * 
 * EXAMPLE INTERACTIONS:
 * User: "How do I create a function in JavaScript?"
 * Bot: "You can create a function using the `function` keyword or as an arrow function. Here's an example: ..."
 * 
 * User: "Can you help me debug this code?"
 * Bot: "I'd be happy to help debug your code. Please share the code and describe the issue you're experiencing..."
 * 
 * TECHNICAL IMPLEMENTATION NOTES:
 * - Use the OpenAI SDK with GitHub's models endpoint
 * - Implement proper error handling for API calls
 * - Consider user experience with clear prompts and responses
 * - Maintain conversation state throughout the session
 * - Allow graceful exit from the conversation
 */

// Assessment Task
// Create a multi-turn chatbot for coding assistance using the GPT-4o model.
// Use the `openai` package and implement the chatbot in this file.

// Steps:
// 1. Load environment variables using `dotenv`.
// 2. Initialize the OpenAI API with the GitHub token.
// 3. Implement a multi-turn conversation logic.
// 4. Provide meaningful coding guidance based on user queries.

// Example:
// User: "How do I create a function in JavaScript?"
// Bot: "You can create a function using the `function` keyword or as an arrow function. Here's an example: ..."

import OpenAI from "openai";
import dotenv from "dotenv";
import readline from "readline";

// 1. Load environment variables
dotenv.config();

const token = process.env.GITHUB_TOKEN;
const endpoint = "https://models.inference.ai.azure.com";
// Switched to gpt-4o-mini for better reliability/access
const modelName = "gpt-4o-mini"; 

if (!token) {
  console.error("Error: GITHUB_TOKEN is missing in your .env file.");
  process.exit(1);
}

// 2. API Initialization
const client = new OpenAI({ baseURL: endpoint, apiKey: token });

// 3. Setup Readline for CLI interaction
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// 4. Conversation History (Memory)
let messages = [
  { role: "system", content: "You are a helpful coding assistant. Provide clear code examples and debugging tips." }
];

async function chat() {
  console.log('\x1b[36m%s\x1b[0m', '--- AI Coding Assistant Active (Type "exit" to quit) ---');

  const askQuestion = () => {
    rl.question("\x1b[32mYou: \x1b[0m", async (userInput) => {
      if (userInput.toLowerCase() === "exit") {
        console.log("Goodbye!");
        rl.close();
        return;
      }

      // Add user message to history
      messages.push({ role: "user", content: userInput });

      try {
        // 5. API Call with Error Handling
        const response = await client.chat.completions.create({
          messages: messages,
          model: modelName,
        });

        const botReply = response.choices[0].message.content;
        
        console.log(`\n\x1b[35mBot:\x1b[0m ${botReply}\n`);

        // Add bot reply to history for multiturn logic
        messages.push({ role: "assistant", content: botReply });
        
        askQuestion(); // Loop again
      } catch (err) {
        // 6. Graceful Error Handling
        if (err.status === 403) {
          console.error("\x1b[31mError: Access Denied (403). Check your token permissions or try 'gpt-4o-mini'.\x1b[0m");
        } else {
          console.error("\x1b[31mAn unexpected error occurred:\x1b[0m", err.message);
        }
        rl.close();
      }
    });
  };

  askQuestion();
}

chat();