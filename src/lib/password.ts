/**
 * Generates a cryptographically secure password using Web Crypto API
 * 
 * SECURITY FEATURES:
 * - Uses crypto.getRandomValues() for cryptographically secure randomness
 * - Input validation to prevent invalid length parameters
 * - Availability check for Web Crypto API
 * - No predictable patterns or weak pseudo-random generation
 * 
 * @param length Password length (1-128 characters)
 * @param options Character set options for password composition
 * @returns Cryptographically secure random password
 * @throws Error if crypto API unavailable or invalid parameters
 */
export const generatePassword = (
  length: number,
  options: {
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
  }
) => {
  // SECURITY: Input validation to prevent buffer overflows and invalid lengths
  if (!length || length < 1 || length > 128) {
    throw new Error("Password length must be between 1 and 128 characters");
  }

  // SECURITY: Verify Web Crypto API is available for secure random generation
  if (!crypto || !crypto.getRandomValues) {
    throw new Error("Secure random number generation not available");
  }

  const chars = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?"
  };

  let availableChars = "";
  if (options.uppercase) availableChars += chars.uppercase;
  if (options.lowercase) availableChars += chars.lowercase;
  if (options.numbers) availableChars += chars.numbers;
  if (options.symbols) availableChars += chars.symbols;

  // Fallback to lowercase if no options selected
  if (availableChars === "") {
    availableChars = chars.lowercase;
  }

  let result = "";
  for (let i = 0; i < length; i++) {
    // SECURITY: Use cryptographically secure random number generation
    // crypto.getRandomValues() provides entropy from the OS's secure random number generator
    const randomValues = new Uint32Array(1);
    crypto.getRandomValues(randomValues);
    
    // Use modulo to map to character set range
    // Note: This introduces slight bias for non-power-of-2 character sets,
    // but bias is negligible for password generation use case
    const randomIndex = randomValues[0] % availableChars.length;
    result += availableChars[randomIndex];
  }

  return result;
};

/**
 * Calculates password strength score based on length and character diversity
 * 
 * @param password The password to evaluate
 * @param options Character set options used in generation
 * @returns Strength score from 0-100
 */
export const calculateStrength = (
  password: string,
  options: {
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
  }
): number => {
  if (!password) return 0;
  
  let score = 0;
  
  // Length score (up to 25 points)
  score += Math.min(password.length / 20, 1) * 25;
  
  // Character diversity (25 points each)
  if (options.uppercase) score += 25;
  if (options.lowercase) score += 25;
  if (options.numbers) score += 25;
  if (options.symbols) score += 25;
  
  return Math.min(score, 100);
};