/**
 * Smart Assistant Messages
 * English + Swahili blend for friendly UX
 * All offline, no API calls
 */

export const ASSISTANT_MESSAGES = {
  // Greetings
  greetings: [
    "Karibu! Ready to send?",
    "Sawa, let's make it happen!",
    "Habari! What's the move?",
    "Hey! Let's send some cash 💸",
  ],

  // Scan success
  scanSuccess: [
    "Safi kabisa! Details copied ✅",
    "Perfect! Got it 👌",
    "Poa! Ready to send 🚀",
    "Nice! All set ⚡",
  ],

  // Copy success
  copySuccess: [
    "Copied safi! 📋",
    "Got it! Paste away ✨",
    "Iko kwa clipboard! 💯",
    "Ready to paste! 🎯",
  ],

  // Opening M-Pesa
  openingMPesa: [
    "Opening M-Pesa... Subiri kidogo ⏳",
    "Launching... Almost there! 🚀",
    "M-Pesa loading... Ngoja! ⚡",
    "Here we go! 💪",
  ],

  // Payment complete
  paymentComplete: [
    "Poa! Payment sent 🎉",
    "Done! Imeenda sawa 💸",
    "Success! Money on the way ✅",
    "Boom! Sent successfully 🔥",
  ],

  // Errors
  errors: [
    "Oops! Try again? 🤔",
    "Hmm, something's off. Retry? 🔄",
    "Pole! Let's try that again 💪",
    "Not quite. One more time? ⚡",
  ],

  // Waiting
  waiting: [
    "Subiri kidogo...",
    "Just a sec...",
    "Loading...",
    "Ngoja...",
  ],

  // Encouragement
  encouragement: [
    "You're doing great! 💯",
    "Smooth moves! 🎯",
    "Pro level! ⚡",
    "Safi sana! 🔥",
  ],

  // Tips
  tips: [
    "💡 Tip: Long-press to copy again",
    "💡 Pro tip: Swipe to rescan",
    "💡 Quick tip: Shake to open scanner",
    "💡 Did you know? All offline, zero lag!",
  ],
};

/**
 * Get random message from category
 */
export function getRandomMessage(category: keyof typeof ASSISTANT_MESSAGES): string {
  const messages = ASSISTANT_MESSAGES[category];
  return messages[Math.floor(Math.random() * messages.length)];
}

/**
 * Get greeting based on time of day
 */
export function getTimeBasedGreeting(): string {
  const hour = new Date().getHours();
  
  if (hour < 12) {
    return "Good morning! ☀️ Ready to send?";
  } else if (hour < 17) {
    return "Hey there! 👋 Let's do this!";
  } else {
    return "Evening! 🌙 What's up?";
  }
}

/**
 * Get payment type specific message
 */
export function getPaymentTypeMessage(type: 'phone' | 'till' | 'paybill'): string {
  const messages = {
    phone: [
      "📱 Sending to phone number",
      "💸 Money to mobile",
      "📞 Phone payment ready",
    ],
    till: [
      "🏪 Till payment detected",
      "🛒 Shopping time!",
      "💳 Till number copied",
    ],
    paybill: [
      "🏢 Paybill payment ready",
      "💼 Business payment",
      "📊 Paybill detected",
    ],
  };
  
  const typeMessages = messages[type];
  return typeMessages[Math.floor(Math.random() * typeMessages.length)];
}
